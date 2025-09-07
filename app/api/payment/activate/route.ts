import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase"; // adjust path if needed

export async function POST(req: NextRequest) {
  try {
    const reqBody = await req.json();
    const { userId, plan_id, subscriptionId } = reqBody; // userId = INT, plan = "basic" | "pro" | "premium"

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

    // Update user table with chosen plan_id
    const { error: updateError } = await supabase
      .from("users")
      .update({ plan: plan_id }) // 👈 "plan" should be a FK field in users table
      .eq("id", userId);

    const { error: errorSubscription } = await supabase
      .from("SubscriptionData")
      .update({ plan_id: plan_id })
      .eq("id", subscriptionId);

    if (errorSubscription) {
      console.log("subscription", errorSubscription);
    }

    if (updateError) throw updateError;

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
