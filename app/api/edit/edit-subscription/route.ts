import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { id, ...fields } = body;

  try {
    // CASE 1: id provided
    if (id) {
      const { data: updated, error: updateError } = await supabase
        .from("SubscriptionData")
        .update(fields)
        .eq("id", id)
        .select();

      if (updateError) {
        return NextResponse.json(
          { error: updateError.message },
          { status: 500 }
        );
      }

      // If nothing updated, insert new with id
      if (!updated || updated.length === 0) {
        const { data: inserted, error: insertError } = await supabase
          .from("SubscriptionData")
          .insert({ id, ...fields })
          .select();

        if (insertError)
          return NextResponse.json(
            { error: insertError.message },
            { status: 500 }
          );

        return NextResponse.json({ data: inserted });
      }

      return NextResponse.json({ data: updated });
    }

    // CASE 2: no id, but user_id present
    if (fields.user_id) {
      // try update by user_id
      const { data: updatedByUser, error: updateUserError } = await supabase
        .from("SubscriptionData")
        .update(fields)
        .eq("user_id", fields.user_id)
        .select();

      if (updateUserError) {
        return NextResponse.json(
          { error: updateUserError.message },
          { status: 500 }
        );
      }

      // If nothing updated, insert new with user_id
      if (!updatedByUser || updatedByUser.length === 0) {
        const { data: insertedUser, error: insertUserError } = await supabase
          .from("SubscriptionData")
          .insert(fields)
          .select();

        if (insertUserError)
          return NextResponse.json(
            { error: insertUserError.message },
            { status: 500 }
          );

        return NextResponse.json({ data: insertedUser });
      }

      return NextResponse.json({ data: updatedByUser });
    }

    // CASE 3: no id and no user_id at all → insert
    const { data: inserted, error: insertError } = await supabase
      .from("SubscriptionData")
      .insert(fields)
      .select();

    if (insertError)
      return NextResponse.json({ error: insertError.message }, { status: 500 });

    return NextResponse.json({ data: inserted });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || err }, { status: 500 });
  }
}
