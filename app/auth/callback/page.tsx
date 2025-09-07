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

      // Check if user exists
      const { data: existingUser } = await supabase
        .from("user")
        .select("id")
        .eq("email", email)
        .maybeSingle();

      let userId = null;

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

      // Get subscriptionId from localStorage
      let subscriptionId: number | null = null;
      const getId = localStorage.getItem("subscription_id");
      if (getId) {
        subscriptionId = parseInt(getId, 10);
      }

      console.log(subscriptionId, "ini idnya");
      // Update SubscriptionData if subscriptionId exists
      if (subscriptionId) {
        const { data: updatedSub, error: subErr } = await supabase
          .from("SubscriptionData")
          .update({ user_id: userId }) // ✅ use userId from "user" table
          .eq("id", subscriptionId)
          .select("id")
          .maybeSingle();

        if (subErr) {
          console.error("Failed to update SubscriptionData:", subErr);
        } else {
          console.log("SubscriptionData updated:", updatedSub);
        }
      } else {
        console.warn("No subscription_id found in localStorage");
      }

      // Store token and user ID
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(userId));
      Cookies.set("token", token, { path: "/", expires: 1 });

      // Redirect to dashboard
      router.push("/pembayaran");
    };

    handleOAuthCallback();
  }, []);

  return <Loading />;
}
