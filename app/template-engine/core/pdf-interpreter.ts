import { RenderNode } from "@/types/render-model";
import { ElementStyles } from "@/types/template";

// ─── PDFMake Type Shims ─────────────────────────────────────────────────────
// We use loose objects to stay decoupled from pdfmake's internal typedefs
type PdfContent = Record<string, unknown>;

// ─── Style Conversion Helpers ─────────────────────────────────────────────

function toPdfStyle(styles?: ElementStyles): PdfContent {
  if (!styles) return {};
  const out: PdfContent = {};

  if (styles.textColor) out.color = styles.textColor;
  if (styles.backgroundColor) out.fillColor = styles.backgroundColor;
  if (styles.fontFamily) out.font = styles.fontFamily;
  if (styles.fontSize) out.fontSize = styles.fontSize;
  if (styles.bold) out.bold = true;
  if (styles.italics) out.italics = true;
  if (styles.alignment) out.alignment = styles.alignment;
  if (styles.lineHeight) out.lineHeight = styles.lineHeight;
  if (styles.letterSpacing) out.characterSpacing = styles.letterSpacing;

  if (styles.margin) {
    const [t, r, b, l] = styles.margin;
    out.margin = [l, t, r, b]; // PDFMake margin: [left, top, right, bottom]
  }

  return out;
}

// ─── Node Converter ─────────────────────────────────────────────────────────

export function renderPdfNode(node: RenderNode): PdfContent {
  switch (node.type) {
    case "stack": {
      return {
        stack: node.children.map(renderPdfNode),
        ...toPdfStyle(node.styles),
      };
    }

    case "row": {
      const widths = node.widths || node.children.map(() => "*");
      return {
        columns: node.children.map((child, i) => ({
          width: widths[i] ?? "*",
          ...renderPdfNode(child),
        })),
        columnGap: node.columnGap ?? 0,
        ...toPdfStyle(node.styles),
      };
    }

    case "text": {
      if (typeof node.text === "string") {
        return {
          text: node.text,
          ...toPdfStyle(node.styles),
        };
      }
      // Inline mixed text nodes (array of RenderNodes with their own styles)
      return {
        text: (node.text as RenderNode[]).map(renderPdfNode),
        ...toPdfStyle(node.styles),
      };
    }

    case "line": {
      const margin = node.margin ?? [4, 0, 4, 0];
      return {
        canvas: [
          {
            type: "line",
            x1: 0,
            y1: 0,
            x2: 515, // standard A4 content width minus margins
            y2: 0,
            lineWidth: node.thickness ?? 1,
            lineColor: node.color ?? "#D1D5DB",
          },
        ],
        margin: [margin[3], margin[0], margin[1], margin[2]], // [left, top, right, bottom]
      };
    }

    case "list": {
      const itemsKey = node.listType === "ordered" ? "ol" : "ul";
      return {
        [itemsKey]: node.items.map((item) =>
          typeof item === "string" ? item : renderPdfNode(item)
        ),
        ...toPdfStyle(node.styles),
      };
    }

    case "image": {
      return {
        image: node.src,
        width: node.width ?? 80,
        height: node.height ?? 80,
        ...toPdfStyle(node.styles),
      };
    }

    default:
      return {};
  }
}
