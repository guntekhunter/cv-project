import pdfMake from "pdfmake/build/pdfmake";
import * as pdfFonts from "pdfmake/build/vfs_fonts";
import { vfs as openSansVfs } from "@/lib/combinedVfs";
import { DateFormater } from "../DateFormater";
import { createPdfMakeInstance } from "@/lib/createPdfMakeInstance";

pdfMake.vfs = openSansVfs;

pdfMake.fonts = {
  OpenSans: {
    normal: "OpenSans-Regular.ttf",
    bold: "OpenSans-Bold.ttf",
    italics: "OpenSans-Italic.ttf",
    bolditalics: "OpenSans-BoldItalic.ttf",
  },
};

export const generatePdfTextBased2 = (data: {
  biodata: any;
  socialMedia: any[];
  groupedSkills: string[];
  jobs: any[];
  educations: any[];
  organisations: any[];
  languange: any;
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

  console.log(languange, "ini dalam pdfnya");

  const docDefinition: any = {
    pageSize: "A4",
    pageMargins: [20, 20, 20, 20],
    content: [],
    defaultStyle: {
      fontSize: 10,
      font: "OpenSans",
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
    background: function (currentPage: any, pageSize: any) {
      return {
        canvas: [
          {
            type: "rect",
            x: 0,
            y: 0,
            w: 200,
            h: pageSize.height,
            color: "#F3F4F6",
          },
        ],
      };
    },
  };
  docDefinition.content.push(
    // Then main content over it
    {
      stack: [
        {
          columns: [
            {
              width: "30%",
              stack: [
                // Left content (photo, address, etc)
                biodata?.photo
                  ? {
                      image: biodata.photo,
                      width: 80,
                      alignment: "left",
                      margin: [0, 0, 0, 10],
                    }
                  : { text: "", margin: [0, 0, 0, 10] },

                {
                  text: languange === "indonesia" ? "Alamat" : "Address",
                  alignment: "left",
                  margin: [0, 4, 0, 0],
                  bold: true,
                },
                {
                  text: biodata?.address || "",
                  style: ["italic", "medium"],
                  alignment: "left",
                  margin: [0, 0, 0, 8],
                },

                ...socialMedia.map((s) => ({
                  stack: [
                    {
                      text: [
                        { text: s.name || "", bold: true },
                        { text: " : ", bold: true },
                        { text: s.link_or_number || "", style: "medium" },
                      ],
                      fontSize: 8,
                      margin: [0, 2, 0, 2],
                    },
                  ],
                })),

                ...(groupedSkills?.length
                  ? [
                      {
                        text:
                          languange === "indonesia" ? "Keterampilan" : "Skills",
                        style: "subheader",
                        margin: [0, 12, 0, 4],
                      },
                      {
                        canvas: [
                          {
                            type: "line",
                            x1: 0,
                            y1: 0,
                            x2: 130,
                            y2: 0,
                            lineWidth: 0.7,
                            lineColor: "#000000",
                          },
                        ],
                        margin: [0, 0, 0, 10],
                      },
                      {
                        ul: groupedSkills.map((skill) => {
                          const [boldPart, ...restParts] = skill.split(":");
                          const rest = restParts.join(":").trim();
                          return {
                            text: [
                              {
                                text: boldPart + (rest ? ": " : ""),
                                bold: true,
                              },
                              { text: rest },
                            ],
                            margin: [0, 2, 0, 2],
                          };
                        }),
                        style: "medium",
                      },
                    ]
                  : []),
                // Educations
                {
                  text: languange === "indonesia" ? "Pendidikan" : "Education",
                  style: "subheader",
                  margin: [0, 12, 0, 4],
                },
                {
                  canvas: [
                    {
                      type: "line",
                      x1: 0,
                      y1: 0,
                      x2: 130,
                      y2: 0,
                      lineWidth: 0.7,
                      lineColor: "#000000",
                    },
                  ],
                  margin: [0, 0, 0, 10],
                },
                ...educations.map((edu) => {
                  const hasAddress = !!edu.school_address;
                  const schoolName = edu.school_name?.trim() || "";
                  const schoolAddress = edu.school_address?.trim() || "";

                  const dateLine = `${DateFormater(edu.start_date, languange)} - ${DateFormater(edu.end_date, languange)}`;
                  const majorLine =
                    edu.education_type === "universitas"
                      ? `${edu.major}${
                          edu.ipk
                            ? `, ${
                                languange === "indonesia" ? "IPK" : "GPA"
                              }, ${edu.ipk}`
                            : ""
                        }`
                      : "";

                  return {
                    stack: [
                      {
                        text: [
                          { text: schoolName, bold: true },
                          ...(hasAddress
                            ? [
                                {
                                  text: ` - ${schoolAddress}`,
                                  style: "textMuted",
                                },
                              ]
                            : []),
                        ],
                        style: "medium",
                        margin: [0, 4, 0, 0],
                      },
                      {
                        text: dateLine,
                        style: "textMuted",
                        margin: [0, 2, 0, 0],
                      },
                      ...(majorLine
                        ? [
                            {
                              text: majorLine,
                              style: ["italic", "medium"],
                              margin: [0, 2, 0, 6],
                            },
                          ]
                        : []),
                    ],
                  };
                }),
              ],
              margin: [8, 8, 8, 8],
            },
            //right side
            {
              width: "*",
              stack: [
                {
                  text: biodata?.name || "",
                  style: "header",
                  alignment: "left",
                },
                biodata?.professional_summary
                  ? {
                      text: biodata.professional_summary,
                      style: ["medium"],
                      margin: [0, 0, 0, 12],
                    }
                  : {},

                // Jobs
                ...(jobs?.length
                  ? [
                      {
                        text:
                          languange === "indonesia"
                            ? "Pengalaman Kerja"
                            : "Work Experience",
                        style: "subheader",
                      },
                      {
                        canvas: [
                          {
                            type: "line",
                            x1: 0,
                            y1: 0,
                            x2: 350,
                            y2: 0,
                            lineWidth: 0.7,
                            lineColor: "#000000",
                          },
                        ],
                        margin: [0, 0, 0, 10],
                      },
                      ...jobs.map((job) => {
                        const [namePart, ...addressParts] =
                          `${job.company_name} - ${job.company_address}`.split(
                            "-"
                          );
                        const address = addressParts.join("-").trim();

                        const leftColumnStack = [
                          {
                            text: namePart.trim(),
                            bold: true,
                            margin: [0, 0, 0, 2],
                          },
                          {
                            text: `${DateFormater(job.start_date, languange)} - ${DateFormater(
                              job.end_date,
                              languange
                            )}`,
                            style: "textMuted",
                            margin: [0, 0, 0, 2],
                          },
                          ...(address
                            ? [
                                {
                                  text: address,
                                  style: "textMuted",
                                  margin: [0, 0, 0, 2],
                                },
                              ]
                            : []),
                        ];

                        // --- robust splitting: by newline OR bullet char (handles "• ..." inline) ---
                        const responsibilityItems = job.responsibility
                          ? job.responsibility
                              .split(/[\r\n•]+/) // split on newline(s) or the bullet char
                              .map((t: string) =>
                                t.replace(/^[\s\-\u2022•]+/, "").trim()
                              ) // remove leading bullets/dashes/spaces
                              .filter((t: string) => t.length > 0)
                          : [];

                        const rightColumnStack = [
                          ...(job.job_type
                            ? [
                                {
                                  text: job.job_type,
                                  style: ["italic", "textMuted"],
                                  margin: [0, 0, 0, 2],
                                },
                              ]
                            : []),
                          ...responsibilityItems.map((item: string) => ({
                            // bullet + text in 2-column row so wrapped lines align under the text column
                            columns: [
                              {
                                width: 8, // narrow column for bullet
                                text: "•",
                                margin: [0, 2, 0, 0],
                                alignment: "left",
                              },
                              {
                                width: "*",
                                text: item,
                                style: "medium",
                              },
                            ],
                            columnGap: 6,
                            margin: [0, 0, 0, 2],
                          })),
                        ];

                        return {
                          columns: [
                            { width: "42%", stack: leftColumnStack },
                            { width: "*", stack: rightColumnStack },
                          ],
                          columnGap: 10,
                          margin: [0, 6, 0, 12],
                        };
                      }),
                    ]
                  : []),

                // Organisations
                ...(organisations?.length
                  ? [
                      {
                        text:
                          languange === "indonesia"
                            ? "Pengalaman Organisasi"
                            : "Organizational Experience",
                        style: "subheader",
                        margin: [0, 12, 0, 0],
                      },
                      {
                        canvas: [
                          {
                            type: "line",
                            x1: 0,
                            y1: 0,
                            x2: 350,
                            y2: 0,
                            lineWidth: 0.7,
                            lineColor: "#000000",
                          },
                        ],
                        margin: [0, 0, 0, 10],
                      },
                      ...organisations.map((org) => {
                        const [namePart, ...addressParts] =
                          `${org.organisation_name} - ${org.address}`.split(
                            "-"
                          );
                        const address = addressParts.join("-").trim();

                        // split responsibilities into items
                        const responsibilityItems = org.responsibility
                          ? org.responsibility
                              .split(/[\n•]+/) // split by newline or bullet
                              .map((t: string) => t.trim())
                              .filter(Boolean)
                          : [];

                        return {
                          stack: [
                            {
                              columns: [
                                {
                                  width: "70%",
                                  text: [
                                    { text: namePart.trim(), bold: true },
                                    ...(address
                                      ? [
                                          {
                                            text: " - " + address,
                                            style: "textMuted",
                                          },
                                        ]
                                      : []),
                                  ],
                                  style: "medium",
                                },
                                {
                                  text: `${DateFormater(org.start_date, languange)} - ${DateFormater(
                                    org.end_date,
                                    languange
                                  )}`,
                                  style: "textMuted",
                                  alignment: "right",
                                },
                              ],
                              margin: [0, 6, 0, 2],
                            },
                            ...(org.division
                              ? [
                                  {
                                    text: org.division,
                                    style: ["italic", "textMuted"],
                                  },
                                ]
                              : []),
                            // bullet style with wrap aligned under text, not bullet
                            ...responsibilityItems.map((item: any) => ({
                              columns: [
                                { width: 12, text: "•" }, // bullet column
                                { text: item, style: "medium" }, // text column
                              ],
                              columnGap: 0,
                              margin: [12, 0, 0, 0],
                            })),
                          ],
                        };
                      }),
                    ]
                  : []),
              ],
              margin: [10, 10, 10, 10],
            },
          ],
          columnGap: 12,
        },
      ],
      margin: [10, 20, 10, 20], // Apply top margin to all pages
    }
  );

  // Generate PDF
  pdfMake.createPdf(docDefinition).download("resume.pdf");
};
