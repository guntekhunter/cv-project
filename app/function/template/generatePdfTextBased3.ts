import pdfMake from "pdfmake/build/pdfmake";
import * as pdfFonts from "pdfmake/build/vfs_fonts";
import { vfs as timesVf } from "@/lib/timesVfs";
import { DateFormater } from "../DateFormater";

pdfMake.vfs = timesVf;

pdfMake.fonts = {
  TimesNewRoman: {
    normal: "TimesNewRoman.ttf",
    bold: "TimesNewRoman-Bold.ttf",
    italics: "TimesNewRoman-Italic.ttf",
    bolditalics: "TimesNewRoman-BoldItalic.ttf",
  },
};

export const generatePdfTextBased3 = (data: {
  biodata: any;
  socialMedia: any[];
  groupedSkills: string[];
  jobs: any[];
  educations: any[];
  organisations: any[];
  languange?: any;
}) => {
  const {
    biodata,
    socialMedia,
    groupedSkills,
    jobs,
    educations,
    organisations,
    languange,
  } = data;

  const docDefinition: any = {
    pageSize: "A4",
    content: [],
    defaultStyle: {
      fontSize: 10,
      font: "TimesNewRoman",
      lineHeight: 1.3,
    },
    styles: {
      header: { fontSize: 18, bold: true, margin: [0, 0, 0, 4] },
      subheader: {
        fontSize: 12,
        bold: true,
        margin: [0, 12, 0, 4],
        color: "#1F2937",
      },
      textMuted: { color: "#6B7280", fontSize: 7 },
      italic: { italics: true },
      small: { fontSize: 1 },
      medium: { fontSize: 7 },
      bullet: { margin: [0, 2, 0, 2] },
      sectionSpacing: { margin: [0, 0, 0, 8] },
    },
  };

  // HEADER (no image, text centered)
  docDefinition.content.push({
    stack: [
      {
        text: biodata?.name || "",
        style: "header",
        alignment: "center",
      },
      {
        text: [
          ...(socialMedia?.map((s) => s.link_or_number) || []),
          biodata?.myemail,
          biodata?.no_hp,
        ]
          .filter(Boolean)
          .join(" | "),
        style: "textMuted",
        margin: [0, 4, 0, 4],
        alignment: "center",
      },
      // address
      // {
      //   text: biodata?.address || "",
      //   style: ["italic", "medium"],
      //   alignment: "center",
      //   margin: [0, 0, 0, 8],
      // },
    ],
    width: "*",
  });

  // PROFESSIONAL SUMMARY (with header + line + text)
  if (biodata?.professional_summary) {
    docDefinition.content.push({
      text:
        languange === "indonesia"
          ? "Ringkasan Profesional"
          : "Professional Summary",
      style: "subheader",
      alignment: "left",
    });

    docDefinition.content.push({
      canvas: [
        {
          type: "line",
          x1: 0,
          y1: 0,
          x2: 515, // A4 width approx
          y2: 0,
          lineWidth: 0.7,
          lineColor: "#000000",
        },
      ],
      margin: [0, 0, 0, 10],
    });

    docDefinition.content.push({
      text: biodata.professional_summary,
      style: ["medium"],
      alignment: "left",
      margin: [0, 2, 0, 10],
    });
  }

  // Skills

  if (groupedSkills?.length) {
    docDefinition.content.push({
      text:
        languange === "indonesia"
          ? "Keterampilan & Pencapaian"
          : "Skills & Achievements",
      style: "subheader",
    });

    docDefinition.content.push({
      canvas: [
        {
          type: "line",
          x1: 0,
          y1: 0,
          x2: 515, // width of A4 page (approx) minus margins
          y2: 0,
          lineWidth: 0.7,
          lineColor: "#000000", // optional: Tailwind gray-300
        },
      ],
      margin: [0, 0, 0, 10], // space above and below line
    });

    docDefinition.content.push({
      ul: groupedSkills.map((skill) => {
        const [boldPart, ...restParts] = skill.split(":");
        const rest = restParts.join(":").trim();

        return {
          text: [
            { text: boldPart + (rest ? ": " : ""), bold: true },
            { text: rest },
          ],
          margin: [0, 2, 0, 2],
        };
      }),
      style: "medium",
    });
  }

  // Work Experience
  if (jobs?.length) {
    docDefinition.content.push({
      text: languange === "indonesia" ? "Pengalaman Kerja" : "Work Experience",
      style: "subheader",
    });

    docDefinition.content.push({
      canvas: [
        {
          type: "line",
          x1: 0,
          y1: 0,
          x2: 515, // width of A4 page (approx) minus margins
          y2: 0,
          lineWidth: 0.7,
          lineColor: "#000000", // optional: Tailwind gray-300
        },
      ],
      margin: [0, 0, 0, 10], // space above and below line
    });

    jobs.forEach((job) => {
      const companyName = job.company_name?.trim() || "";
      const companyAddress = job.company_address?.trim() || "";

      docDefinition.content.push({
        columns: [
          {
            width: "70%",
            text: [
              { text: companyName, bold: true },
              ...(companyAddress
                ? [{ text: " - " + companyAddress, style: "textMuted" }]
                : []),
            ],
          },
          {
            text: `${DateFormater(job.start_date, languange)} - ${DateFormater(job.end_date, languange)}`,
            style: "textMuted",
            alignment: "right",
            margin: [12, 0, 0, 0],
          },
        ],
        columnGap: 20,
        style: "medium",
        margin: [0, 6, 0, 2],
      });

      if (job.job_type) {
        docDefinition.content.push({
          text: job.job_type,
          style: ["italic", "textMuted"],
        });
      }

      if (job.company_description) {
        docDefinition.content.push({
          text: job.company_description,
          style: "medium",
        });
      }

      if (job.responsibility) {
        const items = job.responsibility
          .split("•")
          .map((t: string) => t.trim())
          .filter((t: string) => t);

        if (items.length) {
          items.forEach((i: string) => {
            docDefinition.content.push({
              text: `• ${i}`,
              style: "medium",
              margin: [12, 0, 0, 0],
            });
          });
        }
      }
    });
  }

  // Education
  if (educations?.length) {
    docDefinition.content.push({
      text: languange === "indonesia" ? "Riwayat Pendidikan" : "Education",
      style: "subheader",
    });

    docDefinition.content.push({
      canvas: [
        {
          type: "line",
          x1: 0,
          y1: 0,
          x2: 515, // width of A4 page (approx) minus margins
          y2: 0,
          lineWidth: 0.7,
          lineColor: "#000000", // optional: Tailwind gray-300
        },
      ],
      margin: [0, 0, 0, 10], // space above and below line
    });

    educations.forEach((edu) => {
      const schoolName = edu.school_name?.trim() || "";
      const schoolAddress = edu.school_address?.trim() || "";

      docDefinition.content.push({
        columns: [
          {
            width: "70%",
            text: [
              { text: schoolName, bold: true },
              ...(schoolAddress
                ? [{ text: " - " + schoolAddress, style: "textMuted" }]
                : []),
            ],
          },
          {
            width: "30%",
            text: `${DateFormater(edu.start_date, languange)} - ${DateFormater(edu.end_date, languange)}`,
            style: "textMuted",
            alignment: "right",
          },
        ],
        columnGap: 10,
        style: "medium",
        margin: [0, 6, 0, 2],
      });

      if (edu.education_type === "universitas") {
        docDefinition.content.push({
          text: `${edu.major}, ${
            languange === "indonesia" ? "IPK" : "GPA"
          } ${edu.ipk}`,
          style: ["italic", "medium"],
        });
      }
    });
  }

  // Organisation
  if (organisations?.length) {
    docDefinition.content.push({
      text:
        languange === "indonesia"
          ? "Pengalaman Organisasi"
          : "Organizational Experience",
      style: "subheader",
    });

    docDefinition.content.push({
      canvas: [
        {
          type: "line",
          x1: 0,
          y1: 0,
          x2: 515, // width of A4 page (approx) minus margins
          y2: 0,
          lineWidth: 0.7,
          lineColor: "#000000",
        },
      ],
      margin: [0, 0, 0, 10],
    });

    organisations.forEach((org) => {
      const orgName = org.organisation_name?.trim() || "";
      const orgAddress = org.address?.trim() || "";

      docDefinition.content.push({
        columns: [
          {
            width: "70%",
            text: [
              { text: orgName, bold: true },
              ...(orgAddress
                ? [{ text: " - " + orgAddress, style: "textMuted" }]
                : []),
            ],
            style: "medium",
          },
          {
            width: "30%",
            text: `${DateFormater(org.start_date, languange)} - ${DateFormater(org.end_date, languange)}`,
            style: "textMuted",
            alignment: "right",
          },
        ],
        margin: [0, 6, 0, 2],
      });

      if (org.division) {
        docDefinition.content.push({
          text: org.division,
          style: ["italic", "textMuted"],
        });
      }

      if (org.responsibility) {
        // split like in WorkExperience: by bullet symbol OR newline
        const items = org.responsibility
          .split("•")
          .map((t: string) => t.trim())
          .filter((t: string) => t);

        if (items.length) {
          items.forEach((i: string) => {
            docDefinition.content.push({
              text: `• ${i}`,
              style: "medium",
              margin: [12, 0, 0, 0],
            });
          });
        }
      }
    });
  }

  // Generate PDF
  pdfMake.createPdf(docDefinition).download("resume.pdf");
};
