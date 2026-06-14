"use client";
import React, { useEffect, useRef, useState } from "react";
import { mutate as globalMutate } from "swr";
import Biodata from "./Biodata";
import MainButton from "../buttons/MainButton";
import {
  addEducation,
  addJob,
  addOrganisation,
  addOther,
  addPersonalData,
  addSocialMedia,
} from "@/app/fetch/add/fetch";
import { editPersonalData } from "@/app/fetch/edit/fetch";
import Organisation from "./Organisation";
import Job from "./Job";
import Education from "./Education";
import SocialMedia from "./SocialMedia";
import Other from "./Other";
import UploadSuccess from "../modal/UploadSuccess";
import UploadRequired from "../modal/UploadRequired";
import { getBiodata, getCv } from "@/app/fetch/get/fetch"; // Keep for initial step 1 check
import Loading from "../loading/Loading";
import { useCvData } from "@/hook/useCvData";

type BiodataType = {
  address: string;
  professional_summary: string;
  photo: string;
  name: string;
  cv_id: number;
  myemail: string;
  no_hp: number;
  id?: number;
  position?: string;
};

type Organisation = {
  organisation_name: string;
  address: string;
  division: string;
  type: string;
  responsibility: string;
  start_date: Date;
  end_date: Date;
  cv_id: number;
};

type JobType = {
  company_name: string;
  company_address: string;
  responsibility: string;
  company_description: string;
  job_type: string;
  job_name: string;
  start_date: Date;
  end_date: Date;
  cv_id: number;
};

type EducationType = {
  school_name: string;
  major: string;
  ipk: string;
  education_type: string;
  school_address: string;
  start_date: Date;
  end_date: Date;
  cv_id: number;
};

type OtherType = {
  type: string;
  name: string;
  year: string;
  cv_id: number;
  profider: string;
  id?: number;
};

type SocialMediaType = {
  name: string;
  link_or_number: string;
  personal_data_id: number;
};

type CardInputProps = {
  onChangeStep: (val: number) => void;
  onDraftChange?: (val: any) => void;
  cvId: number;
  personalId: number;
  onIdsChange: (cvId: number, personalId: number) => void;
};

