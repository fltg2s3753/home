const Status = require("../models/status");
const Parcel = require("../models/parcel");
const { validationResult } = require("express-validator");
const sendEmail = require("../services/email/sendEmail");

exports.getStatus = async (req, res, next) => {
  try {
    const status = await Status.find();

    if (!status) {
      const error = new Error("NOT_FOUND");
      error.statusCode = 404;
      throw error;
    }
    res.status(200).json({ status, message: "FETCHED" });
  } catch (err) {
    if (!err.statusCode) err.statusCode = 500;
    next(err);
  }
};

exports.getParcelStatus = async (req, res, next) => {
  try {
    const parcelId = req.params.parcelId;
    const status = await Status.find({ parcel: parcelId });
    res.status(200).json({ status, message: "FETCHED" });
  } catch (err) {
    if (!err.statusCode) err.statusCode = 500;
    next(err);
  }
};

exports.createStatus = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log(errors);
      const error = new Error("Fill all fields correctly");
      error.statusCode = 422;
      throw error;
    }

    const parcel = await Parcel.findById(req.body.parcel);

    if (!parcel) {
      const error = new Error("NOT_FOUND");
      error.statusCode = 404;
      throw error;
    }

    let isFirstStatus = false;
    if (!parcel.currentStatus) {
      isFirstStatus = true;
      sendEmail(
        parcel.reciever.email,
        "Your parcel is on it's way",
        "waybill",
        parcel.toObject()
      );
    }

    const status = new Status(req.body);
    await status.save();

    const parcelId = status.parcel;
    const currentStatus = await Status.findOne({ parcel: parcelId }).sort({
      date: -1,
    });
    parcel.currentStatus = currentStatus._id;

    await parcel.save();

    if (!isFirstStatus) {
      const parcel = await Parcel.findById(req.body.parcel).populate(
        "currentStatus",
        "name"
      );
      sendEmail(
        parcel.reciever.email,
        "Shipment Status Updated",
        "status",
        parcel.toObject()
      );
    }

    res.status(201).json({ status, message: "CREATED_SUCCESSFULLY" });
  } catch (err) {
    if (!err.statusCode) err.statusCode = 500;
    next(err);
  }
};

exports.updateStatus = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log(errors);
      const error = new Error("Fill all fields correctly");
      error.statusCode = 422;
      throw error;
    }

    const status = await Status.findById(req.params.statusId);
    const parcel = await Parcel.findById(req.body.parcel);

    if (!parcel || !status) {
      const error = new Error("NOT_FOUND");
      error.statusCode = 404;
      throw error;
    }

    status.parcel = req.body.parcel;
    status.color = req.body.color;
    status.date = req.body.date;
    status.message = req.body.message;
    status.location = req.body.location;
    status.name = req.body.name;
    status.type = req.body.type;

    await status.save();

    const parcelId = status.parcel;

    const currentStatus = await Status.findOne({ parcel: parcelId }).sort({
      date: -1,
    });
    parcel.currentStatus = currentStatus._id;

    await parcel.save();

    res.status(201).json({ status, message: "UPDATED_SUCCESSFULLY" });
  } catch (err) {
    if (!err.statusCode) err.statusCode = 500;
    next(err);
  }
};

exports.deleteStatus = async (req, res, next) => {
  try {
    const statusId = req.params.statusId;

    const status = await Status.findById(statusId);

    if (!status) {
      const error = new Error("NOT_FOUND");
      error.statusCode = 404;
      throw error;
    }

    await status.delete();

    const parcelId = status.parcel;

    const parcel = await Parcel.findById(parcelId);
    const currentStatus = await Status.findOne({ parcel: parcelId }).sort({
      date: -1,
    });

    parcel.currentStatus = currentStatus?._id;

    await parcel.save();

    res.status(200).json({ status, message: "DELETED_SUCCESSFULLY" });
  } catch (err) {
    if (!err.statusCode) err.statusCode = 500;
    next(err);
  }
};
