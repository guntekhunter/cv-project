import { CVData } from "@/types/cv-data";
import { SectionConfig, ElementStyles } from "@/types/template";
import { RenderNode } from "@/types/render-model";
import { variantRegistry } from "../../registry/VariantRegistry";

export const summaryCompiler = (
  data: CVData,
  config: SectionConfig,
  globalStyles: ElementStyles,
  languange?: string
): RenderNode => {
  const biodata = data.biodata;
  const styles = { ...globalStyles, ...config.styles };

  if (!biodata?.professional_summary) {
    return { type: "stack", children: [] };
  }

  const titleText = languange === "indonesia" ? "Deskripsi Diri" : "Summary";
  const titleSize = styles.fontSize ? styles.fontSize * 0.8 : 8;
  const bodySize = styles.fontSize ? styles.fontSize * 0.6 : 6;

  const titleNode: RenderNode = {
    type: "text",
    text: titleText.toUpperCase(),
    styles: {
      bold: true,
      fontSize: titleSize,
      textColor: styles.primaryColor || "#111827",
      letterSpacing: 2,
      margin: [0, 0, 8, 0], // Bottom margin for title
    },
  };

  const bodyNode: RenderNode = {
    type: "text",
    text: biodata.professional_summary,
    styles: {
      fontSize: bodySize,
      textColor: styles.textColor || "#4B5563",
      alignment: "justify",
      lineHeight: styles.lineHeight || 1.3,
    },
  };

  // Variant: left-border wraps elements inside a stack that has a left border and padding
  if (config.variant === "left-border") {
    return {
      type: "stack",
      styles: {
        borderWidth: [0, 0, 0, 4], // left border only
        borderColor: styles.primaryColor || "#111827",
        padding: [4, 0, 4, 16], // [top, right, bottom, left]
        margin: styles.margin,
      },
      children: [titleNode, bodyNode],
    };
  }

  // Default stacked variant
  return {
    type: "stack",
    styles: { margin: styles.margin },
    children: [titleNode, bodyNode],
  };
};

variantRegistry.register("summary", "default", summaryCompiler);
variantRegistry.register("summary", "left-border", summaryCompiler);
