import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  const reqBody = await req.json();

  try {
    // 1. Delete the social media entry by ID
    const { data: deleted, error: deleteError } = await supabase
      .from("SocialMedia")
      .delete()
      .eq("id", reqBody.id)
      .select()
      .single();

    if (deleteError) throw deleteError;

    // List fetch REMOVED for optimization

    return NextResponse.json({
      status: true,
      deleted,
    });
  } catch (err: any) {
    console.error("Supabase error:", err);
    return NextResponse.json(
      { error: err.message || "Unknown server error" },
      { status: 500 }
    );
  }
}
