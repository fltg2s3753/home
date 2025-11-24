const mongoose = require("mongoose");

const Schema = mongoose.Schema;
const bcrypt = require("bcryptjs");

const userSchema = new Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      // required: true,
    },
  },
  { timestamps: true }
);

userSchema.pre("save", async function (next) {
  if (this.isModified("password")) {
    this.password = await bcrypt.hash(this.password, 12);
  }
  return next();
});

// userSchema.methods.setPassword = async function (password) {
//   try {
//     const hashPass = await bcrypt.hash(password, 12);
//     this.password = hashPass;
//     return this.save();
//   } catch (err) {
//     console.log(err);
//     next(err);
//   }
// };

userSchema.methods.verifyPassword = async function (password) {
  try {
    return await bcrypt.compare(password, this.password);
  } catch (err) {
    console.log(err);
    next(err);
  }
};

module.exports = mongoose.model("User", userSchema);
