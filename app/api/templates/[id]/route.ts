import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

// GET /api/templates/[id] — fetch single template with full config
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const { data, error } = await supabase
      .from("templates")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;
    if (!data) {
      return NextResponse.json(
        { status: false, error: "Template not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ status: true, template: data });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Something went wrong";
    return NextResponse.json({ status: false, error: message }, { status: 500 });
  }
}

// PUT /api/templates/[id] — update an existing template (admin only)
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const body = await req.json();
    const { name, thumbnail, config } = body;

    // Fetch current version to increment it
    const { data: currentTemp } = await supabase
      .from("templates")
      .select("version")
      .eq("id", id)
      .maybeSingle();

    const nextVersion = currentTemp ? (currentTemp.version || 1) + 1 : 1;

    const { data, error } = await supabase
      .from("templates")
      .update({
        ...(name !== undefined && { name }),
        ...(thumbnail !== undefined && { thumbnail }),
        ...(config !== undefined && { config }),
        version: nextVersion,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json({ status: true, template: data });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Something went wrong";
    return NextResponse.json({ status: false, error: message }, { status: 500 });
  }
}

// DELETE /api/templates/[id] — delete a template (admin only)
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  try {
    const { error } = await supabase
      .from("templates")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return NextResponse.json({ status: true, message: "Template deleted" });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Something went wrong";
    return NextResponse.json({ status: false, error: message }, { status: 500 });
  }
}
