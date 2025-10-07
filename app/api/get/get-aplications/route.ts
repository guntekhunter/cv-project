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

    return NextResponse.json({
      status: true,
      data,
    });
  } catch (err) {
    console.error("Failed to fetch Applications:", err);
    return NextResponse.json({ status: false, error: "Something went wrong" });
  }
}
