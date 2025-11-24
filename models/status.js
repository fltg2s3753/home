const mongoose = require("mongoose");

const Schema = mongoose.Schema;

const statusSchema = new Schema({
  name: {
    type: String,
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  location: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  color: {
    type: String,
    required: true,
  },
  type: {
    type: String,
    required: true,
  },
  parcel: {
    ref: "Parcel",
    type: Schema.Types.ObjectId,
    required: true,
  },
});

module.exports = mongoose.model("Status", statusSchema);
