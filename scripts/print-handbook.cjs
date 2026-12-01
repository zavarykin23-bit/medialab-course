// Сборка PDF из печатного представления приложения (нужен Playwright).
const fs = require("node:fs/promises");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");

async function main() {
  const project = path.resolve(__dirname, "..");
  const output = path.join(project, "assets", "handbook", "MediaLab-handbook.pdf");
  const browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(path.join(project, "index.html")).href + "#/handbook/print");
    const chapters = page.locator(".hb-print-chapter");
    await chapters.first().waitFor();
    if (await chapters.count() !== 9) throw new Error("Печатное издание должно содержать девять глав.");
    await page.evaluate(() => document.fonts.ready);
    await fs.mkdir(path.dirname(output), { recursive: true });
    await page.pdf({ path: output, preferCSSPageSize: true, printBackground: true, outline: true, tagged: true });
    console.log(output);
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
