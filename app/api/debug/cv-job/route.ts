import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

/**
 * Debug route — call this from browser to see what's in the DB.
 * Usage: POST /api/debug/cv-job with body { job_id: "..." }
 * Remove this file before going to production!
 */
export async function POST(req: NextRequest) {
  const { job_id } = await req.json();

  const { data: cvs } = await supabase
    .from("Cv")
    .select("id, user_id, job_id, languange, type, createdAt")
    .eq("job_id", job_id);

  const { data: allCvs } = await supabase
    .from("Cv")
    .select("id, user_id, job_id, languange, type, createdAt")
    .order("id", { ascending: false })
    .limit(10);

  const { data: personalData } = await supabase
    .from("PersonalData")
    .select("id, cv_id, user_id, name")
    .order("id", { ascending: false })
    .limit(10);

  return NextResponse.json({ cvs_for_job: cvs, all_recent_cvs: allCvs, personalData });
}
