import BulletList from "@/app/function/BulletPointFormatter";
import { DateFormater } from "@/app/function/DateFormater";
import Image from "next/image";
import {
  EnvelopeIcon,
  PhoneIcon,
  MapPinIcon,
  GlobeAltIcon,
} from "@heroicons/react/24/solid";

export default function Four(props: any) {
  return (
    <div className="min-h-screen bg-white text-gray-800 font-sans flex flex-col md:flex-row shadow-lg">
      {/* LEFT COLUMN - MAIN CONTENT (60%) */}
      <div className="w-full md:w-[60%] p-8 md:p-12 md:pr-8 flex flex-col gap-8 order-2 md:order-1">

        {/* HEADER BLOCK */}
        <div className="">
          <h1
            className={`font-bold uppercase tracking-tight text-gray-900 leading-none ${props.step !== 7
              ? "md:text-[.9rem] text-[1rem]"
              : "md:text-[1.9rem] text-[1rem]"
              }`}
          >
            {props.biodata?.name}
          </h1>
          {(props.biodata?.job_title || props.biodata?.position) && (
            <p
              className={`tracking-[0.3em] uppercase mt-4 font-bold text-gray-600 ${props.step !== 7 ? "text-[.3rem]" : "md:text-[.5rem] text-[.25rem]"
                }`}
            >
              {props.biodata?.job_title || props.biodata?.position}
            </p>
          )}
        </div>

        {/* SUMMARY */}
        {props.biodata?.professional_summary && (
          <div className="border-l-4 border-gray-900 pl-4 py-1">
            <h2
              className={`font-bold uppercase tracking-widest mb-2 text-gray-900 ${props.step !== 7
                ? "md:text-[.4rem] text-[.5rem]"
                : "md:text-[.8rem] text-[.5rem]"
                }`}
            >
              {props.languange === "indonesia" ? "Deskripsi Diri" : "Summary"}
            </h2>
            <p
              className={`leading-relaxed text-gray-600 text-justify ${props.step !== 7
                ? "md:text-[.3rem] text-[.2rem]"
                : "md:text-[.6rem] text-[.3rem]"
                }`}
            >
              {props.biodata.professional_summary}
            </p>
          </div>
        )}

        {/* WORK EXPERIENCE */}
        {Array.isArray(props.jobs) && props.jobs.length > 0 && (
          <div>
            <h2
              className={`font-bold uppercase tracking-widest mb-6 border-b-[2px] border-gray-300 pb-2 inline-block ${props.step !== 7
                ? "md:text-[.4rem] text-[.5rem]"
                : "md:text-[.8rem] text-[.5rem]"
                }`}
            >
              {props.languange === "indonesia"
                ? "Pengalaman Kerja"
                : "Work Experience"}
            </h2>

            <div className="flex flex-col gap-6">
              {props.jobs.map((job: any, index: number) => (
                <div key={index}>
                  <h3
                    className={`font-bold uppercase tracking-wide text-gray-800 ${props.step !== 7
                      ? "md:text-[.4rem] text-[.4rem]"
                      : "md:text-[.8rem] text-[.4rem]"
                      }`}
                  >
                    {job.company_name}
                  </h3>
                  <div
                    className={`font-semibold text-gray-500 uppercase tracking-wider mb-2 ${props.step !== 7
                      ? "md:text-[.3rem] text-[.25rem]"
                      : "md:text-[.5rem] text-[.25rem]"
                      }`}
                  >
                    {job.job_type} |{" "}
                    {DateFormater(job.start_date, props.languange)} –{" "}
                    {DateFormater(job.end_date, props.languange)}
                  </div>

                  {job.company_description && (
                    <p
                      className={`italic text-gray-500 mb-2 ${props.step !== 7
                        ? "md:text-[.3rem] text-[.25rem]"
                        : "md:text-[.5rem] text-[.25rem]"
                        }`}
                    >
                      {job.company_description}
                    </p>
                  )}

                  <div
                    className={`text-gray-600 leading-relaxed ${props.step !== 7
                      ? "md:text-[.3rem] text-[.2rem]"
                      : "md:text-[.6rem] text-[.3rem]"
                      }`}
                  >
                    <BulletList text={job.responsibility} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ORGANISATIONS */}
        {Array.isArray(props.organisations) && props.organisations.length > 0 && (
          <div>
            <h2
              className={`font-bold uppercase tracking-widest mb-6 border-b-[2px] border-gray-300 pb-2 inline-block ${props.step !== 7
                ? "md:text-[.4rem] text-[.5rem]"
                : "md:text-[.8rem] text-[.5rem]"
                }`}
            >
              {props.languange === "indonesia"
                ? "Pengalaman Organisasi"
                : "Organizational Experience"}
            </h2>

            <div className="flex flex-col gap-6">
              {props.organisations.map((org: any, index: number) => (
                <div key={index}>
                  <h3
                    className={`font-bold uppercase tracking-wide text-gray-800 ${props.step !== 7
                      ? "md:text-[.4rem] text-[.4rem]"
                      : "md:text-[.8rem] text-[.4rem]"
                      }`}
                  >
                    {org.organisation_name}
                  </h3>
                  <div
                    className={`font-semibold text-gray-500 uppercase tracking-wider mb-2 ${props.step !== 7
                      ? "md:text-[.3rem] text-[.25rem]"
                      : "md:text-[.5rem] text-[.25rem]"
                      }`}
                  >
                    {org.division} |{" "}
                    {DateFormater(org.start_date, props.languange)} –{" "}
                    {DateFormater(org.end_date, props.languange)}
                  </div>
                  <div
                    className={`text-gray-600 leading-relaxed ${props.step !== 7
                      ? "md:text-[.3rem] text-[.2rem]"
                      : "md:text-[.6rem] text-[.3rem]"
                      }`}
                  >
                    <BulletList text={org.responsibility} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* RIGHT COLUMN - SIDEBAR (40%) */}
      <div className="w-full md:w-[40%] bg-gray-50 p-8 md:p-12 md:pl-8 flex flex-col gap-8 order-1 md:order-2">

        {/* CONTACT INFO */}
        <div
          className={`flex flex-col gap-1 font-medium text-gray-600 mt-2 ${props.step !== 7
            ? "md:text-[.3rem] text-[.25rem]"
            : "md:text-[.5rem] text-[.25rem]"
            }`}
        >
          {props.biodata?.no_hp && (
            <div className="flex items-center gap-3 justify-start">
              <span className="font-bold text-gray-900">M</span>
              <span>{props.biodata.no_hp}</span>
            </div>
          )}
          {props.biodata?.myemail && (
            <div className="flex items-center gap-3 justify-start">
              <span className="font-bold text-gray-900">@</span>
              <span>{props.biodata.myemail}</span>
            </div>
          )}
          {props.socialMedia?.map((item: any, index: number) => (
            <div
              key={index}
              className="flex items-center gap-3 justify-start"
            >
              <span className="font-bold text-gray-900">W</span>
              <span className="break-all">{item.link_or_number}</span>
            </div>
          ))}
          {props.biodata?.address && (
            <div className="flex items-center gap-3 justify-start">
              <MapPinIcon className="w-4 h-4 text-gray-900" />
              <span>{props.biodata.address}</span>
            </div>
          )}
        </div>

        {/* PHOTO */}
        {props.image && (
          <div className="flex justify-end mb-4">
            <div className="relative w-40 h-40 md:w-48 md:h-48 overflow-hidden rounded-full grayscale filter contrast-125 border-4 border-white shadow-sm">
              <Image
                src={props.image}
                alt="profile"
                fill
                className="object-cover"
              />
            </div>
          </div>
        )}

        {/* EDUCATION */}
        {Array.isArray(props.educations) && props.educations.length > 0 && (
          <div>
            <div className="flex items-center gap-3 mb-6 justify-end">
              <h2
                className={`font-bold uppercase tracking-widest whitespace-nowrap text-gray-900 ${props.step !== 7
                  ? "md:text-[.4rem] text-[.5rem]"
                  : "md:text-[.8rem] text-[.5rem]"
                  }`}
              >
                {props.languange === "indonesia" ? "Pendidikan" : "Education"}
              </h2>
              <div className="h-[2px] bg-gray-300 w-full flex-1"></div>
            </div>

            <div className="flex flex-col gap-6 ">
              {props.educations.map((edu: any, index: number) => (
                <div key={index}>
                  <h3
                    className={`font-bold text-gray-800 ${props.step !== 7
                      ? "md:text-[.4rem] text-[.4rem]"
                      : "md:text-[.8rem] text-[.4rem]"
                      }`}
                  >
                    {edu.school_name}
                  </h3>
                  <p
                    className={`uppercase tracking-wider text-gray-500 mb-1 ${props.step !== 7
                      ? "md:text-[.3rem] text-[.25rem]"
                      : "md:text-[.5rem] text-[.25rem]"
                      }`}
                  >
                    {edu.major}
                  </p>
                  <p
                    className={`text-gray-400 ${props.step !== 7
                      ? "md:text-[.3rem] text-[.25rem]"
                      : "md:text-[.5rem] text-[.25rem]"
                      }`}
                  >
                    {DateFormater(edu.start_date, props.languange)} -{" "}
                    {DateFormater(edu.end_date, props.languange)}
                  </p>
                  {edu.ipk && (
                    <p
                      className={`text-gray-500 mt-1 ${props.step !== 7
                        ? "md:text-[.3rem] text-[.25rem]"
                        : "md:text-[.5rem] text-[.25rem]"
                        }`}
                    >
                      GPA: {edu.ipk}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SKILLS */}
        {Array.isArray(props.groupedSkills) && props.groupedSkills.length > 0 && (
          <div>
            <div className="flex items-center gap-3 mb-6 justify-end mt-4">
              <h2
                className={`font-bold uppercase tracking-widest whitespace-nowrap text-gray-900 ${props.step !== 7
                  ? "md:text-[.4rem] text-[.5rem]"
                  : "md:text-[.8rem] text-[.5rem]"
                  }`}
              >
                {props.languange === "indonesia" ? "Keterampilan" : "Skills"}
              </h2>
              <div className="h-[2px] bg-gray-300 w-full flex-1"></div>
            </div>

            <div className="space-y-4">
              {props.groupedSkills.map((skill: any, index: number) => (
                <div key={index}>
                  <h4
                    className={`font-bold text-gray-800 mb-1 ${props.step !== 7
                      ? "md:text-[.4rem] text-[.5rem]"
                      : "md:text-[.8rem] text-[.5rem]"
                      }`}
                  >
                    {skill.title}
                  </h4>
                  <p
                    className={`text-gray-600 leading-relaxed ${props.step !== 7
                      ? "md:text-[.3rem] text-[.2rem]"
                      : "md:text-[.6rem] text-[.3rem]"
                      }`}
                  >
                    {skill.items}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
