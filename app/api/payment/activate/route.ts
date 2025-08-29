import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase"; // adjust path if needed

export async function POST(req: NextRequest) {
  try {
    const reqBody = await req.json();
    const userId = parseInt(reqBody.userId); // assuming INT user_id
    const plan = reqBody.plan; // "basic" or "pro"

    if (!userId || !plan) {
      return NextResponse.json({
        status: false,
        error: "Missing required fields (userId, plan)",
      });
    }

    // map plan name -> plan_id
    const planId = plan === "basic" ? 2 : 3;
    const startDate = new Date();
    const endDate = new Date(startDate.getTime() + 30 * 24 * 60 * 60 * 1000);

    // Upsert subscription
    const { error: subError } = await supabase.from("user_subscription").upsert(
      {
        user_id: userId,
        plan_id: planId,
        start_date: startDate.toISOString(),
        end_date: endDate.toISOString(),
        is_active: true,
      },
      { onConflict: "user_id" }
    );

    if (subError) throw subError;

    // Reset usage tracking
    const month = new Date().toISOString().slice(0, 7); // "YYYY-MM"
    const features =
      planId === 2
        ? ["cv_score_check", "cv_update"] // basic
        : ["cv_score_check", "cv_update"]; // pro (unlimited → handle in logic)

    for (const feature of features) {
      const { error: usageError } = await supabase
        .from("usage_tracking")
        .upsert(
          {
            user_id: userId,
            feature,
            used_count: 0,
            month,
          },
          { onConflict: "user_id,feature,month" } // multiple columns, comma-separated string
        );
      if (usageError) throw usageError;
    }

    return NextResponse.json({
      status: true,
      message: "Subscription activated successfully",
      plan: planId,
      startDate,
      endDate,
    });
  } catch (err: any) {
    console.error("Failed to activate subscription:", err?.message || err);
    return NextResponse.json({
      status: false,
      error: err?.message || "Something went wrong",
    });
  }
}
