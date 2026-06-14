import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase"; // Adjust the path if needed

export async function POST(req: NextRequest) {
  const reqBody = await req.json();

  // Strip per-CV fields — these go to Cv table, not PersonalData
  const { position, job_title, professional_summary, cv_id, ...personalUpdatePayload } = reqBody;

  try {
    // Check if the personalData exists
    const { data: existing, error: findError } = await supabase
      .from("PersonalData")
      .select("*")
      .eq("id", reqBody.id)
      .single();

    if (findError || !existing) {
      return NextResponse.json(
        { error: `No personalData found for id ${reqBody.id}` },
        { status: 404 }
      );
    }

    // Update the PersonalData (shared fields only — no professional_summary or position)
    const { data: updated, error: updateError } = await supabase
      .from("PersonalData")
      .update(personalUpdatePayload)
      .eq("id", reqBody.id)
      .select()
      .single();

    if (updateError) throw updateError;

    // Save per-CV fields to Cv table using the cv_id from this PersonalData
    const effectiveCvId = cv_id || existing.cv_id;
    if (effectiveCvId) {
      const cvUpdate: any = {};
      if (professional_summary !== undefined) cvUpdate.professional_summary = professional_summary;
      if (position !== undefined) cvUpdate.position = position;

      if (Object.keys(cvUpdate).length > 0) {
        await supabase.from("Cv").update(cvUpdate).eq("id", effectiveCvId);
      }
    }

    return NextResponse.json({
      status: "Ok",
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || err }, { status: 500 });
  }
}
