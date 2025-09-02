import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { supabase } from "../../../../lib/supabase"; // adjust path if needed

export async function POST(req: NextRequest) {
  const reqBody = await req.json();
  const sessionId = randomUUID();

  console.log("ini datanya", reqBody.user_id);

  try {
    let newCv;
    let subscriptionId;
    if (!reqBody.user_id) {
      // Guest CV
      const { data, error } = await supabase
        .from("Cv")
        .insert([{ type: reqBody.type, temp_token: sessionId }])
        .select()
        .single();

      //add new subscribtion if the id is not existing yet
      const { data: newSubscription, error: insertErr } = await supabase
        .from("SubscriptionData")
        .insert([
          {
            created_at: new Date().toISOString(), // current timestamp
            cv_limit: 1, // integer limit
          },
        ])
        .select("id")
        .single();

      if (insertErr) {
        console.error("Insert failed:", insertErr);
      } else {
        console.log("New subscription:", newSubscription);
        subscriptionId = newSubscription;
      }

      console.log("ini id subscriptionnya", subscriptionId);
      if (error) throw error;
      newCv = data;
    } else {
      // Registered user
      const { data, error } = await supabase
        .from("Cv")
        .insert([{ type: reqBody.type, user_id: reqBody.user_id }])
        .select()
        .single();

      //letter add or multiply the subscriptionData plan +1

      if (error) throw error;
      newCv = data;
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
