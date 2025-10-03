// scripts/generateVfs.js
const fs = require("fs");
const path = require("path");

// list font yang mau kamu convert
const fonts = [
  {
    name: "TimesNewRoman.ttf",
    file: path.resolve(process.cwd(), "fonts/times.ttf"),
  },
  {
    name: "TimesNewRoman-Bold.ttf",
    file: path.resolve(process.cwd(), "fonts/timesbd.ttf"),
  },
  {
    name: "TimesNewRoman-Italic.ttf",
    file: path.resolve(process.cwd(), "fonts/timesi.ttf"),
  },
  {
    name: "TimesNewRoman-BoldItalic.ttf",
    file: path.resolve(process.cwd(), "fonts/timesbi.ttf"),
  },
];

// hasil file akan disimpan di /lib/timesVfs.ts
const outputPath = path.resolve(__dirname, "../../lib/timesVfs.ts");

const vfs = {};
fonts.forEach((font) => {
  const filePath = path.resolve(__dirname, "..", font.file);
  if (fs.existsSync(filePath)) {
    const data = fs.readFileSync(filePath);
    vfs[font.name] = data.toString("base64");
    console.log(`✅ Converted ${font.file}`);
  } else {
    console.warn(`⚠️ File not found: ${font.file}`);
  }
});

// bungkus ke format typescript
const tsContent = `export const vfs = ${JSON.stringify(vfs, null, 2)};`;

fs.writeFileSync(outputPath, tsContent);
console.log(`🎉 Generated VFS at ${outputPath}`);
