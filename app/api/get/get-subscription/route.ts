import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase"; // Make sure the path is correct

export async function POST(req: NextRequest) {
  try {
    const { user_id } = await req.json();

    const { data, error } = await supabase
      .from("SubscriptionData")
      .select("*")
      .eq("user_id", user_id)
      .order("created_at", { ascending: false })
      .limit(1);

    if (error) {
      console.error("Supabase fetch error:", error);
      return NextResponse.json({ status: false, error: error.message });
    }

    if (!data || data.length === 0) {
      return NextResponse.json({
        status: false,
        error: "Subscription not found",
      });
    }

    return NextResponse.json({ status: true, data: data[0] });
  } catch (err: any) {
    console.error("Failed to fetch SubscriptionData:", err);
    return NextResponse.json({
      status: false,
      error: err.message || "Something went wrong",
    });
  }
}
