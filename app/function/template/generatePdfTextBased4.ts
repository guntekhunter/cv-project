import { DateFormater } from "../DateFormater";
import { createPdfMakeInstance } from "@/lib/createPdfMakeInstance";
import { makeCircularBWImage } from "../imagePreprocessing";

export const generatePdfTextBased4 = async (data: {
  biodata: any;
  socialMedia: any[];
  groupedSkills: any[]; // Changed to any[] to handle {title, items} objects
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
    organisations,
    languange,
    fontFamily = "OpenSans",
  } = data;

  const pdfMake = createPdfMakeInstance(fontFamily);

  const docDefinition: any = {
    pageSize: "A4",
    pageMargins: [0, 0, 0, 0], // Zero margins for full bleed background
    defaultStyle: {
      fontSize: 9, // Reduced from 10
      font: "OpenSans",
      lineHeight: 1.3,
      color: "#374151",
    },
    styles: {
      name: {
        fontSize: 24, // Reduced from 28
        bold: true,
        uppercase: true,
        color: "#111827",
        lineHeight: 0.9,
      },
      role: {
        fontSize: 9, // Reduced from 10
        bold: true,
        uppercase: true,
        letterSpacing: 2, // Reduced spacing slightly
        color: "#4B5563",
        margin: [0, 8, 0, 15],
      },
      sectionTitle: {
        fontSize: 9, // Reduced from 10
        bold: true,
        uppercase: true,
        letterSpacing: 1.5,
        color: "#111827",
        margin: [0, 0, 0, 4],
      },
      sidebarTitle: {
        fontSize: 9, // Reduced from 10
        bold: true,
        uppercase: true,
        letterSpacing: 1.5,
        color: "#111827",
        alignment: "right",
      },
      companyName: {
        fontSize: 10, // Reduced from 12
        bold: true,
        uppercase: true,
        color: "#1F2937",
      },
      jobMeta: {
        fontSize: 8, // Reduced from 9
        bold: true,
        uppercase: true,
        color: "#6B7280",
        margin: [0, 0, 0, 4],
      },
      small: {
        fontSize: 8, // Reduced from 9
        color: "#4B5563",
      },
      sidebarText: {
        fontSize: 8, // Reduced from 9
        alignment: "right",
        color: "#4B5563",
      },
      sidebarMeta: {
        fontSize: 7.5, // Reduced from 8
        alignment: "right",
        color: "#9CA3AF",
      },
    },
    content: [
      {
        table: {
          widths: ["60%", "40%"],
          // headerRows: 0,
          body: [
            [
              // LEFT COLUMN - MAIN CONTENT
              {
                border: [false, false, false, false],
                fillColor: "#FFFFFF",
                stack: [
                  // HEADER
                  { text: biodata?.name || "", style: "name" },
                  {
                    text: biodata?.job_title || "SOFTWARE ENGINEER",
                    style: "role",
                  },

                  // SUMMARY
                  biodata?.professional_summary && {
                    margin: [0, 0, 0, 15],
                    table: {
                      widths: [1, "*"], // Thinner line
                      body: [
                        [
                          {
                            border: [false, false, false, false],
                            fillColor: "#111827",
                            text: "",
                          },
                          {
                            border: [false, false, false, false],
                            stack: [
                              {
                                text:
                                  languange === "indonesia"
                                    ? "Deskripsi Diri"
                                    : "Summary",
                                style: "sectionTitle",
                                margin: [0, 0, 0, 1],
                              },
                              {
                                text: biodata.professional_summary,
                                style: "small",
                                alignment: "justify",
                              },
                            ],
                            margin: [10, 0, 0, 0],
                          },
                        ],
                      ],
                    },
                    layout: {
                      defaultBorder: false,
                    },
                  },

                  // WORK EXPERIENCE
                  jobs?.length && {
                    stack: [
                      {
                        text:
                          languange === "indonesia"
                            ? "Pengalaman Kerja"
                            : "Work Experience",
                        style: "sectionTitle",
                      },
                      {
                        canvas: [
                          {
                            type: "line",
                            x1: 0,
                            y1: 0,
                            x2: 80, // Reduced underline length
                            y2: 0,
                            lineWidth: 2,
                            lineColor: "#D1D5DB",
                          },
                        ],
                        margin: [0, 0, 0, 10],
                      },
                    ],
                  },

                  ...(jobs || []).flatMap((job: any) => [
                    {
                      text: job.company_name,
                      style: "companyName",
                      margin: [0, 4, 0, 0],
                    },
                    {
                      text: `${job.job_type} | ${DateFormater(
                        job.start_date,
                        languange
                      )} - ${DateFormater(job.end_date, languange)}`,
                      style: "jobMeta",
                    },
                    job.company_description
                      ? {
                        text: job.company_description,
                        style: "small",
                        italics: true,
                        margin: [0, 0, 0, 4],
                      }
                      : null,
                    job.responsibility
                      ? {
                        ul: job.responsibility
                          .split("•")
                          .filter(Boolean)
                          .map((r: string) => r.trim()),
                        style: "small",
                        margin: [0, 0, 0, 10],
                      }
                      : null,
                  ]),

                  // ORGANISATIONS
                  organisations?.length && {
                    stack: [
                      {
                        text:
                          languange === "indonesia"
                            ? "Pengalaman Organisasi"
                            : "Organizational Experience",
                        style: "sectionTitle",
                        margin: [0, 8, 0, 0],
                      },
                      {
                        canvas: [
                          {
                            type: "line",
                            x1: 0,
                            y1: 0,
                            x2: 80,
                            y2: 0,
                            lineWidth: 2,
                            lineColor: "#D1D5DB",
                          },
                        ],
                        margin: [0, 0, 0, 10],
                      },
                    ],
                  },

                  ...(organisations || []).flatMap((org: any) => [
                    {
                      text: org.organisation_name,
                      style: "companyName",
                      margin: [0, 4, 0, 0],
                    },
                    {
                      text: `${org.division} | ${DateFormater(
                        org.start_date,
                        languange
                      )} - ${DateFormater(org.end_date, languange)}`,
                      style: "jobMeta",
                    },
                    org.responsibility
                      ? {
                        ul: org.responsibility
                          .split("•")
                          .filter(Boolean)
                          .map((r: string) => r.trim()),
                        style: "small",
                        margin: [0, 0, 0, 10],
                      }
                      : null,
                  ]),
                ].filter(Boolean),
                margin: [30, 30, 20, 30], // Left, Top, Right, Bottom padding for content
              },

              // RIGHT SIDEBAR - (40%) with Gray Background
              {
                border: [false, false, false, false],
                fillColor: "#F3F4F6", // Light Gray Background
                stack: [
                  // CONTACT INFO
                  {
                    stack: [
                      biodata?.no_hp && {
                        columns: [
                          { text: "M", style: "bold", width: 12 },
                          {
                            text: biodata.no_hp,
                            style: "sidebarText",
                            width: "*",
                            alignment: "left",
                          },
                        ],
                        columnGap: 5,
                        margin: [0, 0, 0, 2],
                      },
                      biodata?.myemail && {
                        columns: [
                          { text: "@", style: "bold", width: 12 },
                          {
                            text: biodata.myemail,
                            style: "sidebarText",
                            width: "*",
                            alignment: "left",
                          },
                        ],
                        columnGap: 5,
                        margin: [0, 0, 0, 2],
                      },
                      ...(socialMedia || []).map((s: any) => ({
                        columns: [
                          { text: "W", style: "bold", width: 12 },
                          {
                            text: s.link_or_number,
                            style: "sidebarText",
                            width: "*",
                            alignment: "left",
                          },
                        ],
                        columnGap: 5,
                        margin: [0, 0, 0, 2],
                      })),
                      biodata?.address && {
                        columns: [
                          { text: "A", style: "bold", width: 12 },
                          {
                            text: biodata.address,
                            style: "sidebarText",
                            width: "*",
                            alignment: "left",
                          },
                        ],
                        columnGap: 5,
                        margin: [0, 0, 0, 2],
                      },
                    ].filter(Boolean),
                    margin: [0, 0, 0, 20],
                  },
                  // PHOTO
                  (biodata?.photo &&
                    (biodata.photo.startsWith("data:image/jpeg") ||
                      biodata.photo.startsWith("data:image/png") ||
                      biodata.photo.startsWith("data:image/jpg")))
                    ? {
                      image: await makeCircularBWImage(biodata.photo, 120, 4),
                      width: 100,
                      alignment: "left",
                      margin: [0, 0, 0, 20],
                    }
                    : {
                      text: "",
                      margin: [0, 0, 0, 0],
                    },

                  // EDUCATION
                  educations?.length && {
                    stack: [
                      {
                        columns: [
                          {
                            text:
                              languange === "indonesia"
                                ? "Pendidikan"
                                : "Education",
                            style: "sidebarTitle",
                            width: "auto",
                            alignment: "left",
                            margin: [0, 0, 8, 0],
                          },
                          {
                            canvas: [
                              {
                                type: "line",
                                x1: 0,
                                y1: 6,
                                x2: 80, // Adjusted width
                                y2: 6,
                                lineWidth: 1,
                                lineColor: "#D1D5DB",
                              },
                            ],
                            width: "*",
                          },
                        ],
                      },
                    ],
                    margin: [0, 0, 0, 10],
                  },

                  ...(educations || []).flatMap((edu: any) => [
                    {
                      text: edu.school_name,
                      style: "sidebarText",
                      bold: true,
                      fontSize: 9, // Small
                      alignment: "left",
                    },
                    {
                      text: edu.major,
                      style: "jobMeta",
                      alignment: "left",
                      margin: [0, 0, 0, 2],
                    },
                    {
                      text: `${DateFormater(
                        edu.start_date,
                        languange
                      )} - ${DateFormater(edu.end_date, languange)}`,
                      style: "sidebarMeta",
                      alignment: "left",
                    },
                    edu.ipk
                      ? {
                        text: `GPA: ${edu.ipk}`,
                        style: "sidebarMeta",
                        alignment: "left",
                        margin: [0, 0, 0, 8],
                      }
                      : { text: " ", fontSize: 4 },
                  ]),

                  // SKILLS
                  groupedSkills?.length && {
                    stack: [
                      { text: " ", fontSize: 6 },
                      {
                        columns: [
                          {
                            text:
                              languange === "indonesia"
                                ? "Keterampilan"
                                : "Skills",
                            style: "sidebarTitle",
                            width: "auto",
                            alignment: "left",
                            margin: [0, 0, 8, 0],
                          },
                          {
                            canvas: [
                              {
                                type: "line",
                                x1: 0,
                                y1: 6,
                                x2: 80,
                                y2: 6,
                                lineWidth: 1,
                                lineColor: "#D1D5DB",
                              },
                            ],
                            width: "*",
                          },
                        ],
                      },
                    ],
                    margin: [0, 0, 0, 10],
                  },

                  ...(groupedSkills || []).map((skill: any) => ({
                    stack: [
                      {
                        text: skill.title,
                        style: "sidebarText",
                        bold: true,
                        fontSize: 9,
                        alignment: "left",
                        margin: [0, 0, 0, 2],
                      },
                      {
                        text: skill.items,
                        style: "sidebarText",
                        fontSize: 8,
                        alignment: "left",
                        margin: [0, 0, 0, 8],
                      },
                    ],
                  })),
                ].filter(Boolean),
                margin: [20, 30, 30, 30], // Left, Top, Right, Bottom padding for sidebar
              },
            ],
          ],
        },
      },
    ],
  };

  pdfMake.createPdf(docDefinition).download("resume-modern.pdf");
};
