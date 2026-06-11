import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

// GET /api/templates — fetch all templates
export async function GET() {
  try {
    const { data, error } = await supabase
      .from("templates")
      .select("id, name, thumbnail, config, version, created_at")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return NextResponse.json({ status: true, templates: data });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Something went wrong";
    return NextResponse.json({ status: false, error: message }, { status: 500 });
  }
}

// POST /api/templates — create a new template (admin only)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, thumbnail, config } = body;

    if (!name || !config) {
      return NextResponse.json(
        { status: false, error: "name and config are required" },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("templates")
      .insert({
        name,
        thumbnail: thumbnail ?? null,
        config,
        version: 1,
      })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ status: true, template: data }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Something went wrong";
    return NextResponse.json({ status: false, error: message }, { status: 500 });
  }
}
