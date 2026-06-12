import { CVData } from "@/types/cv-data";
import { SectionConfig, ElementStyles } from "@/types/template";
import { RenderNode } from "@/types/render-model";
import { variantRegistry } from "../../registry/VariantRegistry";

export const headerNameCompiler = (
  data: CVData,
  config: SectionConfig,
  globalStyles: ElementStyles
): RenderNode => {
  const biodata = data.biodata;
  const styles = { ...globalStyles, ...config.styles };

  const nameSize = styles.fontSize ? styles.fontSize * 1.9 : 18;
  const titleSize = styles.fontSize ? styles.fontSize * 0.9 : 10;

  return {
    type: "stack",
    styles: { margin: styles.margin },
    children: [
      {
        type: "text",
        text: biodata?.name ? biodata.name.toUpperCase() : "",
        styles: {
          bold: true,
          fontSize: nameSize,
          textColor: styles.textColor || styles.primaryColor,
          alignment: styles.alignment || "left",
        },
      },
      {
        type: "text",
        text: biodata?.job_title ? biodata.job_title.toUpperCase() : "SOFTWARE ENGINEER",
        styles: {
          bold: true,
          fontSize: titleSize,
          textColor: styles.secondaryColor || "#4B5563",
          letterSpacing: 2,
          margin: [4, 0, 0, 0], // Top margin for spacing under name
          alignment: styles.alignment || "left",
        },
      },
    ],
  };
};

export const headerContactCompiler = (
  data: CVData,
  config: SectionConfig,
  globalStyles: ElementStyles
): RenderNode => {
  const biodata = data.biodata;
  const socialMedias = data.socialMedias || [];
  const styles = { ...globalStyles, ...config.styles };
  const items: RenderNode[] = [];

  // 1. Photo rendering if present
  if (data.image) {
    items.push({
      type: "stack",
      styles: { margin: [0, 0, 16, 0] },
      children: [
        {
          type: "image",
          src: data.image,
          width: 96,
          height: 96,
          borderRadius: 9999,
          styles: { alignment: styles.alignment || "left" },
        },
      ],
    });
  }

  const parts: RenderNode[] = [];

  // Phone number
  if (biodata?.no_hp) {
    parts.push({
      type: "text",
      text: String(biodata.no_hp),
    });
  }

  // Email
  if (biodata?.myemail) {
    parts.push({
      type: "text",
      text: [
        { type: "text", text: "@ ", styles: { bold: true, textColor: styles.primaryColor || "#111827" } },
        { type: "text", text: biodata.myemail },
      ],
    });
  }

  // Social Medias
  socialMedias.forEach((sm) => {
    if (sm.link_or_number) {
      parts.push({
        type: "text",
        text: sm.link_or_number,
      });
    }
  });

  // Address
  if (biodata?.address) {
    parts.push({
      type: "text",
      text: [
        { type: "text", text: "📍 ", styles: { bold: true, textColor: styles.primaryColor || "#111827" } },
        { type: "text", text: biodata.address },
      ],
    });
  }

  // Join parts with commas
  const joinedTextNodes: RenderNode[] = [];
  parts.forEach((part, index) => {
    joinedTextNodes.push(part);
    if (index < parts.length - 1) {
      joinedTextNodes.push({
        type: "text",
        text: ", ",
      });
    }
  });

  items.push({
    type: "text",
    text: joinedTextNodes,
    styles: {
      lineHeight: 1.4,
      fontSize: styles.fontSize ? styles.fontSize * 0.75 : 8,
      textColor: styles.textColor || "#4B5563",
    },
  });

  return {
    type: "stack",
    styles: { margin: styles.margin },
    children: items,
  };
};

// Register compilers into the variant registry
variantRegistry.register("header-name", "default", headerNameCompiler);
variantRegistry.register("header-name", "bold-uppercase", headerNameCompiler);
variantRegistry.register("header-contact", "default", headerContactCompiler);
variantRegistry.register("header-contact", "icon-sidebar", headerContactCompiler);
