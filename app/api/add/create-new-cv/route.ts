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

  // 0. Create new CV row
  const { data: cvData, error: cvError } = await supabase
    .from("Cv")
    .insert([
      {
        user_id,
        job_id,
        type: 2,
        temp_token: null,
        languange,
      },
    ])
    .select()
    .single();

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
    address: cleanPersonalData.address,
    photo: cleanPersonalData.photo,
    name: cleanPersonalData.name,
    no_hp: cleanPersonalData.no_hp,
    myemail: cleanPersonalData.myemail,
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
  if (Education.length) {
    const educationWithId = Education.map(stripId).map((e: any) => ({
      ...e,
      cv_id: cvId,
    }));
    await supabase.from("Education").insert(educationWithId);
  }

  // 4. Organisation
  if (Organisation.length) {
    const orgWithId = Organisation.map(stripId).map((o: any) => ({
      ...o,
      cv_id: cvId,
    }));
    await supabase.from("Organisation").insert(orgWithId);
  }

  // 5. Other
  if (Other.length) {
    const otherWithId = Other.map(stripId).map((o: any) => ({
      ...o,
      cv_id: cvId,
    }));
    await supabase.from("Other").insert(otherWithId);
  }

  // 6. Work Experience
  if (WorkExperience.length) {
    const workWithId = WorkExperience.map(stripId).map((w: any) => ({
      ...w,
      cv_id: cvId,
    }));
    await supabase.from("WorkExperience").insert(workWithId);
  }

  // 7. Social Media
  if (SocialMedia.length) {
    const socialWithId = SocialMedia.map(stripId).map((w: any) => ({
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
