const express = require("express");
const { body, param } = require("express-validator");

const router = express.Router();

const authController = require("../controllers/auth.controller");
const isAuth = require("../middleware/authentication/is-auth");
const {
  isValidLoginEmail,
  isValidLoginPassword,
  isCorrectPassword,
  isValidPassword,
  isUpdateConfirmPassword,
} = require("../middleware/validations/auth-validation");

// router.get("/", async (req, res, next) => {
//   res.json({ name: "John" });
// });

router.post(
  "/login",
  [
    isValidLoginEmail(body("email", "USER_NOT_FOUND")),
    isValidLoginPassword(body("password", "INCORRECT_PASSWORD")),
  ],
  authController.postLogin
);

router.post(
  "/update-password",
  isAuth,
  [
    isCorrectPassword(body("password", "INCORRECT_PASSWORD")),
    isValidPassword(body("newPassword", "INVALID_PASSWORD")),
    isUpdateConfirmPassword(body("confirmPassword", "PASSWORD_NOT_MATCH")),
  ],
  authController.postUpdatePassword
);

module.exports = router;
