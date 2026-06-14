import { CVData } from "@/types/cv-data";
import { SectionConfig, ElementStyles } from "@/types/template";
import { RenderNode } from "@/types/render-model";
import { DateFormater } from "@/app/function/DateFormater";
import { variantRegistry } from "../../registry/VariantRegistry";

export const organizationCompiler = (
  data: CVData,
  config: SectionConfig,
  globalStyles: ElementStyles,
  languange?: string
): RenderNode => {
  const organisations = data.organisations || [];
  const styles = { ...globalStyles, ...config.styles };

  if (organisations.length === 0) {
    return { type: "stack", children: [] };
  }

  const titleText = languange === "indonesia" ? "Organisasi" : "Organizations";
  const titleSize = styles.fontSize ? styles.fontSize * 0.8 : 8;
  const itemTitleSize = styles.fontSize ? styles.fontSize * 0.8 : 8;
  const metaSize = styles.fontSize ? styles.fontSize * 0.5 : 5;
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

  if (config.variant === "bottom-border-title") {
    headerChildren.push({
      type: "line",
      color: styles.borderColor || "#D1D5DB",
      thickness: 1,
      margin: [4, 0, 8, 0],
    });
  }

  const orgNodes: RenderNode[] = organisations.map((org) => {
    const orgItems: RenderNode[] = [];

    // Org name + date row
    orgItems.push({
      type: "row",
      widths: ["70%", "30%"],
      columnGap: 10,
      styles: { margin: [0, 0, 2, 0] },
      children: [
        {
          type: "text",
          text: [
            {
              type: "text",
              text: org.organisation_name,
              styles: { bold: true, fontSize: itemTitleSize, textColor: "#1F2937" },
            },
            ...(org.address
              ? [
                  {
                    type: "text" as const,
                    text: ` - ${org.address}`,
                    styles: { textColor: "#6B7280", fontSize: itemTitleSize },
                  },
                ]
              : []),
          ],
        },
        {
          type: "text",
          text: `${DateFormater(org.start_date, languange)} – ${DateFormater(org.end_date, languange)}`,
          styles: { fontSize: metaSize, textColor: "#6B7280", alignment: "right" as const },
        },
      ],
    });

    // Division / Role
    if (org.division) {
      orgItems.push({
        type: "text",
        text: org.division,
        styles: {
          italics: true,
          fontSize: metaSize,
          textColor: "#6B7280",
          margin: [0, 0, 4, 0],
        },
      });
    }

    // Responsibilities bullet points
    if (org.responsibility) {
      const bulletPoints = org.responsibility
        .split("•")
        .map((p) => p.trim())
        .filter(Boolean);

      if (bulletPoints.length > 0) {
        orgItems.push({
          type: "list",
          listType: "bullet",
          items: bulletPoints.map((bp) => ({
            type: "text" as const,
            text: bp,
            styles: { fontSize: bulletSize, textColor: "#4B5563" },
          })),
          styles: { margin: [2, 0, 4, 0] },
        });
      }
    }

    return {
      type: "stack" as const,
      styles: { margin: [0, 0, 12, 0] },
      children: orgItems,
    };
  });

  return {
    type: "stack",
    styles: { margin: styles.margin },
    children: [
      { type: "stack", styles: { margin: [0, 0, 12, 0] }, children: headerChildren },
      { type: "stack", children: orgNodes },
    ],
  };
};

variantRegistry.register("organization", "default", organizationCompiler);
variantRegistry.register("organization", "bottom-border-title", organizationCompiler);
