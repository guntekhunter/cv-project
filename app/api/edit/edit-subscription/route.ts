import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { id, ...updateFields } = body; // separate id from the rest

  try {
    const { data: updated, error } = await supabase
      .from("SubscriptionData")
      .update(updateFields) // update all provided fields
      .eq("id", id) // make sure only the correct row is updated
      .select(); // return updated row(s)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || err }, { status: 500 });
  }
}
