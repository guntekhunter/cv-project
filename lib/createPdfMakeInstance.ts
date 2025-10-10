import pdfMake from "pdfmake/build/pdfmake";
import { vfs } from "@/lib/combinedVfs";

export function createPdfMakeInstance(fontFamily: string) {
  pdfMake.vfs = vfs;

  pdfMake.fonts = {
    OpenSans: {
      normal: "OpenSans-Regular.ttf",
      bold: "OpenSans-Bold.ttf",
      italics: "OpenSans-Italic.ttf",
      bolditalics: "OpenSans-BoldItalic.ttf",
    },
    TimesNewRoman: {
      normal: "times.ttf",
      bold: "timesbd.ttf",
      italics: "timesi.ttf",
      bolditalics: "timesbi.ttf",
    },
  };

  return pdfMake;
}
