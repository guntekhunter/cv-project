import { TemplateConfig } from "@/types/template";

class TemplateRegistry {
  private templates = new Map<string, TemplateConfig>();

  public register(template: TemplateConfig) {
    this.templates.set(template.id, template);
  }

  public getTemplate(id: string): TemplateConfig | null {
    return this.templates.get(id) || null;
  }

  public getAllTemplates(): TemplateConfig[] {
    return Array.from(this.templates.values());
  }
}

export const templateRegistry = new TemplateRegistry();

// Initialize and register Template Four as the first migrated template configuration
const templateFourMigrated: TemplateConfig = {
  id: "template-four-migrated",
  name: "Split Minimalist (Template Four)",
  layout: {
    type: "two-column",
    leftWidth: 60,
    rightWidth: 40,
    columnGap: 20,
  },
  sections: [
    {
      id: "header-name",
      variant: "bold-uppercase",
      position: "left",
      order: 1,
      visible: true,
      styles: { margin: [0, 0, 16, 0] },
    },
    {
      id: "summary",
      variant: "left-border",
      position: "left",
      order: 2,
      visible: true,
      styles: { borderColor: "#111827", borderWidth: [0, 0, 0, 4], margin: [0, 0, 24, 0] }, // Left border 4px
    },
    {
      id: "experience",
      variant: "bottom-border-title",
      position: "left",
      order: 3,
      visible: true,
      styles: { margin: [0, 0, 24, 0] },
    },
    {
      id: "organization",
      variant: "bottom-border-title",
      position: "left",
      order: 4,
      visible: true,
      styles: { margin: [0, 0, 24, 0] },
    },
    {
      id: "header-contact",
      variant: "icon-sidebar",
      position: "right",
      order: 1,
      visible: true,
      styles: { margin: [0, 0, 24, 0], textColor: "#4B5563" },
    },
    {
      id: "education",
      variant: "title-line-divider",
      position: "right",
      order: 2,
      visible: true,
      styles: { margin: [0, 0, 24, 0] },
    },
    {
      id: "skills",
      variant: "title-line-divider",
      position: "right",
      order: 3,
      visible: true,
      styles: { margin: [0, 0, 24, 0] },
    },
  ],
  globalStyles: {
    primaryColor: "#111827",
    secondaryColor: "#4B5563",
    backgroundColor: "#ffffff",
    fontFamily: "sans",
    fontSize: 10,
    lineHeight: 1.3,
  },
};

templateRegistry.register(templateFourMigrated);
