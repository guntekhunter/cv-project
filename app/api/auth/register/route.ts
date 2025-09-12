import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { addUserEmail } from "@/app/fetch/add/fetch";

function isValidEmail(email: string) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export async function POST(req: NextRequest) {
  const { email, password, cv_id } = await req.json();

  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Email kurang tepat" }, { status: 400 });
  }

  try {
    // 1. Check if user already exists
    const { data: existingUser, error: checkError } = await supabase
      .from("user")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (checkError) throw checkError;

    if (existingUser) {
      return NextResponse.json(
        { error: "User ini sudah ada" },
        { status: 409 }
      );
    }

    // 2. Call your helper
    const addEmailRes = await addUserEmail({ email });
    // assuming addUserEmail returns an AxiosResponse
    if (!addEmailRes || addEmailRes.status >= 400) {
      return NextResponse.json(
        { error: "Failed to add email" },
        { status: 500 }
      );
    }

    // 3. Create auth user
    const { data: authUser, error: authError } =
      await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

    if (authError) throw authError;

    const auth_uid = authUser.user?.id;
    if (!auth_uid) {
      return NextResponse.json(
        { error: "Gagal membuat akun auth" },
        { status: 500 }
      );
    }

    // 4. Insert into your custom user table
    try {
      const { data: createdUser, error: dbInsertError } = await supabase
        .from("user")
        .insert([{ email, auth_id: auth_uid }])
        .select()
        .single();

      if (dbInsertError) throw dbInsertError;

      // 5. Update CV
      const { error: updateCvError } = await supabase
        .from("Cv")
        .update({ user_id: createdUser.id })
        .eq("id", cv_id);

      if (updateCvError) throw updateCvError;

      return NextResponse.json({ data: createdUser });
    } catch (err) {
      // cleanup Auth user if DB fails
      if (auth_uid) {
        await supabase.auth.admin.deleteUser(auth_uid);
      }
      throw err;
    }
  } catch (err: any) {
    console.error("Registration error:", err);
    return NextResponse.json(
      { error: err.message || "Server error" },
      { status: 500 }
    );
  }
}
