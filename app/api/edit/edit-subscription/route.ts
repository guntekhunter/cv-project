import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { id, ...fields } = body;

  try {
    if (!id) {
      // no id at all → insert new row
      const { data: inserted, error: insertError } = await supabase
        .from("SubscriptionData")
        .insert(fields)
        .select();

      if (insertError)
        return NextResponse.json(
          { error: insertError.message },
          { status: 500 }
        );

      return NextResponse.json({ data: inserted });
    }

    // id provided → try to update
    const { data: updated, error: updateError } = await supabase
      .from("SubscriptionData")
      .update(fields)
      .eq("id", id)
      .select();

    if (updateError)
      return NextResponse.json({ error: updateError.message }, { status: 500 });

    // if nothing updated (id didn’t exist) → insert
    if (!updated || updated.length === 0) {
      const { data: inserted, error: insertError } = await supabase
        .from("SubscriptionData")
        .insert({ id, ...fields }) // keep id if you want
        .select();

      if (insertError)
        return NextResponse.json(
          { error: insertError.message },
          { status: 500 }
        );

      return NextResponse.json({ data: inserted });
    }

    return NextResponse.json({ data: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || err }, { status: 500 });
  }
}
