import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase"; // adjust path as needed

export async function POST(req: NextRequest) {
  let reqBody;

  // Content-Type and JSON validation
  try {
    const contentType = req.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      return NextResponse.json(
        { status: false, error: "Content-Type must be application/json" },
        { status: 400 }
      );
    }

    reqBody = await req.json();
    if (!reqBody || typeof reqBody !== "object") {
      return NextResponse.json(
        { status: false, error: "Payload must be a valid object" },
        { status: 400 }
      );
    }
  } catch (err) {
    return NextResponse.json(
      { status: false, error: "Invalid JSON payload" },
      { status: 400 }
    );
  }

  try {
    // Separate per-CV fields (go to Cv table) from shared personal fields
    const { user_id, professional_summary, position, cv_id, job_title, ...personalFields } = reqBody;

    const sharedFields = {
      address: personalFields.address,
      photo: personalFields.photo,
      name: personalFields.name,
      no_hp: personalFields.no_hp,
      myemail: personalFields.myemail,
    };

    let result;

    if (user_id) {
      // Look up existing PersonalData by user_id (one per user)
      const { data: existingByUser } = await supabase
        .from("PersonalData")
        .select("*")
        .eq("user_id", user_id)
        .maybeSingle();

      if (existingByUser) {
        // Update existing PersonalData shared fields; update cv_id to current CV
        const { data, error } = await supabase
          .from("PersonalData")
          .update({ ...sharedFields, cv_id })
          .eq("id", existingByUser.id)
          .select()
          .single();

        if (error) throw error;
        result = data;
      } else {
        // Insert new PersonalData with user_id
        // professional_summary kept as "" for legacy NOT NULL constraint — real value lives on Cv table
        const { data, error } = await supabase
          .from("PersonalData")
          .insert([{ ...sharedFields, cv_id, user_id, professional_summary: professional_summary ?? "" }])
          .select()
          .single();

        if (error) throw error;
        result = data;
      }
    } else {
      // Legacy fallback: no user_id — use cv_id lookup
      const { data: existing } = await supabase
        .from("PersonalData")
        .select("*")
        .eq("cv_id", cv_id)
        .maybeSingle();

      if (existing) {
        const { data, error } = await supabase
          .from("PersonalData")
          .update(sharedFields)
          .eq("id", existing.id)
          .select()
          .single();

        if (error) throw error;
        result = data;
      } else {
        // professional_summary kept as "" for legacy NOT NULL constraint — real value lives on Cv table
        const { data, error } = await supabase
          .from("PersonalData")
          .insert([{ ...sharedFields, cv_id, professional_summary: professional_summary ?? "" }])
          .select()
          .single();

        if (error) throw error;
        result = data;
      }
    }

    // Save per-CV fields (professional_summary, position) to Cv table
    if (cv_id) {
      const cvUpdate: any = {};
      if (professional_summary !== undefined) cvUpdate.professional_summary = professional_summary;
      if (position !== undefined) cvUpdate.position = position;

      if (Object.keys(cvUpdate).length > 0) {
        await supabase.from("Cv").update(cvUpdate).eq("id", cv_id);
      }
    }

    return NextResponse.json({ status: true, data: result });
  } catch (err: any) {
    console.error("Database error:", err);
    return NextResponse.json(
      {
        status: false,
        error: err.message || "Unknown server error",
        stack: err.stack || null,
      },
      { status: 500 }
    );
  }
}
