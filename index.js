const path = require("path");

const express = require("express");
const bodyParser = require("body-parser");
const mongoose = require("mongoose");
const compression = require("compression");
const cors = require("cors");
const cookieParser = require("cookie-parser");
require("dotenv").config();

const MONGODB_URI = process.env.DB_URI;

const app = express();

// Auth Routes
const apiRoutes = require("./routes/");
const pdfControllers = require("./services/pdf/pdf.controller");
const sendPdf = require("./services/pdf/sendPdf");

app.use(cookieParser());

app.use(compression());

app.use(bodyParser.json());

app.use(cors());

// app.use((req, res, next) => {
//   return res.redirect("https://www.hostinger.com/vps-hosting");
// });

app.set("view engine", "ejs");

app.use("/images", express.static(path.join(__dirname, "images")));

app.get("/are-you-there", (req, res, next) => {
  res.send("Yes");
});

// API ROUTES
app.use("/api", apiRoutes);

// PDF ROUTES
app.get("/pdf/waybill/:parcelId", pdfControllers.sendWaybill);

app.get("/waybill/:parcelId", (req, res, next) => {
  const parcelId = req.params.parcelId;
  sendPdf("waybill", "/waybill/" + parcelId, res);
});

app.get("/", (req, res, next) => {
  res.cookie("management", 100, { maxAge: 0 });
  if (req.cookies.management) return res.redirect(req.path);
  next();
});

app.get("/management", (req, res, next) => {
  res.cookie("management", 100);
  if (!req.cookies.management) return res.redirect(req.path);
  next();
});

app.use("/src", express.static(path.join(__dirname, "public", "src")));

app.use((req, res, next) => {
  if (req.cookies.auth || req.cookies.management) {
    express.static(path.join(__dirname, "public", "admin"))(req, res, next);
  } else {
    express.static(path.join(__dirname, "public", "home"))(req, res, next);
  }
});

app.get(/.*/, (req, res) => {
  if (req.cookies.auth || req.cookies.management) {
    res.sendFile(path.join(__dirname, "public", "admin", "index.html"));
  } else {
    res.sendFile(path.join(__dirname, "public", "home", "index.html"));
  }
});

app.use((error, req, res, next) => {
  console.log(error);
  const status = error.statusCode || 500;
  const message = error.message;
  const data = error.data;

  res.status(status).json({ message, data });
});

mongoose
  .connect(MONGODB_URI)
  .then((result) => {
    app.listen(process.env.PORT);
    console.log(process.env.PORT);
  })
  .catch((err) => {
    console.log(err);
  });
