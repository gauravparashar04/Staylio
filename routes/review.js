const express = require("express");
const router = express.Router({mergeParams:true});
const wrapAsync = require('../utils/wrapAsync.js');
const ExpressError = require('../utils/ExpressError.js');
const {reviewSchema} = require("../schema.js");
const Review = require('../models/review.js');
const Listing = require('../models/listing.js');

const {validateReview,isLoggedIn,isOwner,isReviewAuthor} = require("../middleware.js");


//Reviews

const reviewController = require("../controllers/reviews.js");

// ======================
// Reviews Routes
// ======================


// Create Review Route
router
  .route("/")
  .post(
    isLoggedIn,
    validateReview,
    wrapAsync(reviewController.createReview)
  );


// Delete Review Route
router
  .route("/:reviewId")
  .delete(
    isLoggedIn,
    isReviewAuthor,
    wrapAsync(reviewController.deleteReview)
  );


module.exports = router;