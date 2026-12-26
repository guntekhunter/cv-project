import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

function generateSlug(title: string) {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");

  return `${base || "job"}-${Date.now()}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      title,
      slug,
      company,
      location,
      description,
      condition,
      employment_type,
      salary_min,
      salary_max,
      currency,
      application_url,
      is_active,
      expires_at,
    } = body;

    if (!title || !application_url) {
      return NextResponse.json(
        { status: false, error: "Judul lowongan dan URL lamaran wajib diisi." },
        { status: 400 },
      );
    }

    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from("jobs")
      .insert([
        {
          title: String(title).trim(),
          slug: slug ? String(slug).trim() : generateSlug(String(title)),
          company: company ? String(company).trim() : null,
          location: location ? String(location).trim() : null,
          description: description ? String(description).trim() : null,
          condition: condition ? String(condition).trim() : null,
          employment_type: employment_type ? String(employment_type).trim() : null,
          salary_min:
            salary_min !== "" && salary_min !== null && salary_min !== undefined
              ? Number(salary_min)
              : null,
          salary_max:
            salary_max !== "" && salary_max !== null && salary_max !== undefined
              ? Number(salary_max)
              : null,
          currency: currency ? String(currency).trim() : "IDR",
          application_url: String(application_url).trim(),
          is_active: typeof is_active === "boolean" ? is_active : true,
          published_at: now,
          expires_at: expires_at ? new Date(expires_at).toISOString() : null,
          last_synced_at: now,
          created_at: now,
          updated_at: now,
        },
      ])
      .select()
      .single();

    if (error) {
      console.error("Supabase error inserting job:", error);
      return NextResponse.json(
        { status: false, error: error.message },
        { status: 500 },
      );
    }

    return NextResponse.json({
      status: true,
      data,
    });
  } catch (err) {
    console.error("Failed to create job:", err);
    return NextResponse.json(
      { status: false, error: "Something went wrong" },
      { status: 500 },
    );
  }
}
