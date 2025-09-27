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

    let currentSubscription = subscription;

    // If no subscription found → create one with plan = 1
    if (!currentSubscription) {
      const { data: newSub, error: insertError } = await supabase
        .from("SubscriptionData")
        .insert([{ user_id: user_id, plan_id: 1 }])
        .select()
        .single();

      if (insertError) {
        console.error("Error creating subscription:", insertError);
        return NextResponse.json({
          status: false,
          error: insertError.message,
        });
      }

      currentSubscription = newSub;
    }

    // 2. Get plan info
    const { data: plan, error: planError } = await supabase
      .from("plans")
      .select("*")
      .eq("id", currentSubscription.plan ?? currentSubscription.plan_id)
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

    // 3. Build limits
    let limits = {
      cv_limit: {
        used: currentSubscription.cv_limit,
        max: plan.cv_limit,
        exceeded: currentSubscription.cv_limit >= plan.cv_limit,
        needUpgrade: currentSubscription.cv_limit >= plan.cv_limit,
      },
      score_limit: {
        used: currentSubscription.score_limit,
        max: plan.score_limit,
        exceeded: currentSubscription.score_limit >= plan.score_limit,
        needUpgrade: currentSubscription.score_limit >= plan.score_limit,
      },
      update_limit: {
        used: currentSubscription.update_limit,
        max: plan.update_limit,
        exceeded: currentSubscription.update_limit >= plan.update_limit,
        needUpgrade: currentSubscription.update_limit >= plan.update_limit,
      },
    };

    // If plan is 3 (unlimited), override limits + needUpgrade
    if (currentSubscription.plan_id === 3 || plan.id === 3) {
      limits = {
        cv_limit: {
          used: currentSubscription.cv_limit,
          max: Infinity,
          exceeded: false,
          needUpgrade: false,
        },
        score_limit: {
          used: currentSubscription.score_limit,
          max: Infinity,
          exceeded: false,
          needUpgrade: false,
        },
        update_limit: {
          used: currentSubscription.update_limit,
          max: Infinity,
          exceeded: false,
          needUpgrade: false,
        },
      };
    }

    // 4. Check expiration
    let expired = false;
    if (currentSubscription.start_date && plan.duration_days) {
      const start = new Date(currentSubscription.start_date);
      const end = new Date(start);
      end.setDate(end.getDate() + plan.duration_days);
      expired = Date.now() > end.getTime();
    }

    // needUpgrade false if plan 3
    const needUpgrade =
      currentSubscription.plan_id === 3 || plan.id === 3
        ? false
        : expired ||
          Object.values(limits).some((l: any) => l.exceeded === true);

    return NextResponse.json({
      status: true,
      subscription: currentSubscription,
      plan,
      limits,
      expired,
      needUpgrade,
    });
  } catch (err: any) {
    console.error("Failed to fetch subscription status:", err);
    return NextResponse.json({
      status: false,
      error: err.message || "Something went wrong",
    });
  }
}
