import { CVData } from "@/types/cv-data";
import { SectionConfig, ElementStyles } from "@/types/template";
import { RenderNode } from "@/types/render-model";
import { DateFormater } from "@/app/function/DateFormater";
import { variantRegistry } from "../../registry/VariantRegistry";

export const experienceCompiler = (
  data: CVData,
  config: SectionConfig,
  globalStyles: ElementStyles,
  languange?: string
): RenderNode => {
  const jobs = data.jobs || [];
  const styles = { ...globalStyles, ...config.styles };

  if (jobs.length === 0) {
    return { type: "stack", children: [] };
  }

  const titleText = languange === "indonesia" ? "Pengalaman Kerja" : "Work Experience";
  const titleSize = styles.fontSize ? styles.fontSize * 0.8 : 8;
  const itemTitleSize = styles.fontSize ? styles.fontSize * 0.8 : 8;
  const metaSize = styles.fontSize ? styles.fontSize * 0.5 : 5;
  const descSize = styles.fontSize ? styles.fontSize * 0.5 : 5;
  const bulletSize = styles.fontSize ? styles.fontSize * 0.6 : 6;

  const headerChildren: RenderNode[] = [
    {
      type: "text",
      text: titleText.toUpperCase(),
      styles: {
        bold: true,
        fontSize: titleSize,
        textColor: styles.primaryColor || "#111827",
        letterSpacing: 2,
      },
    },
  ];

  // If bottom-border-title variant, we add a line below the section header
  if (config.variant === "bottom-border-title") {
    headerChildren.push({
      type: "line",
      color: styles.borderColor || "#D1D5DB",
      thickness: 1,
      margin: [4, 0, 8, 0], // [top, right, bottom, left]
    });
  }

  const jobNodes: RenderNode[] = jobs.map((job) => {
    const jobItems: RenderNode[] = [];

    // Job title and date row
    const companyNameChildren: RenderNode[] = [
      {
        type: "text",
        text: job.company_name,
        styles: { bold: true, fontSize: itemTitleSize, textColor: "#1F2937" },
      },
    ];
    if (job.company_address) {
      companyNameChildren.push({
        type: "text",
        text: ` - ${job.company_address}`,
        styles: { textColor: "#6B7280", fontSize: itemTitleSize },
      });
    }

    jobItems.push({
      type: "row",
      widths: ["70%", "30%"],
      columnGap: 10,
      styles: { margin: [4, 0, 2, 0] },
      children: [
        { type: "text", text: companyNameChildren },
        {
          type: "text",
          text: `${DateFormater(job.start_date, languange)} – ${DateFormater(job.end_date, languange)}`,
          styles: { fontSize: metaSize, textColor: "#6B7280", alignment: "right" },
        },
      ],
    });

    // Role type / Title subtitle
    if (job.job_type || job.job_name) {
      const parts = [job.job_name, job.job_type].filter(Boolean);
      jobItems.push({
        type: "text",
        text: parts.join(" | "),
        styles: {
          italics: true,
          bold: true,
          fontSize: metaSize,
          textColor: "#6B7280",
          margin: [0, 0, 4, 0],
        },
      });
    }

    // Company description
    if (job.company_description) {
      jobItems.push({
        type: "text",
        text: job.company_description,
        styles: {
          italics: true,
          fontSize: descSize,
          textColor: "#6B7280",
          margin: [0, 0, 4, 0],
        },
      });
    }

    // Responsibility points
    if (job.responsibility) {
      const bulletPoints = job.responsibility
        .split("•")
        .map((p) => p.trim())
        .filter(Boolean);

      if (bulletPoints.length > 0) {
        jobItems.push({
          type: "list" as const,
          listType: "bullet" as const,
          items: bulletPoints.map((bp) => ({
            type: "text" as const,
            text: bp,
            styles: { fontSize: bulletSize, textColor: "#4B5563" },
          })),
          styles: { margin: [2, 0, 4, 0] as [number, number, number, number] },
        });
      }
    }

    return {
      type: "stack",
      styles: { margin: [0, 0, 12, 0] }, // Spacing between job listings
      children: jobItems,
    };
  });

  return {
    type: "stack",
    styles: { margin: styles.margin },
    children: [
      {
        type: "stack",
        styles: { margin: [0, 0, 12, 0] },
        children: headerChildren,
      },
      {
        type: "stack",
        children: jobNodes,
      },
    ],
  };
};

variantRegistry.register("experience", "default", experienceCompiler);
variantRegistry.register("experience", "bottom-border-title", experienceCompiler);
