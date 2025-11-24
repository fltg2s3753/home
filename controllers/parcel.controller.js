const { validationResult } = require("express-validator");
const deleteUpload = require("../middleware/image_upload/deleteUpload");
const Parcel = require("../models/parcel");
const Status = require("../models/status");

exports.getParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find();

    for (const parcel of parcels) {
      await parcel.populate("currentStatus", "name color");
    }

    res.status(200).json({ parcels, message: "FETCHED" });
  } catch (err) {
    if (!err.statusCode) err.statusCode = 500;
    next(err);
  }
};

exports.getParcel = async (req, res, next) => {
  try {
    const trackingId = req.params.trackingId;
    const parcel = await Parcel.findOne({ trackingId }).populate(
      "currentStatus",
      "name color location"
    );

    if (!parcel || !parcel.currentStatus) {
      const error = new Error("NOT_FOUND");
      error.statusCode = 404;
      throw error;
    }

    const status = await Status.find({ parcel: parcel._id }).sort({ date: 1 });

    if (!status) {
      const error = new Error("NOT_FOUND");
      error.statusCode = 404;
      throw error;
    }
    res.status(200).json({ parcel, status, message: "FETCHED" });
  } catch (err) {
    if (!err.statusCode) err.statusCode = 500;
    next(err);
  }
};

exports.createParcel = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log(errors);
      const error = new Error("Fill all fields correctly");
      error.statusCode = 422;
      throw error;
    }

    const trackingIdExit = await Parcel.findOne({
      trackingId: req.body.trackingId,
    });

    if (trackingIdExit) {
      JSON.parse(req.query.images).forEach((id) => {
        deleteUpload("items", req.body["image" + id][0].large.filename, [
          "large",
          "medium",
        ]);
      });

      const error = new Error("TRACKING_ID_EXIST");
      error.statusCode = 422;
      throw error;
    }

    const sender = {
      name: req.body.senderName,
      email: req.body.senderEmail,
      phone: req.body.senderPhone,
      address: req.body.senderAddress,
    };

    const reciever = {
      name: req.body.recieverName,
      email: req.body.recieverEmail,
      phone: req.body.recieverPhone,
      address: req.body.recieverAddress,
    };

    let items = JSON.parse(req.body.items);

    items = items.map((item, i) => {
      return {
        id: i + 1,
        name: item.name,
        quantity: item.quantity,
        imageUrl: req.body["image" + item.id][0].large.filename,
      };
    });

    const parcel = new Parcel({
      trackingId: req.body.trackingId,
      title: req.body.title,
      date: req.body.date,
      sender,
      reciever,
      items,
    });

    await parcel.save();

    res.status(201).json({ parcel, message: "CREATED_SUCCESSFULLY" });
  } catch (err) {
    if (!err.statusCode) err.statusCode = 500;
    next(err);
  }
};

exports.updateParcel = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log(errors);
      const error = new Error("Fill all fields correctly");
      error.statusCode = 422;
      throw error;
    }

    const parcelId = req.params.parcelId;

    const parcel = await Parcel.findById(parcelId);

    if (!parcel) {
      const error = new Error("NOT_FOUND");
      error.statusCode = 404;
      throw error;
    }

    const trackingIdExit = await Parcel.findOne({
      trackingId: req.body.trackingId,
      _id: { $ne: parcelId },
    });

    if (trackingIdExit) {
      JSON.parse(req.query.images).forEach((id) => {
        if (!req.body["image" + id]) return;
        deleteUpload("items", req.body["image" + id][0].large.filename, [
          "large",
          "medium",
          "profile",
        ]);
      });

      const error = new Error("TRACKING_ID_EXIST");
      error.statusCode = 422;
      throw error;
    }

    const sender = {
      name: req.body.senderName,
      email: req.body.senderEmail,
      phone: req.body.senderPhone,
      address: req.body.senderAddress,
    };

    const reciever = {
      name: req.body.recieverName,
      email: req.body.recieverEmail,
      phone: req.body.recieverPhone,
      address: req.body.recieverAddress,
    };

    const oldItems = parcel.items;

    let items = JSON.parse(req.body.items);

    items = items.map((item, i) => {
      const imageUrl = req.body["image" + item.id]
        ? req.body["image" + item.id][0].large.filename
        : oldItems[i].imageUrl;

      return {
        id: i + 1,
        name: item.name,
        quantity: item.quantity,
        imageUrl: imageUrl,
      };
    });

    oldItems.forEach((oldItem, i) => {
      const oldImage = oldItem.imageUrl;
      const imageExist = items.some((item) => item.imageUrl === oldImage);
      if (!imageExist) {
        deleteUpload("items", oldImage, ["large", "medium", "profile"]);
      }
    });

    parcel.trackingId = req.body.trackingId;
    parcel.title = req.body.title;
    parcel.date = req.body.date;
    parcel.sender = sender;
    parcel.reciever = reciever;
    parcel.items = items;

    await parcel.save();

    await parcel.populate("currentStatus", "name color");

    res.status(200).json({ parcel, message: "UPDATED_SUCCESSFULLY" });
  } catch (err) {
    if (!err.statusCode) err.statusCode = 500;
    next(err);
  }
};

exports.deleteParcel = async (req, res, next) => {
  try {
    const parcelId = req.params.parcelId;

    const parcel = await Parcel.findById(parcelId);

    if (!parcel) {
      const error = new Error("NOT_FOUND");
      error.statusCode = 404;
      throw error;
    }

    await parcel.delete();

    parcel.items.forEach((item, i) => {
      const imageUrl = item.imageUrl;
      deleteUpload("items", imageUrl, ["large", "medium", "profile"]);
    });

    await Status.deleteMany({ parcel: parcelId });

    res.status(200).json({ parcel, message: "DELETED_SUCCESSFULLY" });
  } catch (err) {
    if (!err.statusCode) err.statusCode = 500;
    next(err);
  }
};
