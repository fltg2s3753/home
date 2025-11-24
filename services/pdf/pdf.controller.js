const path = require("path");
const ejs = require("ejs");
const rootDir = require("../../util/path");
const config = require("./config");
const helpers = require("../../helpers");
const Parcel = require("../../models/parcel");

exports.sendWaybill = async (req, res, next) => {
  try {
    const parcelId = req.params.parcelId;
    const parcel = await Parcel.findById(parcelId);

    if (!parcel) {
      return res.send(".");
    }

    const body = await ejs.renderFile(
      path.join(rootDir, `views/pdf/waybill.ejs`),
      {
        logoUrl: config.logoUrl,
        siteUrl: config.url,
        formatDate: helpers.formatDate,
        ...parcel.toObject(),
      }
    );

    return res.send(body);
  } catch (err) {
    console.log(err);
    return res.send(".");
  }
};
