const User = require("../models/user");

// Render Signup Form
module.exports.renderSignupForm = (req, res) => {
  return res.render("users/signup.ejs");
};

// Signup User
module.exports.signup = async (req, res, next) => {
  try {
    const { username, email, password } = req.body;

    const newUser = new User({
      email,
      username,
    });

    const registeredUser = await User.register(
      newUser,
      password
    );

    console.log(registeredUser);

    req.login(registeredUser, (err) => {
      if (err) {
        return next(err);
      }

      req.flash("success", "Welcome to Staylio!");

      return res.redirect("/listings");
    });

  } catch (e) {
    req.flash("error", e.message);
    return res.redirect("/signup");
  }
};

// Render Login Form
module.exports.renderLoginForm = (req, res) => {
  return res.render("users/login.ejs");
};

// Login User
// Login User - FIXED
module.exports.login = async (req, res) => {
  // Don't flash success here - passport does it
  // Just redirect
  let redirectUrl = res.locals.redirectUrl || "/listings";
  return res.redirect(redirectUrl);
};

// Logout User
module.exports.logout = (req, res, next) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }

    req.flash(
      "success",
      "You have been Successfully logged out!"
    );

    return res.redirect("/listings");
  });
};