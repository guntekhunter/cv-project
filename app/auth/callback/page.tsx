"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase-client";
import Cookies from "js-cookie";
import Loading from "@/app/component/loading/Loading";
import { addUserEmail } from "@/app/fetch/add/fetch";
import { editSubscription } from "@/app/fetch/edit/fetch";
import { getSubscription } from "@/app/fetch/get/fetch";

export default function AuthCallbackPage() {
  const router = useRouter();

  useEffect(() => {
    const handleOAuthCallback = async () => {
      const { data, error } = await supabase.auth.getSession();
      const session = data?.session;

      if (error || !session) {
        console.error("Failed to get session", error);
        router.push("/login");
        return;
      }

      const user = session.user;
      const token = session.access_token;
      const { email, user_metadata } = user;
      const name = user_metadata.full_name || user_metadata.name || "";

      if (email) {
        await addUserEmail({ email });
      }

      // ✅ Ensure user exists in "user" table
      const { data: existingUser } = await supabase
        .from("user")
        .select("id")
        .eq("email", email)
        .maybeSingle();

      let userId: number | null = null;

      if (!existingUser) {
        const { data: newUser, error: insertErr } = await supabase
          .from("user")
          .insert([{ email, auth_id: user.id }])
          .select("id")
          .single();

        if (insertErr) {
          console.error("Insert user error:", insertErr);
          return;
        }

        userId = newUser.id;
      } else {
        userId = existingUser.id;
      }

      // ✅ Update SubscriptionData if subscriptionId exists
      if (userId) {
        try {
          // get subscription info directly from Supabase/API
          const res = await getSubscription({ user_id: userId });

          const subscriptionData = res?.data?.data;
          const subscriptionScor = Number(subscriptionData?.score_limit ?? 0);
          const subscriptionId = subscriptionData?.id;

          if (subscriptionId) {
            const data = {
              id: subscriptionId, // id from Supabase
              score_limit: subscriptionScor + 1, // increment safely
              // add user_id here only if editSubscription expects it:
              // user_id: userId
            };

            await editSubscription(data);
            console.log("Subscription updated");
          } else {
            console.warn("No subscription found for this user.");
          }
        } catch (error) {
          console.error("Failed to update subscription", error);
        }
      } else {
        console.warn("No subscription_id found in localStorage");
      }

      // ✅ Update Cv table if cvId exists
      const getCvId = localStorage.getItem("cv_id"); // store cvId in localStorage earlier
      if (getCvId && userId) {
        const cvId = parseInt(getCvId, 10);

        const { error: updateCvError } = await supabase
          .from("Cv")
          .update({ user_id: userId })
          .eq("id", cvId);

        if (updateCvError) {
          console.error("CV Update error:", updateCvError);
        } else {
          console.log(`Cv ${cvId} linked to user ${userId}`);
        }
      } else {
        console.warn("No cv_id found in localStorage");
      }

      // ✅ Store token and user ID
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(userId));
      Cookies.set("token", token, { path: "/", expires: 1 });

      // ✅ Redirect
      router.push("/pembayaran");
    };

    handleOAuthCallback();
  }, [router]);

  return <Loading />;
}
