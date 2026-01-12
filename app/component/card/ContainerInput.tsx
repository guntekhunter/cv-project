"use client";
import FileDisplay from "../card/FileDisplay";
import CardInput from "../card/CardInput";
import { useEffect, useState } from "react";
import CvProgressBar from "../loading/CvProgressBar";

export default function ContainerInput() {
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<any>(null);
  const [cvId, setCvId] = useState<number>(0);
  const [personalId, setPersonalId] = useState<number>(0);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedCvId = localStorage.getItem("cv_id");
      if (storedCvId) setCvId(Number(storedCvId));

      const storedPersonalId = localStorage.getItem("personal_id");
      if (storedPersonalId) setPersonalId(Number(storedPersonalId));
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
          <div>
            <div className="md:flex hidden">
              <FileDisplay step={step} draft={draft} cvId={cvId} personalId={personalId} />
            </div>
          </div>
        </div>
      </div>
      <div className="md:hidden flex">
        <FileDisplay step={step} draft={draft} cvId={cvId} personalId={personalId} />
      </div>
    </div>
  );
}
