import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase"; // Adjust the path if needed

export async function POST(req: NextRequest) {
  const reqBody = await req.json();
  const { position, job_title, ...personalUpdatePayload } = reqBody;

  try {
    // Check if the personalData exists
    const { data: existing, error: findError } = await supabase
      .from("PersonalData")
      .select("*")
      .eq("id", reqBody.id)
      .single();

    if (findError || !existing) {
      return NextResponse.json(
        { error: `No personalData found for id ${reqBody.id}` },
        { status: 404 }
      );
    }

    // Update the personalData
    const { data: updated, error: updateError } = await supabase
      .from("PersonalData")
      .update(personalUpdatePayload)
      .eq("id", reqBody.id)
      .select()
      .single();

    if (updateError) throw updateError;

    // Update user position if user_id exists
    if (existing.cv_id && position !== undefined) {
      const { data: cvData } = await supabase
        .from("Cv")
        .select("user_id")
        .eq("id", existing.cv_id)
        .maybeSingle();

      if (cvData?.user_id) {
        await supabase
          .from("user")
          .update({ position })
          .eq("id", cvData.user_id);
      }
    }

    // Get all updated personalData
    const { data: updatedData, error: fetchError } = await supabase
      .from("PersonalData")
      .select("*");

    if (fetchError) throw fetchError;

    return NextResponse.json({
      status: "Ok",
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || err }, { status: 500 });
  }
}
