import { ElementStyles } from "./template";

export type RenderNode =
  | { type: "stack"; children: RenderNode[]; styles?: ElementStyles }
  | { type: "row"; children: RenderNode[]; widths?: (string | number)[]; columnGap?: number; styles?: ElementStyles }
  | { type: "text"; text: string | RenderNode[]; styles?: ElementStyles }
  | { type: "line"; color?: string; thickness?: number; margin?: [number, number, number, number] }
  | { type: "list"; items: (string | RenderNode)[]; listType: "bullet" | "ordered"; styles?: ElementStyles }
  | { type: "image"; src: string; width?: number; height?: number; borderRadius?: number; styles?: ElementStyles };
