import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase"; // adjust path if needed
import { language } from "gray-matter";

export async function POST(req: NextRequest) {
  const body = await req.json();

  // Utility to remove `id`
  const stripId = (obj: any) => {
    const { id, cv_id, ...rest } = obj;
    return rest;
  };

  const {
    user_id,
    languange,
    PersonalData,
    Education,
    Organisation,
    Other,
    WorkExperience,
    SocialMedia,
    job_id,
  } = body;

  let actualJobId = job_id;
  if (job_id) {
    try {
      const { data: appData, error: appError } = await supabase
        .from("Aplications")
        .select("job_id")
        .eq("id", job_id)
        .maybeSingle();

      if (!appError && appData && appData.job_id) {
        actualJobId = appData.job_id;
      }
    } catch (err) {
      // Ignore error, it might be a UUID vs bigint mismatch
      console.log("Could not look up Aplications.id:", err);
    }
  }

  // 0. Create new CV row
  let { data: cvData, error: cvError } = await supabase
    .from("Cv")
    .insert([
      {
        user_id,
        job_id: actualJobId,
        type: body.type ?? 2,
        temp_token: null,
        languange,
      },
    ])
    .select()
    .single();

  if (cvError && cvError.message.includes("violates foreign key constraint")) {
    console.log("FK violation on actualJobId, falling back to application ID");
    const fallback = await supabase
      .from("Cv")
      .insert([
        {
          user_id,
          job_id: job_id, // Original ID from frontend
          type: body.type ?? 2,
          temp_token: null,
          languange,
        },
      ])
      .select()
      .single();
    
    cvData = fallback.data;
    cvError = fallback.error;
  }

  if (cvError || !cvData?.id) {
    return NextResponse.json(
      { error: "Gagal membuat CV entry: " + cvError?.message },
      { status: 400 }
    );
  }

  const cvId = cvData.id;

  // 1. Handle PersonalData — upsert by user_id (one per user)
  const { position, job_title, professional_summary, ...cleanPersonalData } = PersonalData || {};

  const sharedPersonalFields = {
    address: cleanPersonalData.address ?? "",
    photo: cleanPersonalData.photo ?? "",
    name: cleanPersonalData.name ?? "",
    no_hp: cleanPersonalData.no_hp ?? "",
    myemail: cleanPersonalData.myemail ?? "",
  };

  let personal: any = null;
  let personalError: any = null;

  if (user_id) {
    // Check if user already has a PersonalData row
    const { data: existingByUser } = await supabase
      .from("PersonalData")
      .select("*")
      .eq("user_id", user_id)
      .maybeSingle();

    if (existingByUser) {
      // Update existing shared fields, update cv_id to new CV
      const { data, error } = await supabase
        .from("PersonalData")
        .update({ ...sharedPersonalFields, cv_id: cvId })
        .eq("id", existingByUser.id)
        .select()
        .single();
      personal = data;
      personalError = error;
    } else {
      // Insert new
      // professional_summary kept as "" for legacy NOT NULL constraint — real value lives on Cv table
      const { data, error } = await supabase
        .from("PersonalData")
        .insert([{ ...sharedPersonalFields, cv_id: cvId, user_id, professional_summary: professional_summary ?? "" }])
        .select()
        .single();
      personal = data;
      personalError = error;
    }
  } else {
    // Legacy: insert new without user_id
    // professional_summary kept as "" for legacy NOT NULL constraint — real value lives on Cv table
    const { data, error } = await supabase
      .from("PersonalData")
      .insert([{ ...stripId(sharedPersonalFields), cv_id: cvId, professional_summary: professional_summary ?? "" }])
      .select()
      .single();
    personal = data;
    personalError = error;
  }

  if (personalError || !personal?.id) {
    return NextResponse.json(
      { error: personalError?.message || "Failed to create/update personal data" },
      { status: 400 }
    );
  }

  const personalId = personal.id;

  // 2. Save per-CV fields to Cv table
  const cvUpdate: any = {};
  if (professional_summary !== undefined) cvUpdate.professional_summary = professional_summary;
  if (position !== undefined) cvUpdate.position = position;
  if (Object.keys(cvUpdate).length > 0) {
    await supabase.from("Cv").update(cvUpdate).eq("id", cvId);
  }

  // 3. Education
  const safeEducation = Array.isArray(Education) ? Education : [];
  if (safeEducation.length) {
    const educationWithId = safeEducation.map(stripId).map((e: any) => ({
      ...e,
      cv_id: cvId,
    }));
    await supabase.from("Education").insert(educationWithId);
  }

  // 4. Organisation
  const safeOrganisation = Array.isArray(Organisation) ? Organisation : [];
  if (safeOrganisation.length) {
    const orgWithId = safeOrganisation.map(stripId).map((o: any) => ({
      ...o,
      cv_id: cvId,
    }));
    await supabase.from("Organisation").insert(orgWithId);
  }

  // 5. Other
  const safeOther = Array.isArray(Other) ? Other : [];
  if (safeOther.length) {
    const otherWithId = safeOther.map(stripId).map((o: any) => ({
      ...o,
      cv_id: cvId,
    }));
    await supabase.from("Other").insert(otherWithId);
  }

  // 6. Work Experience
  const safeWorkExperience = Array.isArray(WorkExperience) ? WorkExperience : [];
  if (safeWorkExperience.length) {
    const workWithId = safeWorkExperience.map(stripId).map((w: any) => ({
      ...w,
      cv_id: cvId,
    }));
    await supabase.from("WorkExperience").insert(workWithId);
  }

  // 7. Social Media
  const safeSocialMedia = Array.isArray(SocialMedia) ? SocialMedia : [];
  if (safeSocialMedia.length) {
    const socialWithId = safeSocialMedia.map(stripId).map((w: any) => ({
      ...w,
      personal_data_id: personalId,
    }));
    await supabase.from("SocialMedia").insert(socialWithId);
  }

  return NextResponse.json({
    success: true,
    cv_id: cvId,
    personal_id: personalId,
  });
}
