"use client";
import CardInput from "../card/CardInput";
import { useEffect, useState } from "react";
import CvProgressBar from "../loading/CvProgressBar";
import dynamic from "next/dynamic";

const FileDisplay = dynamic(() => import("../card/FileDisplay"), {
  ssr: false,
  loading: () => <div className="w-full h-[500px] bg-gray-50 animate-pulse rounded-lg" />,
});

export default function ContainerInput() {
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<any>(null);
  const [cvId, setCvId] = useState<number>(0);
  const [personalId, setPersonalId] = useState<number>(0);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedCvId = localStorage.getItem("cv_id");
      if (storedCvId) setCvId(Number(storedCvId));

      const storedPersonalId = localStorage.getItem("personal_id");
      if (storedPersonalId) setPersonalId(Number(storedPersonalId));

      // Handle responsive rendering
      const handleResize = () => setIsDesktop(window.innerWidth >= 768);
      handleResize();
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }
  }, []);

  const handleDraft = (data: any) => {
    setDraft(data);
  };

  const handleStep = (val: number) => {
    setStep(val);
  };

  const handleIdsChange = (newCvId: number, newPersonalId: number) => {
    if (newCvId) setCvId(newCvId);
    if (newPersonalId) setPersonalId(newPersonalId);
  };

  const MemoizedFileDisplay = (
    <FileDisplay step={step} draft={draft} cvId={cvId} personalId={personalId} />
  );

  return (
    <div className="w-full md:flex justify-center md:items-center md:min-h-screen relative md:pt-[6rem] pt-[5rem] md:pb-[3.5rem]">
      <div className="bg-white w-[90%] rounded-[10px] md:p-[3rem] p-[.8rem] border-color-[#F6F6F6] border-[1px] text-[#777777] md:mx-0 mx-[1rem]">
        <CvProgressBar step={step} />
        <div
          className={`grid w-full gap-[2rem] ${step !== 7 ? "md:grid-cols-2" : "grid-cols-1"
            }`}
        >
          <div>
            <CardInput
              cvId={cvId}
              personalId={personalId}
              onIdsChange={handleIdsChange}
              onChangeStep={handleStep}
              onDraftChange={handleDraft}
            />
          </div>
          {/* Main Display Area (Desktop or Step 7 Mobile) */}
          {(isDesktop || step === 7) && (
            <div className="w-full">
              {MemoizedFileDisplay}
            </div>
          )}
        </div>
      </div>
      {/* Persistent Display on Mobile (unless step 7 where it's already shown above) */}
      {(!isDesktop && step !== 7) && (
        <div className="flex w-full">
          {MemoizedFileDisplay}
        </div>
      )}
    </div>
  );
}
