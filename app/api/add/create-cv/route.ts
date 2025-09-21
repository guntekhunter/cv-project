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
    } else {
      // logged-in user
      const { data: cvData, error: cvError } = await supabase
        .from("Cv")
        .insert([
          {
            type: reqBody.type,
            user_id: reqBody.user_id,
            languange: reqBody.languange,
          },
        ])
        .select()
        .single();
      if (cvError) throw cvError;

      // Check if subscription already exists for this user
      const { data: existingSub, error: subError } = await supabase
        .from("SubscriptionData")
        .select("*")
        .eq("user_id", reqBody.user_id)
        .maybeSingle(); // returns null if not found

      if (subError) throw subError;

      if (existingSub) {
        // update the subscription (for example increment cv_limit)
        const { data: updatedSub, error: updateErr } = await supabase
          .from("SubscriptionData")
          .update({
            cv_limit: existingSub.cv_limit + 1, // increment
            // updated_at: new Date().toISOString(),
          })
          .eq("id", existingSub.id)
          .select("id")
          .single();
        if (updateErr) throw updateErr;
        subscriptionId = updatedSub.id;
      } else {
        // create a new subscription
        const { data: newSub, error: insertErr } = await supabase
          .from("SubscriptionData")
          .insert([
            {
              created_at: new Date().toISOString(),
              cv_limit: 1,
              user_id: reqBody.user_id,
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
