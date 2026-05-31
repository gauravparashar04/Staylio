const express = require("express");
const router = express.Router({mergeParams:true});
const Listing = require('../models/listing.js');
const wrapAsync = require('../utils/wrapAsync.js');
const ExpressError = require('../utils/ExpressError.js');
const {listingSchema} = require("../schema.js");
const {isLoggedIn,isOwner,validateListing} = require("../middleware.js");
const listingcontroller = require("../controllers/listings.js");
const multer = require('multer');
const {storage} = require("../CloudConfig.js");
const upload = multer({storage});





// ======================
// Listings Routes
// ======================

// Index Route & Create Route
router
  .route("/")
  .get(
    wrapAsync(listingcontroller.index)
  )
  .post(
    isLoggedIn,
    
    upload.single('listing[image]'),
    validateListing,
    wrapAsync(listingcontroller.createListing)
  );


// New Route
router.get(
  "/new",
  isLoggedIn,
  listingcontroller.renderNewForm
);


// Show Route, Update Route & Delete Route
router
  .route("/:id")
  .get(
    wrapAsync(listingcontroller.showListing)
  )
  .put(
    isLoggedIn,
    isOwner,
    upload.single('listing[image]'),
    validateListing,
    wrapAsync(listingcontroller.updateListing)
  )
  .delete(
    isLoggedIn,
    isOwner,
    wrapAsync(listingcontroller.deleteListing)
  );


// Edit Route
router.get(
  "/:id/edit",
  isLoggedIn,
  isOwner,
  wrapAsync(listingcontroller.renderEditForm)
);


module.exports = router;