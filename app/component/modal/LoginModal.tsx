"use client";
import React from "react";
import Button from "../buttons/Button";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { supabase as supabaseClient } from "@/lib/supabase-client";
import { Auth } from "@supabase/auth-ui-react";
import { ThemeSupa } from "@supabase/auth-ui-shared";
import { Session } from "@supabase/supabase-js";
import Cookies from "js-cookie";
import Image from "next/image";
import { register } from "@/app/fetch/auth/fetch";
import Label from "../input/Label";
import InputField from "../input/InputField";

export default function LoginModal({
  step,
  isOpen,
  setOpenModal,
  redirectTo,
}: any) {
  const [data, setData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [cvId, setCvId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(""); // for password mismatch
  const [errorEmail, setErrorEmail] = useState("");
  const [session, setSession] = useState<Session | null>(null);
  const [shouldRedirect, setShouldRedirect] = useState(false);
  const route = useRouter();

  useEffect(() => {
    const {
      data: { subscription },
    } = supabaseClient.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_IN" && session) {
        setShouldRedirect(true); // mark that this was a new login
        await handleUser(session);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleChange = (field: string, value: string) => {
    if (!Object.keys(data).includes(field)) return;
    setData((prev) => ({ ...prev, [field]: value }));
  };

  const handleRegister = async () => {
    // Check if password and confirm password match
    if (data.password !== data.confirmPassword) {
      setError("Password dan konfirmasi password tidak sama.");
      return;
    }

    setError(""); // Clear any previous error

    try {
      setLoading(true);
      const payload = {
        email: data.email,
        password: data.password,
        cv_id: cvId,
      };

      const res = await register(payload);

      if (!res?.data.error) {
        route.push("/login");
      } else {
        setErrorEmail(res?.data.error);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      e.preventDefault(); // optional: prevent form submission if needed
      handleRegister();
    }
  };

  useEffect(() => {
    // Get current session
    supabaseClient.auth.getSession().then(async ({ data: { session } }) => {
      if (session) {
        await handleUser(session);
      }
    });

    // Listen to auth changes
    const {
      data: { subscription },
    } = supabaseClient.auth.onAuthStateChange(async (event, session) => {
      if (event === "SIGNED_IN" && session) {
        await handleUser(session);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Handle user data and redirection
  const handleUser = async (session: Session) => {
    const user = session.user;
    const token = session.access_token;

    if (!user) return;

    const { email, user_metadata } = user;
    const name = user_metadata.full_name || user_metadata.name || "";

    // 1. Check if user already exists
    let userId: number | null = null;

    const { data: existingUser, error } = await supabaseClient
      .from("user")
      .select("id")
      .eq("email", email)
      .maybeSingle();

    if (error) {
      console.log("Error checking user:", error);
      return;
    }

    // 2. If not, insert user into table
    if (!existingUser) {
      const { data: insertedUser, error: insertError } = await supabaseClient
        .from("user")
        .insert([{ email, name, auth_id: user.id }])
        .select("id")
        .single();

      if (insertError) {
        console.log("Insert user error:", insertError);
        return;
      }

      userId = insertedUser.id;
    } else {
      userId = existingUser.id;
    }

    let subscriptionId: number | undefined;
    const idSubscription = localStorage.getItem("subscription_id");
    if (idSubscription) {
      subscriptionId = parseInt(idSubscription);
    }

    // 3. Link CV if exists
    if (cvId && userId) {
      const { error: updateCvError } = await supabaseClient
        .from("Cv")
        .update({ user_id: userId })
        .eq("id", cvId);

      // sign the subscription to signup user
      if (subscriptionId && userId) {
        const { error: errorSubscription } = await supabaseClient
          .from("SubscriptionData")
          .update({ user_id: userId })
          .eq("id", subscriptionId);

        if (errorSubscription) {
          console.error(
            "Failed to update SubscriptionData:",
            errorSubscription
          );
        } else {
          console.log("SubscriptionData updated for ID:", subscriptionId);
        }
      }

      if (updateCvError) {
        console.log("CV Update error:", updateCvError);
      }
    }

    // 4. Save token and user ID
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userId));
    Cookies.set("token", token, { path: "/", expires: 1 }); // Optional cookie set

    // 5. Redirect to dashboard
    if (shouldRedirect) {
      route.push("/pembayaran");
    }
    // route.push(`/preview/${cvId}`);
  };

  const signUp = async () => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: "register_using_google",
      button_name: "user register after create a cv",
      page_path: window.location.pathname,
    });
    await supabaseClient.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
      },
    });
  };

  const login = () => {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({
      event: "login_after_create",
      button_name: "user login after create a cv",
      page_path: window.location.pathname,
    });
    route.push("/register");
    setOpenModal(false);
  };

  // console.log("inimi itunya");

  if (isOpen === false) {
    console.log("aiii");
    return;
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-80">
      <div className="bg-white md:w-[30%] w-[90%] rounded-[10px] p-[3rem] border-color-[#F6F6F6] border-[1px] text-[#777777] space-y-[1rem]">
        <h1 className="font-bold text-[1rem]">Buat Akun</h1>
        {/* //create login google */}
        <div
          onClick={signUp}
          className="bg-white shadow-md w-full h-14 flex items-center space-x-[2rem] cursor-pointer px-4 rounded-md transition-transform duration-200 hover:scale-105"
        >
          <Image
            src="/google.png"
            alt=""
            width={500}
            height={500}
            className="w-[2rem] p-[.3rem]"
          />
          <p className="text-sm">Daftar Dengan Google</p>
        </div>
        <div className="space-y-[1rem] text-[.6rem]">
          <div className="space-y-[.5rem]">
            <Label name="Email" />
            <InputField
              placeHolder="..@gmail.com"
              name="email"
              value={data.email}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
            />
          </div>
          <div className="space-y-[.5rem]">
            <Label name="Password" />
            <InputField
              placeHolder="***asd1"
              name="password"
              type="password"
              value={data.password}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
            />
          </div>
          <div className="space-y-[.5rem]">
            <Label name="Konfirmasi Password" />
            <InputField
              placeHolder="***asd1"
              name="confirmPassword"
              type="password"
              value={data.confirmPassword}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
            />
          </div>
          {error && <p className="text-red-500 mt-[-0.5rem]">{error}</p>}
          {errorEmail && (
            <p className="text-red-500 mt-[-0.5rem]">{errorEmail}</p>
          )}
          <Button
            onClick={handleRegister}
            loading={loading}
            className="w-full bg-secondary"
          >
            Daftar
          </Button>
          <div className="flex space-x-1">
            <p>Sudah Punya akun?</p>
            <span>
              <button
                onClick={() => route.push("/login")}
                className="text-secondary hover:text-accent"
              >
                Masuk
              </button>
            </span>
          </div>
        </div>
      </div>
      {/* <div className="bg-white px-8 py-6 rounded-xl shadow-lg w-[90%] max-w-md transition-all duration-300 ease-in-out">
        <h2 className="text-2xl font-semibold mb-4 text-center">Login</h2>
        <div className="space-y-[1rem]">
          <p className="w-full text-center text-gray-500 text-[.8rem]">
            Untuk Download CV Harus Buat Akun
          </p>
          <Button onClick={login} className="bg-secondary ">
            Buat Akun
          </Button>
        </div>
      </div> */}
    </div>
  );
}
