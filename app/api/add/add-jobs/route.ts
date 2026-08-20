import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase"; // adjust path

export async function POST(req: NextRequest) {
  const reqBody = await req.json();

  try {
    const { user_id, job_title, company, description } = reqBody;

    if (!user_id || !job_title) {
      return NextResponse.json(
        { status: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    // 1. Insert into Jobs
    const { data: job, error: jobError } = await supabase
      .from("Jobs")
      .insert([
        {
          title: job_title,
          company,
          description,
          owner_id: user_id, // applicant for now
        },
      ])
      .select()
      .single();

    if (jobError) throw jobError;

    // 2. Insert into Applications (default status = submitted)
    const applicationPayload: any = {
      user_id,
      job_id: job.id,
      status: "dikirim",
    };

    const { data: application, error: appError } = await supabase
      .from("Aplications")
      .insert([applicationPayload])
      .select()
      .single();

    if (appError) throw appError;

    return NextResponse.json({
      status: true,
      data: application,
    });
  } catch (err: any) {
    console.error("Supabase error:", err);
    return NextResponse.json(
      {
        status: false,
        error: err.message || "Unknown server error",
      },
      { status: 500 }
    );
  }
}