export default function CardInput({
  onChangeStep,
  onDraftChange,
  cvId: initialCvId,
  personalId: initialPersonalId,
  onIdsChange,
}: CardInputProps) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [loadingPrefious, setLoadingPrefious] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [userId, setUserId] = useState(initialPersonalId);
  const [loggedInUserId, setLoggedInUserId] = useState<number | null>(null);
  const [cvId, setCvId] = useState(initialCvId);
  const [status, setStatus] = useState(false);
  const [required, setRequired] = useState(false);
  const [languange, setLanguange] = useState("id");
  const [type, setType] = useState(1);
  const [added, setAdded] = useState(false);

  const [biodata, setBiodata] = useState<BiodataType>({
    address: "",
    professional_summary: "",
    photo: "",
    name: "",
    cv_id: 0,
    myemail: "",
    no_hp: 0,
    id: 0,
    position: "",
  });
  const [filteredBiodata, setFilteredBiodata] = useState<any>({});

  const [organisation, setOrganisation] = useState<Organisation>({
    organisation_name: "",
    address: "",
    division: "",
    type: "",
    responsibility: "",
    start_date: new Date(),
    end_date: new Date(),
    cv_id: 0,
  });
  const [filteredOrganisation, setFilteredOrganisation] = useState<any>({});

  const [job, setJob] = useState<JobType>({
    company_name: "",
    company_address: "",
    responsibility: "",
    company_description: "",
    job_type: "",
    job_name: "",
    start_date: new Date(),
    end_date: new Date(),
    cv_id: 0,
  });
  const [filteredJob, setFilteredJob] = useState<any>({});

  const [education, setEducation] = useState<EducationType>({
    school_name: "",
    major: "",
    ipk: "",
    education_type: "",
    school_address: "",
    start_date: new Date(),
    end_date: new Date(),
    cv_id: 0,
  });
  const [filteredEducation, setFilteredEducation] = useState<any>({});

  const [socialMedia, setSocialMedia] = useState<SocialMediaType>({
    name: "",
    link_or_number: "",
    personal_data_id: 0,
  });

  const [other, setOther] = useState<OtherType>({
    type: "",
    name: "",
    year: "",
    cv_id: 0,
    profider: "",
  });

  const refMyWork = useRef<HTMLDivElement>(null);
  const { cvData, mutate } = useCvData(cvId, userId);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedStep = localStorage.getItem("step");
      if (storedStep) setStep(Number(storedStep));

      // Read the actual logged-in user id (not personal_id)
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          const userObj = JSON.parse(storedUser);
          const id = typeof userObj === "object" ? userObj.id : userObj;
          setLoggedInUserId(Number(id) || null);
        } catch (e) {
          console.error("Invalid user in localStorage:", e);
        }
      }

      setIsReady(true);
    }
  }, []);

  useEffect(() => {
    setUserId(initialPersonalId);
  }, [initialPersonalId]);

  useEffect(() => {
    setCvId(initialCvId);
  }, [initialCvId]);

  useEffect(() => {
    if (cvData?.biodata) {
      setBiodata((prev) => ({
        ...prev,
        ...cvData.biodata,
        id: cvData.biodata.id,
        cv_id: cvData.biodata.cv_id,
        position: cvData.biodata.position || "",
      }));
    }
  }, [cvData]);

  // --- Handlers ---

  const handleBiodataChange = (updatedBiodata: BiodataType) => {
    setBiodata(updatedBiodata);
    if (onDraftChange) onDraftChange({ biodata: updatedBiodata });
  };
  const handleOrganisationChange = (updatedOrganisation: Organisation) => {
    setOrganisation(updatedOrganisation);
    if (onDraftChange) onDraftChange({ organisation: updatedOrganisation });
  };
  const handleJobChange = (updatedJob: JobType) => {
    setJob(updatedJob);
    if (onDraftChange) onDraftChange({ job: updatedJob });
  };
  const handleEducationChange = (updatedEducation: EducationType) => {
    setEducation(updatedEducation);
    if (onDraftChange) onDraftChange({ education: updatedEducation });
  };
  const handleSocialMedia = (updatedSocialMedia: SocialMediaType) => {
    setSocialMedia(updatedSocialMedia);
    if (onDraftChange) onDraftChange({ socialMedia: updatedSocialMedia });
  };
  const handleOther = (updatedOther: OtherType) => {
    setOther(updatedOther);
    if (onDraftChange) onDraftChange({ other: updatedOther });
  };

  useEffect(() => {
    onChangeStep(step);
    if (typeof window !== "undefined") {
      localStorage.setItem("step", step.toString());
    }
  }, [step]);

  const handleButton = async () => {
    // setLoading(true); // Don't block globally
    try {
      if (step === 1) {
        const missingFields = Object.entries(biodata)
          .filter(([key, value]) => {
            if (key === "portfolio" || key === "link") return false;
            // Make photo optional if type === 2
            if (key === "photo" && type === 2) return false;
            // allow id to be undefined or 0
            if (key === "id") return false;
            // position is optional
            if (key === "position") return false;
            return value === "";
          })
          .map(([key]) => key);

        if (missingFields.length > 0) {
          setFilteredBiodata(
            Object.fromEntries(missingFields.map((key) => [key, ""]))
          );
          setRequired(true);
          return;
        }

        try {
          if (biodata.id && biodata.id !== 0) {
            // Optimistic update for existing biodata
            editPersonalData({
              ...biodata,
              no_hp: Number(biodata.no_hp),
              cv_id: cvId, // needed so the API knows which Cv row to update for professional_summary/position
            }).then(() => {
              globalMutate([cvId, userId]);
            });
            setStep((prev) => prev + 1);
            setStatus(true);
          } else {
            // Blocking for NEW biodata only (need ID)
            setLoading(true);
            const res = await addPersonalData({
              ...biodata,
              cv_id: cvId,
              no_hp: Number(biodata.no_hp),
              user_id: loggedInUserId, // pass user_id so API can upsert the shared PersonalData row
            });
            setLoading(false);

            if (res?.data?.data?.id) {
              const newUserId = res.data.data.id;
              setUserId(newUserId);
              localStorage.setItem("personal_id", newUserId.toString());
              onIdsChange(cvId, newUserId);

              // Mutate SWR to update preview
              globalMutate([cvId, newUserId]);

              setStep((prev) => prev + 1);
              setStatus(true);
            }
          }
        } catch (error) {
          console.error(error);
          setLoading(false);
        }
      } else if (step === 2) {
        // Social Media
        const hasInputs =
          socialMedia.name !== "" || socialMedia.link_or_number !== "";

        if (hasInputs) {
          addSocialMedia(socialMedia, userId).then((res) => {
            if (res?.data?.socialMedia || res?.data?.data) {
              globalMutate([cvId, userId]);
              setStatus(true);
            }
          });
          setSocialMedia((prev) => ({ ...prev, name: "", link_or_number: "" })); // reset immediately
          // Note: Current logic didn't move step? 
          // "Next" implies moving next if it was a "Save and Continue" action.
          // IF user entered data, we assuming they want to save it. 
          // The previous code did NOT setStep if hasInputs. It just saved.
          // This creates a UI where users are "stuck" adding items.
          // I will CHANGE this to Save AND Move Next if it's the "Next" button.
          // NOTE: User might want to add multiple. 
          // But usually "Next" -> "Next Step". "Add" -> "Add Item".
          // The UI has "Selanjutnya" (Next) button.
          // If the user wants to add ANOTHER, they should have an "Add" button inside the component.
          // Assuming "Selanjutnya" means "I'm done with this section".
          // So I will move step.
          setStep((prev) => prev + 1);
        } else {
          // Check if we have existing items (from SWR data)
          const existingItems = cvData?.socialMedias || [];
          if (existingItems.length >= 1) {
            setStep((prev) => prev + 1);
            setStatus(true);
            setRequired(false);
          } else {
            // If empty and no existing items, required?
            // Actually maybe Social Media should be optional? 
            // Logic says: if existing >=1, proceed. Else required.
            setRequired(true);
          }
        }
      } else if (step === 3) {
        // Skills / Other
        setStep((prev) => prev + 1);
        setStatus(true);
      } else if (step === 4) {
        // Job
        const hasInputs = job.company_name !== "";
        if (hasInputs) {
          addJob({ ...job, cv_id: cvId }).then(() => {
            globalMutate([cvId, userId]);
            setStatus(true);
          });
          setJob((prev) => ({
            ...prev,
            company_name: "",
            company_address: "",
            responsibility: "",
            company_description: "",
          }));
          setStep((prev) => prev + 1); // Move next
        } else {
          const existingItems = cvData?.jobs || [];
          if (
            existingItems.length > 0 ||
            Object.keys(job).filter((k) => job[k as keyof JobType] === "")
              .length >= 5
          ) {
            setStep((prev) => prev + 1);
            setStatus(true);
            setRequired(false);
          } else {
            setRequired(true);
          }
        }
      } else if (step === 5) {
        // Education
        const hasInputs = education.school_name !== "";
        if (hasInputs) {
          addEducation(education).then(() => {
            globalMutate([cvId, userId]);
            setStatus(true);
          });
          setEducation((prev) => ({ ...prev, school_name: "", major: "" }));
          setStep((prev) => prev + 1);
        } else {
          const existingItems = cvData?.educations || [];
          if (existingItems.length > 0) {
            setStep((prev) => prev + 1);
            setStatus(true);
            setRequired(false);
          } else {
            setRequired(true);
          }
        }
      } else if (step === 6) {
        // Organisation
        const hasInputs = organisation.organisation_name !== "";
        if (hasInputs) {
          addOrganisation(organisation).then(() => {
            globalMutate([cvId, userId]);
            setStatus(true);
          });
          setOrganisation((prev) => ({
            ...prev,
            organisation_name: "",
            responsibility: "",
          }));
          // Organisation wasn't moving next in original code?
          // Original: "setStep((prev) => prev + 1); // Allow skip/proceed" was in the ELSE block.
          // In IF block, it just saved.
          // I will force move next.
          setStep((prev) => prev + 1);
        } else {
          setStep((prev) => prev + 1);
          setStatus(true);
          setRequired(false);
        }
      }

      window.scrollTo({ top: 0, behavior: "smooth" });
      refMyWork.current?.scrollIntoView({ behavior: "smooth" });
    } catch (error) {
      console.log("Error sending data:", error);
      setLoading(false);
    } finally {
      // setLoading(false); // Handled locally
    }
  };

  console.log(handleOrganisationChange, "ihhiy");

  useEffect(() => {
    const timeout = setTimeout(() => {
      setStatus(false);
      setRequired(false);
    }, 3000);
    return () => clearTimeout(timeout);
  }, [status, required]);

  const before = () => {
    if (step !== 1) setStep(step - 1);
  };

  if (!isReady) return <Loading />;

  return (
    <div
      className={`text black ${step !== 7 ? "block space-y-[1rem]" : "hidden"}`}
      ref={refMyWork}
    >
      <UploadSuccess type={step} success={status} />
      <UploadRequired type={step} show={required} />

      {step === 1 && (
        <Biodata
          theData={biodata}
          onBiodataChange={handleBiodataChange}
          filtered={filteredBiodata}
          languange={languange}
          type={type}
        />
      )}
      {step === 6 && (
        <Organisation
          cvId={cvId}
          personalId={userId}
          adding={added}
          onAddedChange={setAdded}
          theData={organisation}
          onOrganisationChange={handleOrganisationChange}
          filtered={filteredOrganisation}
          languange={languange}
        />
      )}
      {step === 4 && (
        <Job
          cvId={cvId}
          personalId={userId}
          adding={added}
          onAddedChange={setAdded}
          theData={job}
          onJobChange={handleJobChange}
          filtered={filteredJob}
          languange={languange}
        />
      )}
      {step === 5 && (
        <Education
          cvId={cvId}
          personalId={userId}
          adding={added}
          onAddedChange={setAdded}
          theData={education}
          onEducationChange={handleEducationChange}
          filtered={filteredEducation}
        />
      )}
      {step === 2 && (
        <SocialMedia
          cvId={cvId}
          personalId={userId}
          theData={socialMedia}
          onSocialMediaChange={handleSocialMedia}
          adding={added}
          onAddedChange={setAdded}
        />
      )}
      {step === 3 && (
        <Other
          theData={other}
          onOtherChange={handleOther}
          onAddedChange={setAdded}
        />
      )}

      <div className="grid md:grid-cols-2 grid-cols-1 md:gap-[2rem] gap-[1rem]">
        <MainButton
          onClick={before}
          loading={loadingPrefious}
          disabled={step === 1}
          className={`${step === 1 && "opacity-50 cursor-not-allowed"} bg-secondary`}
        >
          Sebelumnya
        </MainButton>
        <MainButton
          onClick={handleButton}
          loading={loading}
          className="bg-secondary"
        >
          Selanjutnya
        </MainButton>
      </div>
    </div>
  );
}
