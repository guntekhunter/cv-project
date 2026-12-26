import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET() {
  try {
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
      .eq("is_active", true)
      .order("published_at", { ascending: false });

    if (error) {
      console.error("Supabase error fetching jobs:", error);
      return NextResponse.json(
        { status: false, error: error.message },
        { status: 500 },
      );
    }

    return NextResponse.json({
      status: true,
      data: data ?? [],
    });
  } catch (err) {
    console.error("Failed to fetch jobs:", err);
    return NextResponse.json(
      { status: false, error: "Something went wrong" },
      { status: 500 },
    );
  }
}
