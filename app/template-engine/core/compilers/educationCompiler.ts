import { CVData } from "@/types/cv-data";
import { SectionConfig, ElementStyles } from "@/types/template";
import { RenderNode } from "@/types/render-model";
import { DateFormater } from "@/app/function/DateFormater";
import { variantRegistry } from "../../registry/VariantRegistry";

export const educationCompiler = (
  data: CVData,
  config: SectionConfig,
  globalStyles: ElementStyles,
  languange?: string
): RenderNode => {
  const educations = data.educationHistory || [];
  const styles = { ...globalStyles, ...config.styles };

  if (educations.length === 0) {
    return { type: "stack", children: [] };
  }

  const titleText = languange === "indonesia" ? "Riwayat Pendidikan" : "Education";
  const titleSize = styles.fontSize ? styles.fontSize * 0.8 : 8;
  const itemTitleSize = styles.fontSize ? styles.fontSize * 0.8 : 8;
  const metaSize = styles.fontSize ? styles.fontSize * 0.5 : 5;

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

  if (config.variant === "title-line-divider") {
    headerChildren.push({
      type: "line",
      color: styles.borderColor || "#D1D5DB",
      thickness: 1,
      margin: [4, 0, 8, 0],
    });
  }

  const eduNodes: RenderNode[] = educations.map((edu): RenderNode => {
    const eduItems: RenderNode[] = [];

    // Explicitly typed inline text children for school name / address
    const schoolNameChildren: RenderNode[] = [
      {
        type: "text",
        text: edu.school_name,
        styles: { bold: true, fontSize: itemTitleSize, textColor: "#1F2937" },
      },
    ];
    if (edu.school_address) {
      schoolNameChildren.push({
        type: "text",
        text: ` - ${edu.school_address}`,
        styles: { textColor: "#6B7280", fontSize: itemTitleSize },
      });
    }

    // School and date row
    eduItems.push({
      type: "row",
      widths: ["70%", "30%"],
      columnGap: 10,
      styles: { margin: [0, 0, 2, 0] },
      children: [
        {
          type: "text",
          text: schoolNameChildren,
        },
        {
          type: "text",
          text: `${DateFormater(edu.start_date, languange)} – ${DateFormater(edu.end_date, languange)}`,
          styles: {
            fontSize: metaSize,
            textColor: "#6B7280",
            alignment: "right",
          },
        },
      ],
    });

    // Degree, major, and GPA/IPK subtitle
    const subtitleParts: string[] = [];
    if (edu.major) subtitleParts.push(edu.major);
    if (edu.ipk) {
      const gpaLabel = languange === "indonesia" ? "IPK" : "GPA";
      subtitleParts.push(`${gpaLabel} ${edu.ipk}`);
    }

    if (subtitleParts.length > 0) {
      eduItems.push({
        type: "text",
        text: subtitleParts.join(", "),
        styles: {
          italics: true,
          fontSize: metaSize,
          textColor: "#4B5563",
          margin: [0, 0, 4, 0],
        },
      });
    }

    // Optional Achievements
    if (edu.achievements) {
      const achieveLabel = languange === "indonesia" ? "Pencapaian: " : "Achievements: ";
      const achieveChildren: RenderNode[] = [
        { type: "text", text: achieveLabel, styles: { bold: true, fontSize: metaSize, textColor: "#374151" } },
        { type: "text", text: edu.achievements, styles: { fontSize: metaSize, textColor: "#4B5563" } },
      ];
      eduItems.push({
        type: "text",
        text: achieveChildren,
        styles: { margin: [0, 0, 2, 0] },
      });
    }

    // Optional Activities
    if (edu.activities) {
      const actLabel = languange === "indonesia" ? "Kegiatan: " : "Activities: ";
      const actChildren: RenderNode[] = [
        { type: "text", text: actLabel, styles: { bold: true, fontSize: metaSize, textColor: "#374151" } },
        { type: "text", text: edu.activities, styles: { fontSize: metaSize, textColor: "#4B5563" } },
      ];
      eduItems.push({
        type: "text",
        text: actChildren,
        styles: { margin: [0, 0, 2, 0] },
      });
    }

    return {
      type: "stack",
      styles: { margin: [0, 0, 12, 0] },
      children: eduItems,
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
        children: eduNodes,
      },
    ],
  };
};

variantRegistry.register("education", "default", educationCompiler);
variantRegistry.register("education", "title-line-divider", educationCompiler);
