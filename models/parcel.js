const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const customer = new Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  phone: {
    type: String,
    required: true,
  },
  address: {
    type: String,
    required: true,
  },
});

const item = new Schema({
  id: {
    type: Number,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  quantity: {
    type: Number,
    required: true,
  },
  imageUrl: {
    type: String,
    required: true,
  },
});

const parcelSchema = new Schema(
  {
    trackingId: {
      type: String,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    currentStatus: {
      type: Schema.Types.ObjectId,
      ref: "Status",
    },
    sender: { type: customer, required: true },
    reciever: { type: customer, required: true },
    items: { type: [item], required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Parcel", parcelSchema);
