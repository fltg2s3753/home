const rootDir = require("../../util/path");
const path = require("path");
const fs = require("fs");
const { randomUUID } = require("crypto");
const config = require("./config");
const puppeteer = require("puppeteer");
const { writeFile } = require("fs");

module.exports = async (folder, url, res) => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();

  await page.goto(config.url + "/pdf" + url, {
    waitUntil: "networkidle0",
  });

  const pdf = await page.pdf({
    printBackground: true,
    format: "Letter",
  });

  await browser.close();

  const pdfName = folder + randomUUID() + ".pdf";

  const pdfPath = path.join(rootDir, "pdf", folder, pdfName);

  writeFile(pdfPath, pdf, {}, async (err) => {
    if (err) {
      return console.log(err);
    }

    const file = fs.createReadStream(pdfPath);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "inline; filename=" + folder + ".pdf");
    await file.pipe(res);
    fs.unlink(pdfPath, (err) => {
      if (err) console.log(err);
    });
    console.log("success!");
  });
};
