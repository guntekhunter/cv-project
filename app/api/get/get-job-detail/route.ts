import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { status: false, error: "Missing job id" },
        { status: 400 },
      );
    }

    const { data, error } = await supabase
      .from("jobs")
      .select(
        `
          id,
          slug,
          title,
          company,
          location,
          description,
          condition,
          employment_type,
          salary_min,
          salary_max,
          currency,
          application_url,
          is_active,
          published_at,
          expires_at,
          last_synced_at,
          created_at,
          updated_at
        `,
      )
      .eq("id", id)
      .maybeSingle();

    if (error) {
      console.error("Supabase error fetching job detail:", error);
      return NextResponse.json(
        { status: false, error: error.message },
        { status: 500 },
      );
    }

    if (!data) {
      return NextResponse.json(
        { status: false, error: "Lowongan tidak ditemukan" },
        { status: 404 },
      );
    }

    return NextResponse.json({
      status: true,
      data,
    });
  } catch (err) {
    console.error("Failed to fetch job detail:", err);
    return NextResponse.json(
      { status: false, error: "Something went wrong" },
      { status: 500 },
    );
  }
}
