import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase"; // Adjust import path as necessary

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const cv_id = parseInt(body);

    // Fetch PersonalData by cv_id
    const { data: biodatas, error } = await supabase
      .from("PersonalData")
      .select("*")
      .eq("cv_id", cv_id)
      .single();

    if (error) {
      console.error("Supabase error:", error);
      return NextResponse.json({ status: false, error: error.message });
    }

    // Fetch per-CV fields from Cv table
    const { data: cvData } = await supabase
      .from("Cv")
      .select("professional_summary, position")
      .eq("id", cv_id)
      .maybeSingle();

    const merged = biodatas
      ? {
          ...biodatas,
          professional_summary: cvData?.professional_summary ?? biodatas.professional_summary ?? null,
          position: cvData?.position ?? null,
          job_title: cvData?.position ?? null,
        }
      : null;

    return NextResponse.json({
      status: true,
      biodatas: merged,
    });
  } catch (err) {
    console.error("Failed to fetch personalData:", err);
    return NextResponse.json({ status: false, error: "Something went wrong" });
  }
}
