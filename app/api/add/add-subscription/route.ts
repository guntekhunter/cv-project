// /api/add/add-subscription/route.ts
import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { supabase } from "../../../../lib/supabase";

export async function GET(req: NextRequest) {
  // ✅ get query params from URL
  const userId = req.nextUrl.searchParams.get("user_id");
  const sessionId = randomUUID();

  try {
    let subscriptionId: number | null = null;

    if (!userId) {
      // add new subscription if no user_id
      const { data: newSubscription, error: insertErr } = await supabase
        .from("SubscriptionData")
        .insert([
          {
            created_at: new Date().toISOString(), // current timestamp
            score_limit: +1,
          },
        ])
        .select("id")
        .single();

      if (insertErr) {
        console.error("Insert failed:", insertErr);
      } else {
        console.log("New subscription:", newSubscription);
        subscriptionId = newSubscription.id; // ✅ only the id
      }
    }

    return NextResponse.json({
      status: true,
      subscription_id: subscriptionId,
    });
  } catch (err: any) {
    console.error("Failed to create subscription:", err.message);
    return NextResponse.json(
      { status: false, error: err.message },
      { status: 500 }
    );
  }
}
