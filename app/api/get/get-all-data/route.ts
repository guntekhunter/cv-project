import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase"; // Adjust path as needed

export async function POST(req: NextRequest) {
  try {
    const reqBody = await req.json();
    const cv_id = parseInt(reqBody.cv_id);
    const personal_data_id = parseInt(reqBody.user_id);

    // Start independent queries in parallel
    const cvPromise = supabase.from("Cv").select("*").eq("id", cv_id).maybeSingle();
    const biodataPromise = supabase.from("PersonalData").select("*").eq("cv_id", cv_id).limit(1).maybeSingle();
    const orgsPromise = supabase.from("Organisation").select("*").eq("cv_id", cv_id).order("order_index", { ascending: true });
    const jobsPromise = supabase.from("WorkExperience").select("*").eq("cv_id", cv_id).order("order_index", { ascending: true });
    const edusPromise = supabase.from("Education").select("*").eq("cv_id", cv_id).order("order_index", { ascending: true });
    const othersPromise = supabase.from("Other").select("*").eq("cv_id", cv_id);
    
    // If we have personal_data_id, we can fetch social media immediately
    let socialMediasPromise: any = null;
    if (personal_data_id) {
      socialMediasPromise = supabase.from("SocialMedia").select("*").eq("personal_data_id", personal_data_id).order("order_index", { ascending: true });
    }

    const [
      { data: cvData, error: cvError },
      { data: biodataByCv, error: biodataError },
      { data: organisations, error: orgError },
      { data: jobs, error: jobError },
      { data: educations, error: eduError },
      { data: others, error: otherError },
    ] = await Promise.all([
      cvPromise,
      biodataPromise,
      orgsPromise,
      jobsPromise,
      edusPromise,
      othersPromise,
    ]);

    if (cvError) throw cvError;
    if (biodataError) throw biodataError;
    if (orgError) throw orgError;
    if (jobError) throw jobError;
    if (eduError) throw eduError;
    if (otherError) throw otherError;

    let dbBiodata = null;
    if (biodataByCv) {
      dbBiodata = biodataByCv;
    } else if (cvData?.user_id) {
      const { data: biodataByUser } = await supabase
        .from("PersonalData")
        .select("*")
        .eq("user_id", cvData.user_id)
        .maybeSingle();

      if (biodataByUser) {
        dbBiodata = biodataByUser;
      }
    }

    // Now fetch social media if we didn't before and have a valid ID
    let socialMedias = [];
    if (socialMediasPromise) {
       const { data: smData, error: smError } = await socialMediasPromise;
       if (smError) throw smError;
       socialMedias = smData || [];
    } else {
       const effectivePersonalId = dbBiodata?.id;
       if (effectivePersonalId) {
         const { data: smData, error: smError } = await supabase
           .from("SocialMedia")
           .select("*")
           .eq("personal_data_id", effectivePersonalId)
           .order("order_index", { ascending: true });
         if (smError) throw smError;
         socialMedias = smData || [];
       }
    }

    const professional_summary = cvData?.professional_summary ?? null;
    const position = cvData?.position ?? null;

    const biodata = dbBiodata
      ? {
          ...dbBiodata,
          professional_summary,
          position,
          job_title: position,
        }
      : cvData?.user_id
      ? {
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
