import { CVData } from "@/types/cv-data";
import { TemplateConfig } from "@/types/template";
import { RenderNode } from "@/types/render-model";
import { variantRegistry } from "./registry/VariantRegistry";
import { renderPdfNode } from "./core/pdf-interpreter";
import { createPdfMakeInstance } from "@/lib/createPdfMakeInstance";
import { makeCircularColorImage } from "@/app/function/imagePreprocessing";

// ─── Import compilers so they self-register into the VariantRegistry ────────
import "./core/compilers/headerCompiler";
import "./core/compilers/summaryCompiler";
import "./core/compilers/experienceCompiler";
import "./core/compilers/educationCompiler";
import "./core/compilers/skillsCompiler";
import "./core/compilers/organizationCompiler";

interface PDFRendererOptions {
  config: TemplateConfig;
  data: CVData;
  languange?: string;
  image?: string | null;
  fontFamily?: "OpenSans" | "TimesNewRoman";
  fileName?: string;
}

export async function generatePdfFromConfig({
  config,
  data,
  languange,
  image,
  fontFamily = "TimesNewRoman",
  fileName = "cv.pdf",
}: PDFRendererOptions): Promise<void> {
  const dataWithImage = { ...data, image: image ?? null };

  const visibleSections = config.sections
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  // Compile each section to AST node
  const compiledSections = visibleSections.map((section) => {
    const compiler = variantRegistry.getCompiler(section.id, section.variant);
    const node = compiler(
      dataWithImage as CVData & { image?: string | null },
      section,
      config.globalStyles,
      languange
    );
    return { position: section.position, order: section.order, node };
  });

  // Traverse AST and crop images to circle if borderRadius is specified
  const preprocessPdfNodes = async (node: RenderNode) => {
    if (node.type === "image" && node.borderRadius && node.borderRadius > 0) {
      if (node.src && node.src.startsWith("data:image")) {
        node.src = await makeCircularColorImage(node.src, node.width || 120);
      }
    }

    if ("children" in node && Array.isArray(node.children)) {
      for (const child of node.children) {
        await preprocessPdfNodes(child);
      }
    }
  };

  for (const item of compiledSections) {
    await preprocessPdfNodes(item.node);
  }

  const leftSections = compiledSections.filter((s) => s.position === "left");
  const rightSections = compiledSections.filter((s) => s.position === "right");
  const fullSections = compiledSections.filter((s) => s.position === "full");

  const isTwoColumn = config.layout.type === "two-column";
  const leftPct = (config.layout.leftWidth ?? 60) / 100;
  const rightPct = (config.layout.rightWidth ?? 40) / 100;
  const gap = config.layout.columnGap ?? 20;
  const pageWidth = 515; // A4 content width in points (595 - 40 margin each side)

  // Translate AST nodes into PDFMake content objects
  const fullContent = fullSections.map(({ node }) => renderPdfNode(node));

  let bodyContent: object[];
  if (isTwoColumn) {
    const leftCol = leftSections.map(({ node }) => renderPdfNode(node));
    const rightCol = rightSections.map(({ node }) => renderPdfNode(node));
    bodyContent = [
      {
        columns: [
          { stack: leftCol, width: Math.floor(pageWidth * leftPct) },
          { stack: rightCol, width: Math.floor(pageWidth * rightPct) },
        ],
        columnGap: gap,
      },
    ];
  } else {
    bodyContent = [...leftSections, ...rightSections]
      .sort((a, b) => a.order - b.order)
      .map(({ node }) => renderPdfNode(node));
  }

  const docDefinition = {
    pageSize: "A4",
    pageMargins: [40, 40, 40, 40],
    defaultStyle: {
      font: fontFamily,
      fontSize: config.globalStyles.fontSize ?? 10,
      lineHeight: config.globalStyles.lineHeight ?? 1.3,
      color: config.globalStyles.textColor ?? "#111827",
    },
    content: [...fullContent, ...bodyContent],
  };

  const pdfMake = createPdfMakeInstance(fontFamily);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  pdfMake.createPdf(docDefinition as any).download(fileName);
}
