"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase-client";
import Cookies from "js-cookie";
import Loading from "@/app/component/loading/Loading";
import { addUserEmail } from "@/app/fetch/add/fetch";

export default function AuthCallbackPage() {
  const router = useRouter();

  // track conversions
  useEffect(() => {
    if (typeof window !== "undefined" && window.ttq) {
      window.ttq.track("CompleteRegistration");
    }
    window.dataLayer?.push({ event: "register_using_google_complete" });
  }, []);

  useEffect(() => {
    const { data: subscription } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === "SIGNED_IN" && session?.user?.email) {
          const { email } = session.user;
          const token = session.access_token;

          // store email to your backend if needed
          await addUserEmail({ email });

          // check if user exists
          const { data: existingUser, error: existingErr } = await supabase
            .from("user")
            .select("id, type")
            .eq("email", email)
            .maybeSingle();

          if (existingErr) {
            console.error("Check user error:", existingErr);
            return;
          }

          let userId: number | null = existingUser?.id ?? null;
          let userType: string = existingUser?.type ?? "user";

          // insert if not exists
          if (!userId) {
            const { data: newUser, error: insertError } = await supabase
              .from("user")
              .insert([{ email, auth_id: session.user.id }])
              .select("id, type")
              .single();

            if (insertError) {
              console.error("Insert user error:", insertError);
              return;
            }
            userId = newUser.id;
            userType = newUser.type;
          }

          // // update CV table if needed
          // const getCvId = localStorage.getItem("cv_id");
          // if (getCvId && userId) {
          //   const cvId = parseInt(getCvId, 10);
          //   const { error: updateCvError } = await supabase
          //     .from("Cv")
          //     .update({ user_id: userId })
          //     .eq("id", cvId);

          //   if (updateCvError) {
          //     console.error("CV Update error:", updateCvError);
          //   } else {
          //     console.log(`Cv ${cvId} linked to user ${userId}`);
          //   }
          // } else {
          //   console.warn("No cv_id found in localStorage");
          // }

          // // store token and user id
          localStorage.setItem("token", token);
          localStorage.setItem("user", JSON.stringify(userId));
          Cookies.set("token", token, { path: "/", expires: 1 });
          Cookies.set("userType", userType, { path: "/", expires: 1 });

          // // redirect to pembayaran
          router.push("/pembayaran");
        }
      }
    );

    // clean up subscription on unmount
    return () => {
      subscription.subscription.unsubscribe();
    };
  }, [router]);

  return <Loading />;
}
