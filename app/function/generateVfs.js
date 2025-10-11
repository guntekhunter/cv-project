const fs = require("fs");
const path = require("path");

// Define multiple font families you want to include
const fontFamilies = {
  OpenSans: [
    "OpenSans-Regular.ttf",
    "OpenSans-Bold.ttf",
    "OpenSans-Italic.ttf",
    "OpenSans-BoldItalic.ttf",
  ],
  TimesNewRoman: ["times.ttf", "timesbd.ttf", "timesbi.ttf", "timesi.ttf"],
};

// Folder where fonts are stored
const fontsDir = path.resolve(process.cwd(), "fonts");

// Output file
const outputPath = path.resolve(__dirname, "../../lib/combinedVfs.js");

// Create vfs object
const vfs = {};

// Loop through all font families
Object.entries(fontFamilies).forEach(([familyName, fontFiles]) => {
  fontFiles.forEach((fileName) => {
    const fontPath = path.join(fontsDir, fileName);
    if (fs.existsSync(fontPath)) {
      const data = fs.readFileSync(fontPath);
      vfs[fileName] = data.toString("base64");
      console.log(`✅ Converted ${fileName} for ${familyName}`);
    } else {
      console.warn(`⚠️ Missing: ${fileName}`);
    }
  });
});

// Write to TypeScript file
const tsContent = `export const vfs = ${JSON.stringify(vfs, null, 2)};`;

fs.writeFileSync(outputPath, tsContent);
console.log(`🎉 Combined VFS generated at ${outputPath}`);
