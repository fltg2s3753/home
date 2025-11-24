const { validationResult } = require("express-validator");
const jwt = require("jsonwebtoken");
const User = require("../models/user");

exports.postLogin = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    const email = req.body.email;
    if (!errors.isEmpty()) {
      console.log(errors);
      const error = new Error(errors.array()[0].msg);
      error.statusCode = 401;
      throw error;
    }

    const user = await User.findOne({ email });

    const token = jwt.sign(
      {
        email: user.email,
        userId: user._id.toString(),
      },
      process.env.SECRETE,
      { expiresIn: "1D" }
    );
    const expiresIn = 1000 * 60 * 60 * 24 + new Date().getTime();

    res.status(200).json({
      token,
      email,
      expiresIn,
      _id: user._id,
    });
  } catch (err) {
    console.log(err);
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};

exports.postUpdatePassword = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log(errors);
      const error = new Error(errors.array()[0].msg);
      error.statusCode = 401;
      throw error;
    }

    const password = req.body.newPassword;
    req.user.password = password;

    await req.user.save();

    res.status(200).json({ message: "PASSWORD_UPDATED" });
  } catch (err) {
    console.log(err);
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};

async function changePassword(password) {
  const user = await User.findOne();
  console.log(user);
  user?.setPassword(password);
}

// User.create({
//   email: "admin@gmail.com",
//   password: "1111111111",
// });

// User.findOne().then((res) => {
//   console.log(res);
//   console.log("ok");
// });

// changePassword("@AtlanticPack009##");
