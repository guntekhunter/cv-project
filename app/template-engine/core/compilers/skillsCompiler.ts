import { CVData, OtherSkill } from "@/types/cv-data";
import { SectionConfig, ElementStyles } from "@/types/template";
import { RenderNode } from "@/types/render-model";
import { variantRegistry } from "../../registry/VariantRegistry";

interface GroupedSkillEntry {
  title: string;
  items: string;
}

function groupSkills(
  others: OtherSkill[],
  languange?: string
): GroupedSkillEntry[] {
  if (!others || others.length === 0) return [];

  const safeSkills = others.map((s) => ({
    ...s,
    year: s.year || "Now",
  }));

  const grouped: Record<string, Record<string, Record<string, string[]>>> = {};

  safeSkills.forEach(({ name, type, year, profider }) => {
    if (!name) return;
    const safeProfider = (profider ?? "").trim();
    const safeType = (type ?? "").toString().toLowerCase();
    const safeYear = year!.toString();

    if (!grouped[safeYear]) grouped[safeYear] = {};
    if (!grouped[safeYear][safeProfider]) grouped[safeYear][safeProfider] = {};
    if (!grouped[safeYear][safeProfider][safeType])
      grouped[safeYear][safeProfider][safeType] = [];

    grouped[safeYear][safeProfider][safeType].push(name);
  });

  // Map legacy DB type strings (with typos) AND new corrected names
  const typeLabels: Record<string, string> = {
    hard_skils: languange === "indonesia" ? "Keahlian Teknis" : "Hard Skills",
    hard_skills: languange === "indonesia" ? "Keahlian Teknis" : "Hard Skills",
    soft_skils: languange === "indonesia" ? "Keahlian Nonteknis" : "Soft Skills",
    soft_skills: languange === "indonesia" ? "Keahlian Nonteknis" : "Soft Skills",
    certificate: languange === "indonesia" ? "Sertifikat" : "Certificate",
    hoby: languange === "indonesia" ? "Hobi" : "Hobby",
  };

  const output: GroupedSkillEntry[] = [];

  Object.keys(grouped)
    .sort()
    .reverse()
    .forEach((year) => {
      const profiders = grouped[year];
      Object.keys(profiders).forEach((profider) => {
        const types = profiders[profider];
        Object.entries(types).forEach(([type, names]) => {
          const label = typeLabels[type] || type || "Skills";
          const profiderLabel = profider
            ? ` ${languange === "indonesia" ? "dari" : "from"} ${profider}`
            : "";
          const yearLabel = year !== "Now" ? ` (${year})` : "";
          output.push({
            title: `${label}${profiderLabel}${yearLabel}`,
            items: names.join(", "),
          });
        });
      });
    });

  return output;
}

export const skillsCompiler = (
  data: CVData,
  config: SectionConfig,
  globalStyles: ElementStyles,
  languange?: string
): RenderNode => {
  const styles = { ...globalStyles, ...config.styles };
  const groupedSkills = groupSkills(data.others, languange);

  if (groupedSkills.length === 0) {
    return { type: "stack", children: [] };
  }

  const titleText =
    languange === "indonesia"
      ? "Keterampilan dan Pencapaian"
      : "Skills & Achievements";
  const titleSize = styles.fontSize ? styles.fontSize * 0.8 : 8;
  const itemSize = styles.fontSize ? styles.fontSize * 0.6 : 6;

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

  const skillItems: RenderNode[] = groupedSkills.map((group) => ({
    type: "text",
    text: [
      {
        type: "text",
        text: `${group.title}: `,
        styles: { bold: true, fontSize: itemSize, textColor: "#1F2937" },
      },
      {
        type: "text",
        text: group.items,
        styles: { fontSize: itemSize, textColor: "#4B5563" },
      },
    ],
    styles: { margin: [0, 0, 4, 0] },
  }));

  return {
    type: "stack",
    styles: { margin: styles.margin },
    children: [
      { type: "stack", styles: { margin: [0, 0, 12, 0] }, children: headerChildren },
      { type: "stack", children: skillItems },
    ],
  };
};

variantRegistry.register("skills", "default", skillsCompiler);
variantRegistry.register("skills", "title-line-divider", skillsCompiler);
