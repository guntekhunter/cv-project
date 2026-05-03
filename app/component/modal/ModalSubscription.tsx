"use client";
import Image from "next/image";
import Button from "../buttons/Button";
import { useEffect, useState } from "react";
import { getToken } from "@/app/fetch/payment/fetch";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase, supabase as supabaseClient } from "@/lib/supabase-client";
import { editSubscription } from "@/app/fetch/edit/fetch";
import { getUser } from "@/app/fetch/get/fetch";

export default function ModalSubscription() {
  const [userId, setUserId] = useState<number | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [userPhone, setUserPhone] = useState<string | null>(null);
  const [cvId, setCvId] = useState<number | null>(null);
  const [midtransToken, setMidtransToken] = useState("");
  const [isScor, setIsScore] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [updateIsUse, setUpdateIsUse] = useState(false);
  const [loadingPlan, setLoadingPlan] = useState<number | null>(null);

  const route = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const storedCvId = localStorage.getItem("cv_id");
    if (storedCvId) {
      setCvId(parseInt(storedCvId, 10));
    }
  }, []);

  useEffect(() => {
    const storedScore = localStorage.getItem("is_scor");
    if (storedScore) {
      setIsScore(true);
    }
  }, []);

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (storedToken) setToken(storedToken);

    if (storedUser) {
      try {
        const userObj = JSON.parse(storedUser);
        const id = typeof userObj === "object" ? userObj.id : userObj;
        setUserId(Number(id) || null);
        // We'll fetch the full profile in the next useEffect once userId is set
      } catch (e) {
        console.error("Invalid user data in localStorage:", e);
      }
    }
  }, []);

  useEffect(() => {
    const fetchUserInfo = async () => {
      if (!userId) return;
      try {
        const res: any = await getUser(userId);
        const userData = res?.data?.user || res?.user;
        if (userData) {
          setUserEmail(userData.email || null);
          setUserName(userData.name || userData.full_name || null);
          setUserPhone(userData.phone || userData.no_hp || null);
        }
      } catch (error) {
        console.error("Failed to fetch full user info:", error);
      }
    };

    fetchUserInfo();
  }, [userId]);

  const subscribe = async (type: number, price: number) => {
    setLoadingPlan(type);
    try {
      let subscriptionId = Number(localStorage.getItem("subscription_id") || 0);

      // 30 days from now
      const expiredDate = new Date();
      expiredDate.setDate(expiredDate.getDate() + 30);

      if (type === 1) {
        // PLAN 1 → immediate update/activate
        const data: any = {
          user_id: userId,
          plan_id: 1,
          expired_date: expiredDate.toISOString(),
          ...(subscriptionId && { id: subscriptionId }),
        };

        const res = await editSubscription(data);

        const responseData = res?.data?.data;
        const newSubscriptionId = Array.isArray(responseData) ? responseData[0]?.id : responseData?.id;

        if (newSubscriptionId) {
          localStorage.setItem("subscription_id", newSubscriptionId);
        }

        // read flags here instead of waiting for settlement
        const cvId = localStorage.getItem("cv_id");
        const fromCv = localStorage.getItem("is_scor") === "true";
        const fromGenerated = localStorage.getItem("is_generated") === "true";

        const goTo = fromGenerated
          ? "/buat-cv"
          : fromCv
            ? "/skor-cv"
            : cvId
              ? `/preview/${cvId}`
              : "/dashboard";

        // update CV table if needed
        const getCvId = localStorage.getItem("cv_id");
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
        }
        route.replace(goTo); // redirect immediately
      } else {
        // PLAN > 1 → handle payment
        const payload = {
          id: userId,
          subscriptionType: type,
          price,
          cv_id: cvId,
          email: userEmail,
          name: userName,
          phone: userPhone,
        };

        console.log("Frontend Midtrans Payload:", payload);

        if (userId) {
          const data: any = {
            user_id: userId,
            ...(subscriptionId && { id: subscriptionId }),
          };

          const res = await editSubscription(data);
          const responseData = res?.data?.data;
          const newSubscriptionId = Array.isArray(responseData) ? responseData[0]?.id : responseData?.id;

          if (newSubscriptionId) {
            localStorage.setItem("subscription_id", newSubscriptionId);
            subscriptionId = newSubscriptionId;
          }
        }

        console.log("Fetching new Midtrans token...");
        const res = await getToken(payload);
        console.log("getToken response:", res);

        if (!res?.data?.token) {
          throw new Error("No token returned from getToken");
        }
        const snapToken = res.data.token;

        if (!snapToken) {
          console.error("Failed to acquire Midtrans token.");
          setLoadingPlan(null);
          return;
        }

        console.log("Initiating Snap with token:", snapToken);

        if (typeof window !== "undefined" && window.snap) {
          window.snap.pay(snapToken as string, {
            onSuccess: async () => {
              try {
                await fetch("/api/payment/activate", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ 
                    userId, 
                    plan_id: type, 
                    subscriptionId,
                    expired_date: expiredDate.toISOString()
                  }),
                });
              } catch (error) {
                console.error("Activation failed:", error);
              } finally {
                const cvIdFinal = localStorage.getItem("cv_id");
                const fromCvFinal = localStorage.getItem("is_scor");
                const goToFinal = fromCvFinal ? "/skor-cv" : `/preview/${cvIdFinal}`;
                route.replace(goToFinal);
              }
            },
            onPending: (result: any) => {
              console.log("waiting for payment", result);
              setLoadingPlan(null);
            },
            onError: (error: any) => {
              console.error("payment failed", error);
              setLoadingPlan(null);
            },
            onClose: () => {
              console.log("customer closed the popup");
              setLoadingPlan(null);
            },
          });
        } else {
          console.error("Midtrans Snap script not loaded yet");
          alert("Sistem pembayaran sedang bersiap, silahkan coba lagi.");
          setLoadingPlan(null);
        }
      }
    } catch (err) {
      console.error("Subscription process error:", err);
      setLoadingPlan(null);
    }
  };

  useEffect(() => {
    // productions
    const snapScript = "https://app.sandbox.midtrans.com/snap/snap.js";
    const clientKey = process.env.NEXT_PUBLIC_CLIENT?.trim() ?? "";

    let script = document.querySelector(`script[src="${snapScript}"]`) as HTMLScriptElement;

    if (!script) {
      script = document.createElement("script");
      script.src = snapScript;
      script.setAttribute("data-client-key", clientKey);
      script.async = true;
      document.body.appendChild(script);
    }

    return () => {
      // Do not remove the script to prevent cancelling the download during re-renders
    };
  }, []);

  useEffect(() => {
    // baca localStorage hanya sekali ketika mount
    const fromGenerated = localStorage.getItem("is_generated") === "true";
    console.log(fromGenerated, "ini fromnya");
    setIsGenerating(fromGenerated);
  }, []);

  useEffect(() => {
    const orderId = searchParams.get("order_id");
    const status = searchParams.get("transaction_status");

    const cvId = localStorage.getItem("cv_id");
    const fromCv = localStorage.getItem("is_scor") === "true";
    const fromGenerated = localStorage.getItem("is_generated") === "true";

    console.log("ini generated", fromGenerated);

    if (orderId && status === "settlement") {
      if (fromGenerated) {
        route.replace("/buat-cv");
      } else if (fromCv) {
        route.replace("/skor-cv");
      } else if (cvId) {
        route.replace(`/preview/${cvId}`);
      } else {
        route.replace("/dashboard");
      }
    }
  }, [route, searchParams]);

  useEffect(() => {
    const isUpdate = localStorage.getItem("is_new") !== "false";
    if (isUpdate) {
      setUpdateIsUse(isUpdate);
    }
  }, []);

  return (
    <section className="w-full flex justify-center space-y-[5rem] py-[2rem] relative">
      <div className="w-[80%] relative flex space-x-[2rem]">
        <div className="w-full space-y-[2rem] py-[5rem]">
          <h2 className="md:text-[2rem] text-[1rem] leading-[1.2sssss] w-full font-medium text-accent text-center">
            Silahkan Pilih Paket
          </h2>
          <div className="w-full grid md:grid-cols-3 gap-[1rem] items-stretch">
            <div
              className={`
    flex flex-col justify-between h-full space-y-[2rem] px-[2rem] rounded-md bg-white z-[2] shadow-md py-[3rem]
    transition-transform duration-300 ease-in-out hover:scale-[1.03]
    ${!updateIsUse ? "opacity-50 pointer-events-none" : ""}
  `}
              style={{ boxShadow: "1px 1px 15px 1px rgba(0, 0, 0, 0.06)" }}
            >
              <div className="space-y-[2rem]">
                <div className="w-full flex justify-center">
                  <div className="space-y-[1rem]">
                    <p className="w-full text-center text-[.7rem] line-through font-bold">
                      Rp 5.000
                    </p>
                    <h3 className="text-accent w-full text-center font-semibold text-[1.5rem]">
                      Gratis
                    </h3>
                  </div>
                </div>
                <Button loading={loadingPlan === 1} onClick={() => subscribe(1, 0)}>
                  Mulai
                </Button>
                <div className="text-[.8rem] space-y-[1rem] text-gray-500">
                  <div className="flex space-x-[1rem] items-start">
                    <span>
                      <Image
                        src="/check.png"
                        alt=""
                        width={500}
                        height={500}
                        className="w-[1rem]"
                      />
                    </span>
                    <p>1 CV</p>
                  </div>
                  <div className="flex space-x-[1rem] items-start">
                    <span>
                      <Image
                        src="/check.png"
                        alt=""
                        width={500}
                        height={500}
                        className="w-[1rem]"
                      />
                    </span>
                    <p>1x cek skor CV</p>
                  </div>
                </div>
              </div>
            </div>
            {/* OPSI 2: BELI PER CV */}
            <div
              className="space-y-[2rem] px-[2rem] rounded-md bg-secondary z-[2] shadow-md py-[3rem] transition-transform duration-300 ease-in-out hover:scale-[1.03]"
              style={{ boxShadow: "1px 1px 15px 1px rgba(0, 0, 0, 0.06)" }}
            >
              <div className="w-full flex justify-center">
                <div className="space-y-[1rem]">
                  <p className="w-full text-center text-[.7rem] line-through font-bold text-white">
                    Rp 15.000
                  </p>
                  <h3 className="text-white w-full text-center font-semibold text-[1.5rem]">
                    Rp. 9.000/CV
                  </h3>
                </div>
              </div>
              <Button
                loading={loadingPlan === 2}
                className="bg-white"
                onClick={() => subscribe(2, 9000)}
              >
                Beli Sekarang
              </Button>
              <div className="text-[.8rem] space-y-[1rem] text-white">
                <div className="flex space-x-[1rem] items-start">
                  <span className="flex-shrink-0">
                    <Image
                      src="/check-white.png"
                      alt=""
                      width={500}
                      height={500}
                      className="w-[1rem] flex-shrink-0"
                    />
                  </span>
                  <p>Tambah slot untuk 1 CV baru</p>
                </div>
                <div className="flex space-x-[1rem] items-start">
                  <span className="flex-shrink-0">
                    <Image
                      src="/check-white.png"
                      alt=""
                      width={500}
                      height={500}
                      className="w-[1rem] flex-shrink-0"
                    />
                  </span>
                  <p>Akses edit selamanya</p>
                </div>
                <div className="flex space-x-[1rem] items-start">
                  <span className="flex-shrink-0">
                    <Image
                      src="/check-white.png"
                      alt=""
                      width={500}
                      height={500}
                      className="w-[1rem] flex-shrink-0"
                    />
                  </span>
                  <p>3x cek skor CV</p>
                </div>
              </div>
            </div>
            {/* OPSI 3: LIFETIME */}
            <div
              className="flex flex-col justify-between h-full space-y-[2rem] px-[2rem] rounded-md bg-white z-[2] shadow-md py-[3rem] transition-transform duration-300 ease-in-out hover:scale-[1.03]"
              style={{ boxShadow: "1px 1px 15px 1px rgba(0, 0, 0, 0.06)" }}
            >
              <div className="space-y-[2rem]">
                <div className="w-full flex justify-center">
                  <div className="space-y-[1rem]">
                    <p className="w-full text-center text-[.7rem] line-through font-bold">
                      Rp 150.000
                    </p>
                    <h3 className="text-accent w-full text-center font-semibold text-[1.5rem]">
                      Rp. 50.000 / LifeTime
                    </h3>
                  </div>
                </div>
                <Button loading={loadingPlan === 3} onClick={() => subscribe(3, 50000)}>
                  Beli Sekarang
                </Button>
                <div className="text-[.8rem] space-y-[1rem] text-gray-500">
                  <div className="flex space-x-[1rem] items-start">
                    <span className="flex-shrink-0">
                      <Image
                        src="/check.png"
                        alt=""
                        width={500}
                        height={500}
                        className="w-[1rem] flex-shrink-0"
                      />
                    </span>
                    <p>Bikin CV sepuasnya seumur hidup</p>
                  </div>
                  <div className="flex space-x-[1rem] items-start">
                    <span className="flex-shrink-0">
                      <Image
                        src="/check.png"
                        alt=""
                        width={500}
                        height={500}
                        className="w-[1rem] flex-shrink-0"
                      />
                    </span>
                    <p>Unlock semua fitur premium</p>
                  </div>
                  <div className="flex space-x-[1rem] items-start">
                    <span className="flex-shrink-0">
                      <Image
                        src="/check.png"
                        alt=""
                        width={500}
                        height={500}
                        className="w-[1rem] flex-shrink-0"
                      />
                    </span>
                    <p>Unlimited cek skor CV</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
