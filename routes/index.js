const express = require("express");

const router = express.Router();

const routes = [
  require("./auth.routes"),
  require("./parcel.routes"),
  require("./status.routes"),
];

router.use(routes);

module.exports = router;
