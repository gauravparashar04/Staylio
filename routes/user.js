const express = require("express");
const router = express.Router();
const User = require("../models/user");
const wrapAsync = require("../utils/wrapAsync");
const passport = require("passport");
const { savedRedirectUrl } = require("../middleware");
const userController = require("../controllers/users.js");

// ======================
// User Authentication Routes
// ======================


// Signup Route
router
  .route("/signup")
  .get(userController.renderSignupForm)
  .post(
    wrapAsync(userController.signup)
  );


// Login Route
// Login Route
router
  .route("/login")
  .get(userController.renderLoginForm)
  .post(
    savedRedirectUrl,
    (req, res, next) => {
      passport.authenticate("local", {
        failureRedirect: "/login",
        failureFlash: true,
        successFlash: "Welcome back to Staylio! You are Successfully Logged in"
      })(req, res, next);
    },
    userController.login
  );


// Logout Route
router.get(
  "/logout",
  userController.logout
);


module.exports = router;