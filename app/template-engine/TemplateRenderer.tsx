"use client";
import React from "react";
import { CVData } from "@/types/cv-data";
import { TemplateConfig } from "@/types/template";
import { RenderNode } from "@/types/render-model";
import { variantRegistry } from "./registry/VariantRegistry";
import { renderHtmlNode } from "./core/html-interpreter";

// ─── Import compilers so they self-register into the VariantRegistry ────────
import "./core/compilers/headerCompiler";
import "./core/compilers/summaryCompiler";
import "./core/compilers/experienceCompiler";
import "./core/compilers/educationCompiler";
import "./core/compilers/skillsCompiler";
import "./core/compilers/organizationCompiler";

interface TemplateRendererProps {
  config: TemplateConfig;
  data: CVData;
  languange?: string;
  image?: string | null;
  step?: number;
}

export default function TemplateRenderer({
  config,
  data,
  languange,
  image,
  step,
}: TemplateRendererProps) {
  // Attach image to data so compilers can access it
  const dataWithImage: CVData = { ...data, image: image ?? null };

  const [scale, setScale] = React.useState(1);

  React.useEffect(() => {
    if (typeof window === "undefined") return;

    const handleResize = () => {
      const currentStep = step !== undefined ? step : 7;
      const baseScale = currentStep !== 7 ? 0.55 : 1.0;
      const isMobile = window.innerWidth < 768;
      if (isMobile) {
        setScale(currentStep !== 7 ? 0.38 : 0.65);
      } else {
        setScale(baseScale);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [step]);

  const visibleSections = config.sections
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  // Compile all sections into AST nodes
  const compiledSections: { position: string; order: number; node: RenderNode }[] =
    visibleSections.map((section) => {
      const compiler = variantRegistry.getCompiler(section.id, section.variant);
      const node = compiler(dataWithImage, section, config.globalStyles, languange);
      return { position: section.position, order: section.order, node };
    });

  const leftSections = compiledSections.filter((s) => s.position === "left");
  const rightSections = compiledSections.filter((s) => s.position === "right");
  const fullSections = compiledSections.filter((s) => s.position === "full");

  const isTwoColumn = config.layout.type === "two-column";
  const leftPct = config.layout.leftWidth ?? 60;
  const rightPct = config.layout.rightWidth ?? 40;
  const gap = config.layout.columnGap ?? 20;

  return (
    <div
      style={{
        fontFamily: config.globalStyles.fontFamily ?? "sans-serif",
        fontSize: `${(config.globalStyles.fontSize ?? 10) * scale}pt`,
        color: config.globalStyles.textColor ?? "#111827",
        backgroundColor: config.globalStyles.backgroundColor ?? "#ffffff",
        lineHeight: config.globalStyles.lineHeight ?? 1.3,
        width: "100%",
        minHeight: "100%",
        padding: `${40 * scale}pt`,
        boxSizing: "border-box",
      }}
    >
      {/* Full-width sections first (e.g. headers spanning both columns) */}
      {fullSections.map(({ node }, i) => renderHtmlNode(node, i, scale))}

      {/* Two-column or single-column body */}
      {isTwoColumn ? (
        <div style={{ display: "flex", gap: `${gap * scale}px` }}>
          <div style={{ width: `${leftPct}%`, flexShrink: 0 }}>
            {leftSections.map(({ node }, i) => renderHtmlNode(node, i, scale))}
          </div>
          <div style={{ width: `${rightPct}%`, flexShrink: 0 }}>
            {rightSections.map(({ node }, i) => renderHtmlNode(node, i, scale))}
          </div>
        </div>
      ) : (
        <div>
          {[...leftSections, ...rightSections]
            .sort((a, b) => a.order - b.order)
            .map(({ node }, i) => renderHtmlNode(node, i, scale))}
        </div>
      )}
    </div>
  );
}
