import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase"; // Make sure the path is correct

export async function POST(req: NextRequest) {
  try {
    const reqBody = await req.json();
    const { subscription_id } = reqBody;

    // fetch the subscription row by id
    const { data, error } = await supabase
      .from("SubscriptionData")
      .select("*")
      .eq("id", subscription_id)
      .single(); // ensures only one row is returned

    if (error) {
      console.error("Supabase fetch error:", error);
      return NextResponse.json({ status: false, error: error.message });
    }

    // now `data` is an object like { score_limit: 1 }
    return NextResponse.json({
      status: true,
      data, // return it in the response
    });
  } catch (err) {
    console.error("Failed to fetch SubscriptionData:", err);
    return NextResponse.json({ status: false, error: "Something went wrong" });
  }
}
