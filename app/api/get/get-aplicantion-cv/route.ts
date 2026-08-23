import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  try {
    const reqBody = await req.json();
    const { aplication_id } = reqBody;

    // 1️⃣ Fetch the newest CV for this application (returns an array)
    const { data: cvData, error: cvError } = await supabase
      .from("Cv")
      .select("id, cv_name, user_id, languange, type")
      .eq("job_id", aplication_id)
      .order("createdAt", { ascending: false })
      .limit(1);

    if (cvError) throw cvError;

    // ✅ Safely get the first CV entry
    const latestCV = cvData && cvData.length > 0 ? cvData[0] : null;

    if (!latestCV) {
      return NextResponse.json({
        status: false,
        error: "No CV found for this application.",
      });
    }

    const cv_id = latestCV.id;

    // 2️⃣ Fetch related data using cv_id
    // Try by cv_id first, then by user_id as fallback
    const { data: biodata, error: biodataError } = await supabase
      .from("PersonalData")
      .select("address, professional_summary, name, myemail, no_hp, id, photo")
      .eq("cv_id", cv_id)
      .maybeSingle();

    // Fallback: try to find by user_id if cv_id lookup failed
    let finalBiodata = biodata;
    if (!finalBiodata && latestCV.user_id) {
      const { data: biodataByUser } = await supabase
        .from("PersonalData")
        .select("address, professional_summary, name, myemail, no_hp, id, photo")
        .eq("user_id", latestCV.user_id)
        .maybeSingle();
      finalBiodata = biodataByUser;
    }

    if (!finalBiodata) {
      return NextResponse.json({
        status: false,
        error: "No personal data found for this CV.",
      });
    }

    const { data: organisations, error: orgError } = await supabase
      .from("Organisation")
      .select(
        "organisation_name, address, division, type, responsibility, start_date, end_date"
      )
      .eq("cv_id", cv_id)
      .order("order_index", { ascending: true });
    if (orgError) throw orgError;

    const { data: jobs, error: jobError } = await supabase
      .from("WorkExperience")
      .select(
        "company_name, company_address, responsibility, company_description, job_type, job_name"
      )
      .eq("cv_id", cv_id)
      .order("order_index", { ascending: true });
    if (jobError) throw jobError;

    const { data: educations, error: eduError } = await supabase
      .from("Education")
      .select(
        "school_name, major, ipk, education_type, school_address, start_date, end_date"
      )
      .eq("cv_id", cv_id)
      .order("order_index", { ascending: true });
    if (eduError) throw eduError;

    const { data: socialMedias, error: smError } = await supabase
      .from("SocialMedia")
      .select("name, link_or_number")
      .eq("personal_data_id", finalBiodata.id)
      .order("order_index", { ascending: true });
    if (smError) throw smError;

    const { data: others, error: otherError } = await supabase
      .from("Other")
      .select("type, name, year")
      .eq("cv_id", cv_id);
    if (otherError) throw otherError;

    return NextResponse.json({
      status: true,
      cv: latestCV,
      biodata: finalBiodata,
      organisations,
      jobs,
      educations,
      socialMedias,
      others,
    });
  } catch (err: any) {
    console.error("Failed to fetch newest CV data:", err?.message || err);
    return NextResponse.json({
      status: false,
      error: err.message || "Something went wrong",
    });
  }
}

