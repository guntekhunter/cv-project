"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase-client";
import Cookies from "js-cookie";
import Loading from "@/app/component/loading/Loading";
import { addUserEmail } from "@/app/fetch/add/fetch";

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    if (typeof window !== "undefined" && window.ttq) {
      window.ttq.track("CompleteRegistration");
    }
    window.dataLayer?.push({ event: "register_using_google_complete" });
  }, []);

  useEffect(() => {
    const { data: listener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === "SIGNED_IN" && session?.user?.email) {
          const { email } = session.user;
          const token = session.access_token;

          // store email somewhere if needed
          await addUserEmail({ email });

          // check user in DB
          const { data: existingUser } = await supabase
            .from("user")
            .select("id")
            .eq("email", email)
            .maybeSingle();

          let userId = existingUser?.id;

          if (!existingUser) {
            const { data: newUser } = await supabase
              .from("user")
              .insert([{ email, auth_id: session.user.id }])
              .select("id")
              .single();

            userId = newUser?.id;
          }

          // save auth data locally
          localStorage.setItem("token", token);
          localStorage.setItem("user", JSON.stringify(userId));
          Cookies.set("token", token, { path: "/", expires: 1 });

          // get CV id from storage
          const cvId = localStorage.getItem("cv_id");

          if (cvId && userId) {
            // update cv ownership in DB
            const { error: updateCvError } = await supabase
              .from("Cv")
              .update({ user_id: userId })
              .eq("id", cvId);

            if (updateCvError) {
              console.error("CV Update error:", updateCvError);
            }

            // redirect to preview with valid id
            router.push(`/preview/${parseInt(cvId, 10)}`);
          } else {
            // fallback if no cv_id is found
            router.push("/dashboard");
          }
        }
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, [router]);

  return <Loading />;
}
