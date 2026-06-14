// app/api/subscription-status/route.ts
import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  try {
    const { user_id } = await req.json();

    // 1. Get user subscription data
    const { data: subData, error: subError } = await supabase
      .from("SubscriptionData")
      .select("*")
      .eq("user_id", user_id)
      .order("created_at", { ascending: false })
      .limit(1);

    if (subError) {
      console.error("Supabase subscription error:", subError);
      return NextResponse.json({ status: false, error: subError.message });
    }

    let currentSubscription = subData && subData.length > 0 ? subData[0] : null;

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

    // 3. Build limits with core logic overrides
    const planId = currentSubscription.plan_id === null ? 1 : Number(currentSubscription.plan_id ?? plan.id);
    
    let maxCv = plan.cv_limit;
    let maxScore = plan.score_limit;
    let maxUpdate = plan.update_limit;

    if (planId === 1) {
      maxCv = 1;
      maxScore = 2;
    } else if (planId === 2) {
      maxCv = 2; // 1 initial + 1 extra
      maxScore = 3;
      maxUpdate = Infinity; // can edit every time
    } else if (planId === 3) {
      maxCv = Infinity;
      maxScore = Infinity;
      maxUpdate = Infinity;
    }

    let limits = {
      cv_limit: {
        used: currentSubscription.cv_limit || 0,
        max: maxCv,
        exceeded: (currentSubscription.cv_limit || 0) >= maxCv,
        needUpgrade: (currentSubscription.cv_limit || 0) >= maxCv,
      },
      score_limit: {
        used: currentSubscription.score_limit || 0,
        max: maxScore,
        exceeded: (currentSubscription.score_limit || 0) >= maxScore,
        needUpgrade: (currentSubscription.score_limit || 0) >= maxScore,
      },
      update_limit: {
        used: currentSubscription.update_limit || 0,
        max: maxUpdate,
        exceeded: (currentSubscription.update_limit || 0) >= maxUpdate,
        needUpgrade: (currentSubscription.update_limit || 0) >= maxUpdate,
      },
    };

    // If plan is 3 (unlimited), override limits + needUpgrade (redundant but safe)
    if (planId === 3) {
      limits = {
        cv_limit: {
          used: currentSubscription.cv_limit || 0,
          max: Infinity,
          exceeded: false,
          needUpgrade: false,
        },
        score_limit: {
          used: currentSubscription.score_limit || 0,
          max: Infinity,
          exceeded: false,
          needUpgrade: false,
        },
        update_limit: {
          used: currentSubscription.update_limit || 0,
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
      Number(currentSubscription.plan_id) === 3 || Number(plan.id) === 3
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
