import { DateFormater } from "../DateFormater";
import { createPdfMakeInstance } from "@/lib/createPdfMakeInstance";

export const generatePdfTextBased4 = (data: {
  biodata: any;
  socialMedia: any[];
  groupedSkills: string[];
  jobs: any[];
  educations: any[];
  organisations: any[];
  languange?: any;
  fontFamily?: "OpenSans";
}) => {
  const {
    biodata,
    socialMedia,
    groupedSkills,
    jobs,
    educations,
    languange,
    fontFamily = "OpenSans",
  } = data;

  const pdfMake = createPdfMakeInstance(fontFamily);

  const docDefinition: any = {
    pageSize: "A4",
    pageMargins: [40, 40, 40, 40],
    defaultStyle: {
      fontSize: 10,
      font: "TimesNewRoman",
      lineHeight: 1.3,
    },
    styles: {
      name: { fontSize: 22, bold: true },
      role: { fontSize: 11, letterSpacing: 2, margin: [0, 4, 0, 10] },
      section: { fontSize: 12, bold: true, margin: [0, 14, 0, 6] },
      sidebarTitle: { fontSize: 11, bold: true, margin: [0, 12, 0, 6] },
      muted: { color: "#6B7280", fontSize: 9 },
      small: { fontSize: 9 },
      bold: { bold: true },
    },
    content: [
      {
        columns: [
          // LEFT COLUMN
          {
            width: "65%",
            stack: [
              { text: biodata?.name || "", style: "name" },
              {
                text: biodata?.job_title || "SOFTWARE ENGINEER",
                style: "role",
              },

              // SUMMARY
              biodata?.professional_summary && {
                text: languange === "indonesia" ? "Deskripsi Diri" : "Summary",
                style: "section",
              },
              biodata?.professional_summary && {
                text: biodata.professional_summary,
                style: "small",
              },

              // WORK EXPERIENCE
              jobs?.length && {
                text:
                  languange === "indonesia"
                    ? "Pengalaman Kerja"
                    : "Work Experience",
                style: "section",
              },

              ...(jobs || []).flatMap((job) => [
                {
                  text: job.company_name,
                  style: "bold",
                  margin: [0, 6, 0, 0],
                },
                {
                  text: `${job.job_type} | ${DateFormater(
                    job.start_date,
                    languange
                  )} - ${DateFormater(job.end_date, languange)}`,
                  style: "muted",
                },
                ...(job.responsibility
                  ? job.responsibility
                      .split("•")
                      .filter(Boolean)
                      .map((r: string) => ({
                        text: `• ${r.trim()}`,
                        style: "small",
                        margin: [10, 2, 0, 0],
                      }))
                  : []),
              ]),
            ].filter(Boolean),
          },

          // RIGHT SIDEBAR
          {
            width: "35%",
            stack: [
              // PHOTO PLACEHOLDER
              biodata?.photo
                ? {
                    canvas: [
                      {
                        image: biodata.photo,
                        type: "rect",
                        x: 0,
                        y: 0,
                        w: 90,
                        h: 110,
                        r: 6,
                        lineColor: "#000000",
                      },
                    ],
                    margin: [0, 0, 0, 12],
                  }
                : { text: "", margin: [0, 0, 0, 10] },

              // CONTACT
              { text: "CONTACT", style: "sidebarTitle" },
              biodata?.myemail && {
                text: biodata.myemail,
                style: "small",
              },
              biodata?.no_hp && {
                text: biodata.no_hp,
                style: "small",
              },
              ...(socialMedia || []).map((s) => ({
                text: s.link_or_number,
                style: "small",
              })),

              // EDUCATION
              educations?.length && {
                text: languange === "indonesia" ? "Pendidikan" : "Education",
                style: "sidebarTitle",
              },

              ...(educations || []).map((edu) => ({
                stack: [
                  { text: edu.school_name, style: "bold" },
                  {
                    text: `${edu.major} (${DateFormater(
                      edu.start_date,
                      languange
                    )} - ${DateFormater(edu.end_date, languange)})`,
                    style: "small",
                  },
                ],
                margin: [0, 0, 0, 6],
              })),

              // SKILLS
              groupedSkills?.length && {
                text: languange === "indonesia" ? "Keterampilan" : "Skills",
                style: "sidebarTitle",
              },

              ...(groupedSkills || []).map((skill) => ({
                text: `• ${skill}`,
                style: "small",
              })),
            ].filter(Boolean),
          },
        ],
        columnGap: 20,
      },
    ],
  };

  pdfMake.createPdf(docDefinition).download("resume-modern.pdf");
};
