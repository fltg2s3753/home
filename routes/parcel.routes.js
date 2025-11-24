const express = require("express");
const { body, query } = require("express-validator");
const parcelController = require("../controllers/parcel.controller");
const isAuth = require("../middleware/authentication/is-auth");
const { isString } = require("../middleware/validations");
const {
  imageUploader,
  imageResizer,
} = require("../middleware/image_upload/imageUpload");

const imageFields = [];
const imageFolders = [];
const imageNames = [];

const router = express.Router();

router.get("/parcels", isAuth, parcelController.getParcels);

router.get("/parcels/:trackingId", parcelController.getParcel);

router.post(
  "/parcel/create",
  isAuth,
  [
    query("images").custom((value) => {
      const ids = JSON.parse(value);
      ids.forEach((id) => {
        imageFields.push({ name: "image" + id, maxCount: 1 });
        imageFolders.push("items");
        imageNames.push("image" + id);
      });
      return true;
    }),
  ],
  imageUploader(imageFields),
  [
    isString(body("trackingId")),
    isString(body("title")),
    isString(body("senderName")),
    isString(body("senderEmail")),
    isString(body("senderPhone")),
    isString(body("senderAddress")),
    isString(body("recieverName")),
    isString(body("recieverEmail")),
    isString(body("recieverPhone")),
    isString(body("recieverAddress")),
    body("date", "INVALID_DATE").toDate().notEmpty(),
    body("items", "INVALID_ITEMS").isJSON(),
    body().custom((_, { req }) => {
      const items = JSON.parse(req.body.items);

      let itemName, itemQuantity;
      items.forEach((item) => {
        if (!item.name) itemName = "ITEM_NAME_REQUIRED";
        if (!item.quantity || +item.quantity < 1)
          itemQuantity = "ITEM_QUANTITY_REQUIRED";
      });

      if (itemName) throw new Error(itemName);
      if (itemQuantity) throw new Error(itemQuantity);

      return true;
    }),
  ],
  imageResizer(imageFolders, imageNames, ["large", "medium", "profile"], true),
  parcelController.createParcel
);

router.put(
  "/parcel/update/:parcelId",
  isAuth,
  [
    query("images").custom((value) => {
      const ids = JSON.parse(value);
      ids.forEach((id) => {
        imageFields.push({ name: "image" + id, maxCount: 1 });
        imageFolders.push("items");
        imageNames.push("image" + id);
      });
      return true;
    }),
  ],
  imageUploader(imageFields),
  [
    isString(body("trackingId")),
    isString(body("title")),
    isString(body("senderName")),
    isString(body("senderEmail")),
    isString(body("senderPhone")),
    isString(body("senderAddress")),
    isString(body("recieverName")),
    isString(body("recieverEmail")),
    isString(body("recieverPhone")),
    isString(body("recieverAddress")),
    body("date", "INVALID_DATE").toDate().notEmpty(),
    body("items", "INVALID_ITEMS").isJSON(),
    body().custom((_, { req }) => {
      const items = JSON.parse(req.body.items);

      if (!items.length) throw new Error("INVALID_ITEMS");

      let itemName, itemQuantity;
      items.forEach((item) => {
        if (!item.name) itemName = "ITEM_NAME_REQUIRED";
        if (!item.quantity || +item.quantity < 1)
          itemQuantity = "ITEM_QUANTITY_REQUIRED";
      });

      if (itemName) throw new Error(itemName);
      if (itemQuantity) throw new Error(itemQuantity);

      return true;
    }),
  ],
  imageResizer(imageFolders, imageNames, ["large", "medium", "profile"], true),
  parcelController.updateParcel
);

router.delete(
  "/parcel/delete/:parcelId",
  isAuth,
  parcelController.deleteParcel
);

module.exports = router;
