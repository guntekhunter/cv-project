import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase"; // Adjust the path as needed

export async function POST(req: NextRequest) {
  try {
    const { user_id } = await req.json();

    if (!user_id) {
      return NextResponse.json(
        { status: false, error: "Missing user_id" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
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
      .eq("user_id", user_id); // 👈 filter by user_id

    if (error) {
      console.error("Supabase error:", error);
      return NextResponse.json({ status: false, error: error.message });
    }

    const { data: userJobApps, error: userJobAppsError } = await supabase
      .from("userJobApplications")
      .select(
        `
          id,
          userId,
          jobId,
          appliedAt,
          notes,
          createdAt,
          job:jobs (
            id,
            title,
            company,
            description
          )
        `
      )
      .eq("userId", user_id);

    if (userJobAppsError) {
      console.error("Supabase userJobAplications error:", userJobAppsError);
    }

    const mappedUserJobApps = (userJobApps || []).map((app: any) => ({
      id: app.id,
      status: "dikirim",
      created_at: app.appliedAt || app.createdAt,
      user_id: app.userId,
      interview_date: null,
      job: app.job
        ? {
            id: app.job.id,
            title: app.job.title,
            company: app.job.company,
            description: app.job.description,
            owner_id: app.userId,
          }
        : null,
      source: "loker",
    }));

    return NextResponse.json({
      status: true,
      data: [...(data || []), ...mappedUserJobApps],
    });
  } catch (err) {
    console.error("Failed to fetch Applications:", err);
    return NextResponse.json({ status: false, error: "Something went wrong" });
  }
}
