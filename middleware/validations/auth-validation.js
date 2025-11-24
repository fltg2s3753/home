const User = require("../../models/user");
const { isValidEmail } = require("./validations");

exports.isValidPassword = (para) => {
  return para.trim().isLength({ min: 6 }).escape();
};

exports.isRegisterConfirmPassword = (para) => {
  return this.isValidPassword(para).custom((value, { req }) => {
    if (value !== req.body.password) throw new Error("PASSWORD_NOT_MATCH");
    return true;
  });
};

exports.isUpdateConfirmPassword = (para) => {
  return this.isValidPassword(para).custom((value, { req }) => {
    if (value !== req.body.newPassword) throw new Error("PASSWORD_NOT_MATCH");
    return true;
  });
};

exports.isCorrectPassword = (para) => {
  return this.isValidPassword(para).custom(async (value, { req }) => {
    const password = value;
    const doMatch = await req.user.verifyPassword(password);
    if (!doMatch) return Promise.reject("INCORRECT_PASSWORD");
    return true;
  });
};

exports.isValidLoginPassword = (para) => {
  return this.isValidPassword(para).custom(async (value, { req }) => {
    const email = req.body.email;
    const password = value;

    const user = await User.findOne({ email });
    if (!user) return Promise.reject("USER_NOT_FOUND");

    const doMatch = await user.verifyPassword(password);
    if (!doMatch) return Promise.reject("INCORRECT_PASSWORD");
    if (user.status === "suspended") throw new Error("USER_SUSPENDED");
    return true;
  });
};

exports.isValidRegisterEmail = (para) => {
  return isValidEmail(para).custom(async (value, { req }) => {
    const userId = req.userId ? req.user._id : undefined;
    const user = !mongoose.Types.ObjectId.isValid(userId)
      ? await User.findOne({ email: value })
      : await User.findOne({ email: value, _id: { $ne: userId } });
    if (user) return Promise.reject("EMAIL_ALREADY_EXIST");
    return true;
  });
};

exports.isValidLoginEmail = (para) => {
  return isValidEmail(para).custom(async (value, { req }) => {
    const user = await User.findOne({ email: value });
    if (!user) return Promise.reject("USER_NOT_FOUND");
    return true;
  });
};
