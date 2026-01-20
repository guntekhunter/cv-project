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

    // 2. Call your helper (optional/non-blocking)
    try {
      const addEmailRes = await addUserEmail({ email });
      if (!addEmailRes || addEmailRes.status >= 400) {
        console.warn("Failed to add email to subscription list", addEmailRes?.data);
      }
    } catch (emailErr) {
      console.error("Email subscription error:", emailErr);
    }

    // 3. Create or link auth user
    let auth_uid: string | undefined;
    const { data: authUser, error: authError } =
      await supabase.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

    if (authError) {
      if (authError.message.includes("already be registered")) {
        // User exists in Supabase Auth but not in our 'user' table (based on check in Step 1)
        // We need to get their ID to link them
        const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();
        if (listError) throw listError;

        const existingAuthUser = users.find((u) => u.email === email);
        if (existingAuthUser) {
          auth_uid = existingAuthUser.id;
          // Update password so they can login manually even if they signed up via OAuth before
          await supabase.auth.admin.updateUserById(auth_uid, {
            password: password,
            email_confirm: true,
          });
        } else {
          throw authError;
        }
      } else {
        throw authError;
      }
    } else {
      auth_uid = authUser.user?.id;
    }

    if (!auth_uid) {
      return NextResponse.json(
        { error: "Gagal memproses akun auth" },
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

      // 5. Initialize default subscription (Plan 1 - Free)
      const expiredDate = new Date();
      expiredDate.setDate(expiredDate.getDate() + 30);
      await supabase.from("SubscriptionData").insert([
        {
          user_id: createdUser.id,
          plan_id: 1,
          expired_date: expiredDate.toISOString(),
        },
      ]);

      // 6. Update CV if cv_id is valid
      if (cv_id && cv_id !== "null") {
        const { error: updateCvError } = await supabase
          .from("Cv")
          .update({ user_id: createdUser.id })
          .eq("id", cv_id);

        if (updateCvError) {
          console.error("CV Update error:", updateCvError);
          // We don't necessarily want to fail registration if CV link fails, 
          // but we'll throw for now as per original logic.
          throw updateCvError;
        }
      }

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
