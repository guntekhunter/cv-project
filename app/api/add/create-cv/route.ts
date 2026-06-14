import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import { supabase } from "../../../../lib/supabase"; // adjust path

export async function POST(req: NextRequest) {
  const reqBody = await req.json();
  const sessionId = randomUUID();

  try {
    let newCv;
    let subscriptionId;
    let personalId: number | null = null;

    // ── Helper: insert a row and return it safely ──
    const insertAndReturn = async (table: string, payload: object) => {
      const { data, error } = await supabase.from(table).insert([payload]).select();
      if (error) throw new Error(`[${table}] insert error: ${error.message} (code: ${error.code})`);
      if (!data || data.length === 0) throw new Error(`[${table}] insert returned no rows. Possible RLS block or constraint violation.`);
      return data[0];
    };

    const updateAndReturn = async (table: string, update: object, matchCol: string, matchVal: any) => {
      const { data, error } = await supabase.from(table).update(update).eq(matchCol, matchVal).select("id");
      if (error) throw new Error(`[${table}] update error: ${error.message} (code: ${error.code})`);
      if (!data || data.length === 0) throw new Error(`[${table}] update returned no rows. Row may not exist or RLS blocked it.`);
      return data[0];
    };

    // ── Guest (no user_id) ──
    if (!reqBody.user_id) {
      const cvData = await insertAndReturn("Cv", {
        type: reqBody.type,
        temp_token: sessionId,
        languange: reqBody.languange,
      });

      const newSubscription = await insertAndReturn("SubscriptionData", {
        created_at: new Date().toISOString(),
        cv_limit: 1,
      });

      subscriptionId = newSubscription.id;
      newCv = cvData;

    // ── Logged-in user ──
    } else {
      const userId = reqBody.user_id;

      // 1. Check current usage
      const { data: subData, error: subError } = await supabase
        .from("SubscriptionData")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(1);

      if (subError) throw new Error(`[SubscriptionData] fetch error: ${subError.message}`);

      const existingSub = subData && subData.length > 0 ? subData[0] : null;

      const planId = existingSub?.plan_id || 1;
      const usedCv = existingSub?.cv_limit || 0;

      let maxCv = 1;
      if (planId === 2) maxCv = 2;
      if (planId === 3) maxCv = Infinity;

      if (usedCv >= maxCv) {
        return NextResponse.json(
          {
            status: false,
            error: "Pembuatan CVmu sudah mencapai batas",
            message: `akunmu merupakan user dengan (Plan ${planId}) hanya boleh membuat ${maxCv} CV. silahkan upgrade untuk membuat lebih banyak CV`,
          },
          { status: 403 }
        );
      }

      // 2. Create CV
      const cvData = await insertAndReturn("Cv", {
        type: reqBody.type,
        user_id: userId,
        languange: reqBody.languange,
      });

      // 3. Update or create subscription
      if (existingSub) {
        const updatedSub = await updateAndReturn("SubscriptionData", { cv_limit: usedCv + 1 }, "id", existingSub.id);
        subscriptionId = updatedSub.id;
      } else {
        const newSub = await insertAndReturn("SubscriptionData", {
          created_at: new Date().toISOString(),
          cv_limit: 1,
          user_id: userId,
        });
        subscriptionId = newSub.id;
      }

      newCv = cvData;

      // 4. Check if user already has PersonalData (auto-link for auto-fill)
      const { data: existingPersonalData } = await supabase
        .from("PersonalData")
        .select("id")
        .eq("user_id", userId)
        .maybeSingle();

      if (existingPersonalData) {
        personalId = existingPersonalData.id;
      }
    }

    return NextResponse.json({
      status: true,
      data: newCv,
      subscription_id: subscriptionId,
      personal_id: personalId, // null if first-time user, existing id if returning user
    });

  } catch (err: any) {
    console.error("Failed to create CV:", err.message);
    return NextResponse.json(
      { status: false, error: err.message },
      { status: 500 }
    );
  }
}
