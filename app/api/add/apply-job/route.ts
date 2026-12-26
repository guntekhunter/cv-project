import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  try {
    const { userId, jobId, notes } = await req.json();

    if (!userId || !jobId) {
      return NextResponse.json(
        { status: false, error: "Missing userId or jobId" },
        { status: 400 },
      );
    }

    // Check if the user has already applied to this job
    const { data: existing, error: existingError } = await supabase
      .from("userJobApplications")
      .select("id")
      .eq("userId", userId)
      .eq("jobId", jobId)
      .maybeSingle();

    if (existingError) {
      console.error(
        "Supabase error checking existing application:",
        existingError,
      );
      return NextResponse.json(
        { status: false, error: existingError.message },
        { status: 500 },
      );
    }

    if (existing) {
      return NextResponse.json({
        status: true,
        alreadyApplied: true,
        data: existing,
      });
    }

    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from("userJobApplications")
      .insert([
        {
          userId,
          jobId,
          appliedAt: now,
          notes: notes ?? null,
          createdAt: now,
          updatedAt: now,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Supabase error inserting userJobAplications:", error);
      return NextResponse.json(
        { status: false, error: error.message },
        { status: 500 },
      );
    }

    return NextResponse.json({
      status: true,
      data,
    });
  } catch (err) {
    console.error("Failed to record job application:", err);
    return NextResponse.json(
      { status: false, error: "Something went wrong" },
      { status: 500 },
    );
  }
}
