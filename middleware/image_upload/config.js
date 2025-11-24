const path = require("path");
const rootDir = require("../../util/path");

const publicFolder = "images";
module.exports = {
  uploadTo: publicFolder,
  uploadFolder: path.join(rootDir, publicFolder),
  // Configure only
  externalHosting: true,
  imageHost: process.env.IMAGE_HOST,
  folderAsTemp: false,
  maxSize: 10485760,
  sizes: [
    { path: "original", width: null, height: null },
    { path: "large", width: 600, height: 400 },
    { path: "medium", width: 290, height: 195 },
    { path: "small", width: 150, height: 100 },
    { path: "profile", width: 80, height: 80 },
    { path: "icon", width: 64, height: 64 },
  ],
  imageFit: "cover",
  backgroundColor: { r: 255, g: 255, b: 255 },
};
