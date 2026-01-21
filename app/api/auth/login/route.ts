import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase"; // adjust if needed

export async function POST(req: NextRequest) {
  try {
    const { email, password, cv_id } = await req.json();

    // 1. Sign in with Supabase Auth
    const { data: authData, error: authError } =
      await supabase.auth.signInWithPassword({ email, password });

    if (authError) {
      return NextResponse.json(
        { error: "Email atau password salah" },
        { status: 400 }
      );
    }

    const user = authData.user;
    const token = authData.session?.access_token;

    if (!user || !token) {
      return NextResponse.json(
        { error: "Gagal login. Data tidak lengkap." },
        { status: 500 }
      );
    }

    // 2. Fetch custom user data from your "user" table
    let { data: customUser, error: userError } = await supabase
      .from("user")
      .select("*")
      .eq("auth_id", user.id)
      .maybeSingle();

    // Fallback: search by email if auth_id lookup fails
    if (!customUser && !userError) {
      const { data: userByEmail, error: emailError } = await supabase
        .from("user")
        .select("*")
        .eq("email", email)
        .maybeSingle();

      if (userByEmail) {
        customUser = userByEmail;
        // Repair the link: update auth_id for this user
        await supabase
          .from("user")
          .update({ auth_id: user.id })
          .eq("id", userByEmail.id);
      }
    }

    if (!customUser) {
      return NextResponse.json(
        { error: "Data profil pengguna tidak ditemukan. Silakan hubungi dukungan." },
        { status: 404 }
      );
    }

    if (userError) {
      return NextResponse.json(
        { error: "Terjadi kesalahan saat mengambil data profil: " + userError.message },
        { status: 500 }
      );
    }

    // 3. Link CV if cv_id is provided
    if (cv_id && cv_id !== "null") {
      const { error: updateCvError } = await supabase
        .from("Cv")
        .update({ user_id: customUser.id })
        .eq("id", cv_id);

      if (updateCvError) {
        console.error("CV Update error:", updateCvError);
      }
    }

    return NextResponse.json({
      status: "Ok",
      user: customUser,
      token, // Supabase access token
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Login gagal" },
      { status: 500 }
    );
  }
}
