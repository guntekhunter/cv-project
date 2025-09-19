// app/api/subscription-status/route.ts
import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  try {
    const { user_id } = await req.json();

    // 1. Get user subscription data
    const { data: subscription, error: subError } = await supabase
      .from("SubscriptionData")
      .select("*")
      .eq("user_id", user_id)
      .maybeSingle();

    if (subError) {
      console.error("Supabase subscription error:", subError);
      return NextResponse.json({ status: false, error: subError.message });
    }

    if (!subscription) {
      return NextResponse.json({
        status: false,
        error: "Subscription not found",
      });
    }

    // 2. Get plan info
    const { data: plan, error: planError } = await supabase
      .from("plans") // your table name might be different
      .select("*")
      .eq("id", subscription.plan_id) // plan column in SubscriptionData = plan.id
      .maybeSingle();

    if (planError) {
      console.error("Supabase plan error:", planError);
      return NextResponse.json({ status: false, error: planError.message });
    }

    if (!plan) {
      return NextResponse.json({
        status: false,
        error: "Plan not found",
      });
    }

    // 3. Check limits
    const limits = {
      cv_limit: {
        used: subscription.cv_limit,
        max: plan.cv_limit,
        exceeded: subscription.cv_limit >= plan.cv_limit,
        needUpgrade: subscription.cv_limit >= plan.cv_limit, // alias for exceeded
      },
      score_limit: {
        used: subscription.score_limit,
        max: plan.score_limit,
        exceeded: subscription.score_limit >= plan.score_limit,
        needUpgrade: subscription.score_limit >= plan.score_limit,
      },
      update_limit: {
        used: subscription.update_limit,
        max: plan.update_limit,
        exceeded: subscription.update_limit >= plan.update_limit,
        needUpgrade: subscription.update_limit >= plan.update_limit,
      },
    };

    // 4. Check expiration (if you store start_date / end_date in subscription)
    let expired = false;
    if (subscription.start_date && plan.duration_days) {
      const start = new Date(subscription.start_date);
      const end = new Date(start);
      end.setDate(end.getDate() + plan.duration_days);
      expired = Date.now() > end.getTime();
    }

    return NextResponse.json({
      status: true,
      subscription,
      plan,
      limits,
      expired,
      needUpgrade:
        expired || Object.values(limits).some((l: any) => l.exceeded === true),
    });
  } catch (err: any) {
    console.error("Failed to fetch subscription status:", err);
    return NextResponse.json({
      status: false,
      error: err.message || "Something went wrong",
    });
  }
}
