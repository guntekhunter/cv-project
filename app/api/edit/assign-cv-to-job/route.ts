import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

/**
 * Assign an existing CV to a job/application by:
 * 1. Setting Cv.job_id = job_id
 * 2. Updating PersonalData.cv_id to point to this CV
 *    so get-aplicantion-cv can reliably find the PersonalData on page reload.
 */
export async function POST(req: NextRequest) {
  try {
    const { cv_id, job_id } = await req.json();

    if (!cv_id || !job_id) {
      return NextResponse.json(
        { success: false, error: "cv_id and job_id are required" },
        { status: 400 }
      );
    }

    let actualJobId = job_id;
    try {
      const { data: application, error: appError } = await supabase
        .from("Aplications")
        .select("job_id")
        .eq("id", job_id)
        .maybeSingle();

      if (!appError && application && application.job_id) {
        actualJobId = application.job_id;
      }
    } catch (err) {
      console.log("Could not look up Aplications.id:", err);
    }

    // 1. Update Cv.job_id
    let { data: cv, error: cvError } = await supabase
      .from("Cv")
      .update({ job_id: actualJobId })
      .eq("id", cv_id)
      .select("id, user_id")
      .single();

    // If the database complains about foreign key constraint, it's highly likely
    // the Cv.job_id column is currently constrained to reference Aplications.id
    // instead of Jobs.id. In that case, we fallback to storing the Application ID.
    if (cvError && cvError.message.includes("violates foreign key constraint")) {
      console.log("FK violation on actualJobId, falling back to application ID");
      const fallback = await supabase
        .from("Cv")
        .update({ job_id: job_id })
        .eq("id", cv_id)
        .select("id, user_id")
        .single();
      
      cv = fallback.data;
      cvError = fallback.error;
    }

    if (cvError || !cv) {
      console.error("Failed to update Cv.job_id:", cvError);
      return NextResponse.json(
        { success: false, error: cvError?.message || "CV not found" },
        { status: 400 }
      );
    }

    // 2. Update PersonalData.cv_id to point to this CV
    //    This ensures get-aplicantion-cv can find PersonalData by cv_id on page reload.
    if (cv.user_id) {
      await supabase
        .from("PersonalData")
        .update({ cv_id })
        .eq("user_id", cv.user_id);
    } else {
      // Fallback: update by existing cv_id link
      await supabase
        .from("PersonalData")
        .update({ cv_id })
        .eq("cv_id", cv_id);
    }

    return NextResponse.json({ success: true, cv });
  } catch (err: any) {
    console.error("Failed to assign CV to job:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
