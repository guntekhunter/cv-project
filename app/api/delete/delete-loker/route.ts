import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { status: false, error: "Missing job id" },
        { status: 400 },
      );
    }

    const { error } = await supabase.from("jobs").delete().eq("id", id);

    if (error) {
      console.error("Supabase error deleting job:", error);
      return NextResponse.json(
        { status: false, error: error.message },
        { status: 500 },
      );
    }

    return NextResponse.json({
      status: true,
    });
  } catch (err) {
    console.error("Failed to delete job:", err);
    return NextResponse.json(
      { status: false, error: "Something went wrong" },
      { status: 500 },
    );
  }
}
