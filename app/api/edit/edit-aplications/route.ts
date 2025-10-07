import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  const reqBody = await req.json();
  const { id, status } = reqBody;

  try {
    // 1. Update the status field in Aplications table based on ID
    const { data: updatedApplication, error: updateError } = await supabase
      .from("Aplications")
      .update(reqBody)
      .eq("id", id)
      .select()
      .single();

    if (updateError) throw updateError;

    // 2. Fetch all applications belonging to this user
    const { data: allApplications, error: fetchError } = await supabase
      .from("Aplications")
      .select(
        `
          id,
          status,
          created_at,
          user_id,
          interview_date,
          job:Jobs (
            id,
            title,
            company,
            description,
            owner_id
          )
        `
      )
      .order("id")
      .eq("user_id", updatedApplication.user_id);

    if (fetchError) throw fetchError;

    return NextResponse.json({
      updated: updatedApplication,
      applications: allApplications,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || err }, { status: 500 });
  }
}
