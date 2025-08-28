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
    const { data: listener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === "SIGNED_IN" && session?.user?.email) {
          const { email, user_metadata } = session.user;
          const token = session.access_token;

          await addUserEmail({ email });

          // cek user di DB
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

          localStorage.setItem("token", token);
          localStorage.setItem("user", JSON.stringify(userId));
          Cookies.set("token", token, { path: "/", expires: 1 });

          router.push("/dashboard");
        }
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  // useEffect(() => {
  //   const { data: listener } = supabase.auth.onAuthStateChange(
  //     async (event, session) => {
  //       if (event === "SIGNED_IN" && session?.user?.email) {
  //         const { email, user_metadata } = session.user;
  //         const token = session.access_token;

  //         await addUserEmail({ email });

  //         // cek user di DB
  //         const { data: existingUser } = await supabase
  //           .from("user")
  //           .select("id")
  //           .eq("email", email)
  //           .maybeSingle();

  //         let userId = existingUser?.id;

  //         if (!existingUser) {
  //           const { data: newUser } = await supabase
  //             .from("user")
  //             .insert([{ email, auth_id: session.user.id }])
  //             .select("id")
  //             .single();

  //           userId = newUser?.id;
  //         }

  //         localStorage.setItem("token", token);
  //         localStorage.setItem("user", JSON.stringify(userId));
  //         Cookies.set("token", token, { path: "/", expires: 1 });

  //         router.push("/dashboard");
  //       }
  //     }
  //   );

  //   return () => {
  //     listener.subscription.unsubscribe();
  //   };
  // }, []);

  return <Loading />;
}
