import { CVData } from "@/types/cv-data";
import { SectionConfig, ElementStyles } from "@/types/template";
import { RenderNode } from "@/types/render-model";

export type SectionCompiler = (
  data: CVData,
  config: SectionConfig,
  globalStyles: ElementStyles,
  languange?: string
) => RenderNode;

class VariantRegistry {
  private compilers = new Map<string, SectionCompiler>();

  public register(sectionId: string, variant: string, compiler: SectionCompiler) {
    this.compilers.set(`${sectionId}/${variant}`, compiler);
  }

  public getCompiler(sectionId: string, variant: string): SectionCompiler {
    const key = `${sectionId}/${variant}`;
    const compiler = this.compilers.get(key);
    if (!compiler) {
      // Fallback to default variant for the section if the specific variant is missing
      const defaultCompiler = this.compilers.get(`${sectionId}/default`);
      if (!defaultCompiler) {
        // Fallback to a generic basic placeholder compiler
        return (data, config) => ({
          type: "stack",
          children: [
            {
              type: "text",
              text: `[Section: ${config.id}] Variant '${variant}' is not registered and no default compiler exists.`,
              styles: { textColor: "#EF4444", bold: true }
            }
          ]
        });
      }
      return defaultCompiler;
    }
    return compiler;
  }
}

export const variantRegistry = new VariantRegistry();
