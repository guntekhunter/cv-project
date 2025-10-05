// scripts/generateVfs.js
const fs = require("fs");
const path = require("path");

// List OpenSans fonts that you want to embed
const fonts = [
  {
    name: "OpenSans-Regular.ttf",
    file: path.resolve(process.cwd(), "fonts/OpenSans-Regular.ttf"),
  },
  {
    name: "OpenSans-Bold.ttf",
    file: path.resolve(process.cwd(), "fonts/OpenSans-Bold.ttf"),
  },
  {
    name: "OpenSans-Italic.ttf",
    file: path.resolve(process.cwd(), "fonts/OpenSans-Italic.ttf"),
  },
  {
    name: "OpenSans-BoldItalic.ttf",
    file: path.resolve(process.cwd(), "fonts/OpenSans-BoldItalic.ttf"),
  },
];

// Output file to /lib/openSansVfs.ts
const outputPath = path.resolve(__dirname, "../../lib/openSansVfs.ts");

const vfs = {};
fonts.forEach((font) => {
  if (fs.existsSync(font.file)) {
    const data = fs.readFileSync(font.file);
    vfs[font.name] = data.toString("base64");
    console.log(`✅ Converted ${font.file}`);
  } else {
    console.warn(`⚠️ File not found: ${font.file}`);
  }
});

// Write to TypeScript file
const tsContent = `export const vfs = ${JSON.stringify(vfs, null, 2)};`;

fs.writeFileSync(outputPath, tsContent);
console.log(`🎉 Generated VFS at ${outputPath}`);
