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

function wrapInPdfTable(styles: ElementStyles, innerContent: PdfContent): PdfContent {
  const hasBorder = styles.borderWidth && styles.borderWidth.some(w => w > 0);
  const hasPadding = styles.padding && styles.padding.some(p => p > 0);
  const hasBg = !!styles.backgroundColor;

  if (!hasBorder && !hasPadding && !hasBg) {
    return innerContent;
  }

  const borderW = styles.borderWidth || [0, 0, 0, 0];
  const borderColor = styles.borderColor || "#000000";
  const padding = styles.padding || [0, 0, 0, 0];

  const tableCell: PdfContent = {
    ...innerContent,
  };

  if (hasBg) {
    tableCell.fillColor = styles.backgroundColor;
  }

  const tableObj: PdfContent = {
    table: {
      widths: ["*"],
      body: [[tableCell]]
    },
    layout: {
      hLineWidth: (i: number) => {
        if (i === 0) return borderW[0];
        if (i === 1) return borderW[2];
        return 0;
      },
      vLineWidth: (i: number) => {
        if (i === 0) return borderW[3];
        if (i === 1) return borderW[1];
        return 0;
      },
      hLineColor: () => borderColor,
      vLineColor: () => borderColor,
      paddingTop: () => padding[0],
      paddingRight: () => padding[1],
      paddingBottom: () => padding[2],
      paddingLeft: () => padding[3],
    },
  };

  if (styles.margin) {
    const [t, r, b, l] = styles.margin;
    tableObj.margin = [l, t, r, b];
    delete tableCell.margin;
  }

  return tableObj;
}

// ─── Node Converter ─────────────────────────────────────────────────────────

export function renderPdfNode(node: RenderNode): PdfContent {
  let content: PdfContent;

  switch (node.type) {
    case "stack": {
      content = {
        stack: node.children.map(renderPdfNode),
        ...toPdfStyle(node.styles),
      };
      break;
    }

    case "row": {
      const widths = node.widths || node.children.map(() => "*");
      content = {
        columns: node.children.map((child, i) => ({
          width: widths[i] ?? "*",
          ...renderPdfNode(child),
        })),
        columnGap: node.columnGap ?? 0,
        ...toPdfStyle(node.styles),
      };
      break;
    }

    case "text": {
      if (typeof node.text === "string") {
        content = {
          text: node.text,
          ...toPdfStyle(node.styles),
        };
      } else {
        content = {
          text: (node.text as RenderNode[]).map(renderPdfNode),
          ...toPdfStyle(node.styles),
        };
      }
      break;
    }

    case "line": {
      const margin = node.margin ?? [4, 0, 4, 0];
      content = {
        canvas: [
          {
            type: "line",
            x1: 0,
            y1: 0,
            x2: 515,
            y2: 0,
            lineWidth: node.thickness ?? 1,
            lineColor: node.color ?? "#D1D5DB",
          },
        ],
        margin: [margin[3], margin[0], margin[1], margin[2]],
      };
      break;
    }

    case "list": {
      const itemsKey = node.listType === "ordered" ? "ol" : "ul";
      content = {
        [itemsKey]: node.items.map((item) =>
          typeof item === "string" ? item : renderPdfNode(item)
        ),
        ...toPdfStyle(node.styles),
      };
      break;
    }

    case "image": {
      content = {
        image: node.src,
        width: node.width ?? 80,
        height: node.height ?? 80,
        ...toPdfStyle(node.styles),
      };
      break;
    }

    default:
      content = {};
  }

 if ("styles" in node && node.styles) {
  content = wrapInPdfTable(node.styles, content);
}

  return content;
}
