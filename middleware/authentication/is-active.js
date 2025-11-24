module.exports = (req, res, next) => {
  if (req.user.status === "active") return next();
  const error = new Error("NOT_AUTHENTICATED");
  error.statusCode = 401;
  next(error);
};
