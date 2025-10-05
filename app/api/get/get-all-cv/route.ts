import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase"; // Adjust the path as needed

export async function GET(req: NextRequest) {
  try {
    const { data: cvs, error } = await supabase
      .from("Cv")
      .select("*")
      .not("user_id", "is", null); // only rows where user_id is NOT null

    if (error) {
      console.error("Supabase error:", error);
      return NextResponse.json({ status: false, error: error.message });
    }

    return NextResponse.json({
      status: true,
      cvs,
    });
  } catch (err) {
    console.error("Failed to fetch CV:", err);
    return NextResponse.json({ status: false, error: "Something went wrong" });
  }
}
