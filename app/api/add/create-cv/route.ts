import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { supabase } from "../../../../lib/supabase"; // adjust path

export async function POST(req: NextRequest) {
  const reqBody = await req.json();
  const sessionId = randomUUID();

  try {
    let newCv;
    let subscriptionId;

    // guest
    if (!reqBody.user_id) {
      // Insert CV with temp token
      const { data: cvData, error: cvError } = await supabase
        .from("Cv")
        .insert([
          {
            type: reqBody.type,
            temp_token: sessionId,
            languange: reqBody.languange,
          },
        ])
        .select()
        .single();
      if (cvError) throw cvError;

      // Insert new subscription row for guest
      const { data: newSubscription, error: insertErr } = await supabase
        .from("SubscriptionData")
        .insert([
          {
            created_at: new Date().toISOString(),
            cv_limit: 1,
            // temp_token: sessionId, // optional: link it to guest
          },
        ])
        .select("id")
        .single();
      if (insertErr) throw insertErr;

      subscriptionId = newSubscription.id;
      newCv = cvData;
    // logged-in user
    } else {
      const userId = reqBody.user_id;

      // 1. Check current usage
      const { data: existingSub, error: subError } = await supabase
        .from("SubscriptionData")
        .select("*")
        .eq("user_id", userId)
        .maybeSingle();

      if (subError) throw subError;

      const planId = existingSub?.plan_id || 1;
      const usedCv = existingSub?.cv_limit || 0;

      let maxCv = 1; // default for Plan 1
      if (planId === 2) maxCv = 2;
      if (planId === 3) maxCv = Infinity;

      if (usedCv >= maxCv) {
        return NextResponse.json(
          { 
            status: false, 
            error: "CV limit reached", 
            message: `Your current plan (Plan ${planId}) allows only ${maxCv} CVs. Please upgrade to create more.` 
          },
          { status: 403 }
        );
      }

      // 2. Create CV
      const { data: cvData, error: cvError } = await supabase
        .from("Cv")
        .insert([
          {
            type: reqBody.type,
            user_id: userId,
            languange: reqBody.languange,
          },
        ])
        .select()
        .single();
      if (cvError) throw cvError;

      // 3. Update or create subscription entry
      if (existingSub) {
        const { data: updatedSub, error: updateErr } = await supabase
          .from("SubscriptionData")
          .update({
            cv_limit: usedCv + 1,
          })
          .eq("id", existingSub.id)
          .select("id")
          .single();
        if (updateErr) throw updateErr;
        subscriptionId = updatedSub.id;
      } else {
        const { data: newSub, error: insertErr } = await supabase
          .from("SubscriptionData")
          .insert([
            {
              created_at: new Date().toISOString(),
              cv_limit: 1,
              user_id: userId,
            },
          ])
          .select("id")
          .single();
        if (insertErr) throw insertErr;
        subscriptionId = newSub.id;
      }

      newCv = cvData;
    }

    return NextResponse.json({
      status: true,
      data: newCv,
      subscription_id: subscriptionId,
    });
  } catch (err: any) {
    console.error("Failed to create CV:", err.message);
    return NextResponse.json(
      { status: false, error: err.message },
      { status: 500 }
    );
  }
}
