const path = require("path");
const rootDir = require("./util/path");

const siteUrl = "https://fleetgo22shipping.com";
const frontEndUrl = "https://fleetgo22shipping.com";

module.exports = {
  name: "Fleet Go2 Shipping",
  url: siteUrl,
  frontEndUrl: frontEndUrl,
  imageHost: process.env.IMAGE_HOST,
  uploadFolder: path.join(rootDir, "images"),
};
