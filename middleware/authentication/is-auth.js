const jwt = require("jsonwebtoken");
const User = require("../../models/user");

module.exports = async (req, res, next) => {
  try {
    const authHeader = req.get("Authorization");
    if (!authHeader) {
      const error = new Error("NOT_AUTHENTICATED");
      error.statusCode = 401;
      throw error;
    }

    const token = authHeader.split(" ")[1];
    const decodeToken = jwt.verify(token, process.env.SECRETE);

    if (!decodeToken) {
      const error = new Error("NOT_AUTHENTICATED");
      error.statusCode = 401;
      throw error;
    }

    const userId = decodeToken.userId;
    const user = await User.findById(userId);

    if (!user) {
      const error = new Error("NOT_AUTHENTICATED");
      error.statusCode = 401;
      throw error;
    }

    req.user = user;

    next();
  } catch (err) {
    if (!err.statusCode) {
      err.statusCode = 500;
    }
    next(err);
  }
};
