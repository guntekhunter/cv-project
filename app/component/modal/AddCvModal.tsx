"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import Button from "../buttons/Button";
import { addNewCv } from "@/app/fetch/add/fetch";
import { useRouter } from "next/navigation";
import { getSubscription, getSubscriptionLimit } from "@/app/fetch/get/fetch";

export default function AddCv(props: any) {
  const [cvId, setCvId] = useState<number | undefined>();
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingCv, setLoadingCv] = useState(false);
  const [loadingUpdate, setLoadingUpdate] = useState(false);
  const [selectedCv, setSelectedCv] = useState({
    user_id: null,
    PersonalData: [{}],
    Education: [{}],
    Organisation: [{}],
    Other: [{}],
    WorkExperience: [{}],
    SocialMedia: [{}],
  });

  const route = useRouter();

  const addCv = async (e: any) => {
    const selected = props.cv.find((cvItem: any) => cvItem.id === e);
    if (!selected || !selected.PersonalData) return;

    const social = selected.PersonalData?.SocialMedia ?? [];
    const cleanedSocialMedia = social.map(
      ({ personal_data_id, ...rest }: any) => rest
    );

    const { SocialMedia, cv_id, id, ...personal } = selected.PersonalData ?? {};

    const cvPayload = {
      user_id: selected.user_id,
      PersonalData: personal,
      Education: selected.Education,
      Organisation: selected.Organisation,
      Other: selected.Other,
      WorkExperience: selected.WorkExperience,
      SocialMedia: cleanedSocialMedia,
    };

    setSelectedCv(cvPayload);

    try {
      localStorage.setItem("step", "1");
      localStorage.removeItem("is_new");

      const res = await addNewCv(cvPayload); // ✅ use cvPayload, not stale state
      const id = String(res?.data.cv_id);
      const personalId = String(res?.data.personal_id);

      localStorage.setItem("cv_new_id", id);
      localStorage.setItem("personal_id", personalId);
      localStorage.setItem("cv_id", id);
      // route.push("/pilih-template");
    } catch (error) {
      console.log(error);
    }

    setCvId(e);
  };

  const goToTemplate = async () => {
    // find the subscription data, and check if the plan is not over the limit
    const res = await getSubscriptionLimit({ user_id: props.userId });

    // Plan 3 = unlimited, never block
    const isUnlimited = Number(res?.data?.subscription?.plan_id) === 3 || res?.data?.needUpgrade === false && Number(res?.data?.plan?.id) === 3;
    if (!isUnlimited && res?.data?.limits?.cv_limit?.needUpgrade) {
      props.setOpenModalSubsription(true);
    } else {
      localStorage.setItem("clicked", "ai");
      setLoading(true);
      localStorage.setItem("is_new", "false");
      localStorage.setItem("step", "1");
      route.push("/pilih-template");
    }
  };

  const updateCv = async () => {
    // find out the plan is reach the plan or not
    const res = await getSubscriptionLimit({ user_id: props.userId });

    // Plan 3 = unlimited, never block
    const isUnlimited = Number(res?.data?.subscription?.plan_id) === 3 || res?.data?.needUpgrade === false && Number(res?.data?.plan?.id) === 3;
    if (!isUnlimited && res?.data?.limits?.cv_limit?.needUpgrade) {
      props.setOpenModalSubsription(true);
    } else {
      localStorage.setItem("clicked", "baru");
      setLoadingUpdate(true);
      localStorage.setItem("is_new", "false");
      localStorage.setItem("step", "1");
      route.push("/pilih-template");
    }
  };

  return (
    <div className="fixed top-[-5rem] left-0 w-full h-[calc(100vh+5rem)] z-[100] bg-black bg-opacity-20 flex items-center justify-center">
      <div className="bg-white py-[2rem] px-[2rem] rounded-md relative w-[70%] mt-[5rem]">
        <button
          onClick={props.onClose}
          className="absolute text-sm text-gray-600 hover:text-black top-1 right-1"
        >
          <Image
            src="/red-close.png"
            alt=""
            width={500}
            height={500}
            className="w-[2rem]"
          />
        </button>
        <div className="flex space-x-[1rem]">
          <Button
            loading={loadingCv}
            className="mt-[1.5rem] bg-secondary px-[1rem]"
            onClick={updateCv}
          >
            Buat Manual
          </Button>
          <Button
            loading={loading}
            className="mt-[1.5rem] bg-secondary px-[1rem]"
            onClick={goToTemplate}
          >
            Upload CV
          </Button>
        </div>
      </div>
    </div>
  );
}
