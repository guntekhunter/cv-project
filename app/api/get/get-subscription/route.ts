import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase"; // Make sure the path is correct

export async function POST(req: NextRequest) {
  try {
    const { user_id } = await req.json();

    const { data, error } = await supabase
      .from("SubscriptionData")
      .select("*")
      .eq("user_id", user_id)
      .maybeSingle(); // safer than .single()

    if (error) {
      console.error("Supabase fetch error:", error);
      return NextResponse.json({ status: false, error: error.message });
    }

    if (!data) {
      return NextResponse.json({
        status: false,
        error: "Subscription not found",
      });
    }

    return NextResponse.json({ status: true, data });
  } catch (err: any) {
    console.error("Failed to fetch SubscriptionData:", err);
    return NextResponse.json({
      status: false,
      error: err.message || "Something went wrong",
    });
  }
}
