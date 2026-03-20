import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase"; // adjust path if needed

export async function POST(req: NextRequest) {
  try {
    const reqBody = await req.json();
    const { userId, plan_id, subscriptionId, expired_date } = reqBody; // userId = INT, plan = "basic" | "pro" | "premium"

    if (!userId || !plan_id) {
      return NextResponse.json({
        status: false,
        error: "Missing required fields (userId, plan)",
      });
    }

    // Map plan slug -> plan_id
    // let planId: number | null = null;
    // if (plan === "basic") planId = 1;
    // else if (plan === "pro") planId = 2;
    // else if (plan === "premium") planId = 3;

    if (!plan_id) {
      return NextResponse.json({
        status: false,
        error: "Invalid plan selected",
      });
    }

    // 1. Update user table plan field if it's Lifetime (plan_id: 3)
    if (plan_id === 3) {
      await supabase
        .from("user")
        .update({ plan: plan_id })
        .eq("id", userId);
    }

    // 2. Handle SubscriptionData update
    if (plan_id === 2) {
      // "Buy per CV" -> Actually we want to decrement the USED count to give them another slot
      // Or we could have a specific 'bonus' column, but let's stick to the current logic:
      // Decrementing cv_limit by 1 allows creating one more CV.
      const { data: currentSub } = await supabase
        .from("SubscriptionData")
        .select("cv_limit")
        .eq("id", subscriptionId)
        .single();

      if (currentSub) {
        // Ensure we don't go below 0, although it's unlikely
        const newLimit = Math.max(0, (currentSub.cv_limit || 0) - 1);
        await supabase
          .from("SubscriptionData")
          .update({ cv_limit: newLimit })
          .eq("id", subscriptionId);
      }
    } else {
      // For Plan 1 (Free) or 3 (Lifetime), just update the plan_id (and expired_date if provided)
      const updatePayload: any = { plan_id: plan_id };
      if (expired_date) {
        updatePayload.expired_date = expired_date;
      }
      await supabase
        .from("SubscriptionData")
        .update(updatePayload)
        .eq("id", subscriptionId);
    }

    return NextResponse.json({
      status: true,
      message: "Subscription updated successfully",
      userId,
      plan: plan_id,
    });
  } catch (err: any) {
    console.error("Failed to update subscription:", err?.message || err);
    return NextResponse.json({
      status: false,
      error: err?.message || "Something went wrong",
    });
  }
}
