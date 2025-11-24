const express = require("express");
const isAuth = require("../middleware/authentication/is-auth");
const statusController = require("../controllers/status.controller");
const { isString } = require("../middleware/validations");
const { body } = require("express-validator");
const { checkComparism } = require("../middleware/validations/validations");

const router = express.Router();

router.get("/status", isAuth, statusController.getStatus);

router.get("/parcels/:parcelId/status", statusController.getParcelStatus);

router.post(
  "/status/create",
  isAuth,
  [
    isString(body("location")),
    isString(body("name")),
    isString(body("color")),
    isString(body("message")),
    isString(body("parcel")),
    body("date", "INVALID_DATE").toDate().notEmpty(),
    checkComparism(body("type"), ["options", "custom"]),
  ],
  statusController.createStatus
);

router.put(
  "/status/edit/:statusId",
  isAuth,
  [
    isString(body("location")),
    isString(body("name")),
    isString(body("color")),
    isString(body("message")),
    isString(body("parcel")),
    body("date", "INVALID_DATE").toDate().notEmpty(),
    checkComparism(body("type"), ["options", "custom"]),
  ],
  statusController.updateStatus
);

router.delete(
  "/status/delete/:statusId",
  isAuth,
  statusController.deleteStatus
);

module.exports = router;
