import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase"; // Adjust path as needed

export async function POST(req: NextRequest) {
  try {
    const reqBody = await req.json();
    const cv_id = parseInt(reqBody.cv_id);
    const personal_data_id = parseInt(reqBody.user_id);

    // Fetch cv data (includes professional_summary and position per-CV)
    const { data: cvData, error: cvError } = await supabase
      .from("Cv")
      .select("*")
      .eq("id", cv_id)
      .maybeSingle();

    if (cvError) throw cvError;

    // Fetch PersonalData — try by cv_id first, then fall back to user_id
    let dbBiodata = null;

    const { data: biodataByCv, error: biodataError } = await supabase
      .from("PersonalData")
      .select("*")
      .eq("cv_id", cv_id)
      .limit(1)
      .maybeSingle();

    if (biodataError) throw biodataError;

    if (biodataByCv) {
      dbBiodata = biodataByCv;
    } else if (cvData?.user_id) {
      // Auto-fill: user already has PersonalData from a previous CV
      const { data: biodataByUser } = await supabase
        .from("PersonalData")
        .select("*")
        .eq("user_id", cvData.user_id)
        .maybeSingle();

      if (biodataByUser) {
        dbBiodata = biodataByUser;
      }
    }

    // professional_summary and position come from the Cv table (per-CV)
    const professional_summary = cvData?.professional_summary ?? null;
    const position = cvData?.position ?? null;

    const biodata = dbBiodata
      ? {
          ...dbBiodata,
          // Override with per-CV values from Cv table
          professional_summary,
          position,
          job_title: position,
        }
      : cvData?.user_id
      ? {
          // Skeleton for a new CV — personal fields empty, per-CV fields from Cv table
          name: "",
          myemail: "",
          no_hp: "",
          address: "",
          photo: null,
          cv_id: cv_id,
          professional_summary,
          position,
          job_title: position,
        }
      : null;

    // Fetch organisations
    const { data: organisations, error: orgError } = await supabase
      .from("Organisation")
      .select("*")
      .eq("cv_id", cv_id)
      .order("order_index", { ascending: true });

    if (orgError) throw orgError;

    // Fetch jobs
    const { data: jobs, error: jobError } = await supabase
      .from("WorkExperience")
      .select("*")
      .eq("cv_id", cv_id)
      .order("order_index", { ascending: true });

    if (jobError) throw jobError;

    // Fetch educations
    const { data: educations, error: eduError } = await supabase
      .from("Education")
      .select("*")
      .eq("cv_id", cv_id)
      .order("order_index", { ascending: true });

    if (eduError) throw eduError;

    // Fetch social medias — prefer explicit personal_data_id, fall back to dbBiodata.id
    const effectivePersonalId = personal_data_id || dbBiodata?.id;
    const { data: socialMedias, error: smError } = await supabase
      .from("SocialMedia")
      .select("*")
      .eq("personal_data_id", effectivePersonalId)
      .order("order_index", { ascending: true });

    if (smError) throw smError;

    // Fetch others
    const { data: others, error: otherError } = await supabase
      .from("Other")
      .select("*")
      .eq("cv_id", cv_id);

    if (otherError) throw otherError;

    return NextResponse.json({
      status: true,
      cvData,
      biodata,
      organisations,
      jobs,
      educations,
      socialMedias,
      others,
    });
  } catch (err: any) {
    console.error("Failed to fetch CV data:", err?.message || err);
    return NextResponse.json({
      status: false,
      error: err.message || "Something went wrong",
    });
  }
}
