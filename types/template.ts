export interface ElementStyles {
  // Semantic color shortcuts used at the template / globalStyles level
  primaryColor?: string;      // Main brand/text color (e.g. "#111827")
  secondaryColor?: string;    // Secondary/muted color (e.g. "#4B5563")
  // Per-element color overrides
  textColor?: string;         // Hex format (e.g. "#1F2937")
  backgroundColor?: string;   // Hex format (e.g. "#F9FAFB")
  fontFamily?: string;        // "sans" | "serif" | "mono" | "TimesNewRoman"
  fontSize?: number;          // Base size in pt/px
  bold?: boolean;
  italics?: boolean;
  alignment?: "left" | "center" | "right" | "justify";
  margin?: [number, number, number, number];  // [top, right, bottom, left]
  padding?: [number, number, number, number]; // [top, right, bottom, left]
  borderWidth?: [number, number, number, number]; // [top, right, bottom, left]
  borderColor?: string;       // Hex format
  borderRadius?: number;      // Rounded corners px
  lineHeight?: number;        // Spacing factor (e.g. 1.2)
  letterSpacing?: number;     // Text spacing
}

export interface SectionConfig {
  id: string;                 // "header-name" | "summary" | "experience" etc.
  variant: string;            // Resolved through Variant Registry (e.g. "minimal")
  position: "left" | "right" | "full" | "absolute";
  order: number;
  visible: boolean;
  
  // Future layout parameters for drag & drop / layout adjustments
  gridArea?: {
    x: number;                // Column coordinate
    y: number;                // Row coordinate
    w: number;                // Column span width
    h: number;                // Row span height
  };
  
  absoluteLayout?: {
    top?: number | string;
    left?: number | string;
    width?: number | string;
    height?: number | string;
  };
  
  styles?: ElementStyles;     // Local section style overrides
}

export interface TemplateConfig {
  id: string;
  name: string;
  layout: {
    type: "single-column" | "two-column";
    leftWidth?: number;       // Column width ratio e.g. 60
    rightWidth?: number;      // Column width ratio e.g. 40
    columnGap?: number;
  };
  sections: SectionConfig[];
  globalStyles: ElementStyles; // Base fallback styles
}
