"use client";
import React from "react";
import { RenderNode } from "@/types/render-model";
import { ElementStyles } from "@/types/template";

// ─── Style Conversion Helpers ────────────────────────────────────────────────

function toCssStyle(styles?: ElementStyles): React.CSSProperties {
  if (!styles) return {};
  const css: React.CSSProperties = {};

  if (styles.textColor) css.color = styles.textColor;
  if (styles.backgroundColor) css.backgroundColor = styles.backgroundColor;
  if (styles.fontFamily) css.fontFamily = styles.fontFamily;
  if (styles.fontSize) css.fontSize = `${styles.fontSize}pt`;
  if (styles.bold) css.fontWeight = "bold";
  if (styles.italics) css.fontStyle = "italic";
  if (styles.alignment) css.textAlign = styles.alignment;
  if (styles.lineHeight) css.lineHeight = styles.lineHeight;
  if (styles.letterSpacing) css.letterSpacing = `${styles.letterSpacing}px`;
  if (styles.borderRadius) css.borderRadius = `${styles.borderRadius}px`;

  if (styles.margin) {
    const [t, r, b, l] = styles.margin;
    css.margin = `${t}px ${r}px ${b}px ${l}px`;
  }
  if (styles.padding) {
    const [t, r, b, l] = styles.padding;
    css.padding = `${t}px ${r}px ${b}px ${l}px`;
  }
  if (styles.borderWidth) {
    const [t, r, b, l] = styles.borderWidth;
    const color = styles.borderColor || "#000000";
    css.borderStyle = "solid";
    css.borderColor = color;
    css.borderWidth = `${t}px ${r}px ${b}px ${l}px`;
  }

  return css;
}

// ─── Node Renderer ─────────────────────────────────────────────────────────

export function renderHtmlNode(node: RenderNode, key?: number): React.ReactNode {
  switch (node.type) {
    case "stack": {
      return (
        <div key={key} style={toCssStyle(node.styles)}>
          {node.children.map((child, i) => renderHtmlNode(child, i))}
        </div>
      );
    }

    case "row": {
      const widths = node.widths || [];
      return (
        <div
          key={key}
          style={{
            display: "flex",
            gap: node.columnGap ? `${node.columnGap}px` : undefined,
            ...toCssStyle(node.styles),
          }}
        >
          {node.children.map((child, i) => (
            <div
              key={i}
              style={{
                flexShrink: 0,
                width: widths[i]
                  ? typeof widths[i] === "number"
                    ? `${widths[i]}px`
                    : widths[i]
                  : "auto",
              }}
            >
              {renderHtmlNode(child, i)}
            </div>
          ))}
        </div>
      );
    }

    case "text": {
      if (typeof node.text === "string") {
        return (
          <span key={key} style={toCssStyle(node.styles)}>
            {node.text}
          </span>
        );
      }
      // Nested RenderNode[] for inline mixed styles
      if (Array.isArray(node.text)) {
        return (
          <span key={key} style={toCssStyle(node.styles)}>
            {(node.text as RenderNode[]).map((child, i) =>
              renderHtmlNode(child, i)
            )}
          </span>
        );
      }
      // Fallback: coerce to string (handles numbers, booleans, etc.)
      if (node.text != null) {
        return (
          <span key={key} style={toCssStyle(node.styles)}>
            {String(node.text)}
          </span>
        );
      }
      return null;
    }

    case "line": {
      return (
        <hr
          key={key}
          style={{
            borderColor: node.color || "#D1D5DB",
            borderWidth: node.thickness ? `${node.thickness}px` : "1px",
            borderStyle: "solid",
            margin: node.margin
              ? `${node.margin[0]}px ${node.margin[1]}px ${node.margin[2]}px ${node.margin[3]}px`
              : "4px 0",
          }}
        />
      );
    }

    case "list": {
      const Tag = node.listType === "ordered" ? "ol" : "ul";
      return (
        <Tag
          key={key}
          style={{ paddingLeft: "1.25rem", ...toCssStyle(node.styles) }}
        >
          {node.items.map((item, i) =>
            typeof item === "string" ? (
              <li key={i}>{item}</li>
            ) : (
              <li key={i}>{renderHtmlNode(item, i)}</li>
            )
          )}
        </Tag>
      );
    }

    case "image": {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={key}
          src={node.src}
          alt="cv-image"
          style={{
            width: node.width ? `${node.width}px` : "auto",
            height: node.height ? `${node.height}px` : "auto",
            borderRadius: node.borderRadius ? `${node.borderRadius}px` : undefined,
            objectFit: "cover",
            ...toCssStyle(node.styles),
          }}
        />
      );
    }

    default:
      return null;
  }
}
