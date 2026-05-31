const Listing = require("./models/listing");
const ExpressError = require('./utils/ExpressError.js');
const Review = require('./models/review.js');
const {listingSchema,reviewSchema} = require("./schema.js");

module.exports.isLoggedIn = (req,res,next)=>{
  // console.log(req.path, ".." , req.originalUrl);
   if(!req.isAuthenticated()){
    req.session.redirectUrl = req.originalUrl;
    req.flash("error","You must be logged in to create listings!");
    return res.redirect("/login");
  }
  next();
}

module.exports.savedRedirectUrl = (req,res,next)=>{
  if(req.session.redirectUrl){
    res.locals.redirectUrl = req.session.redirectUrl;
  }
  next();
}

module.exports.isOwner = async (req, res, next) => {
  try {
    let { id } = req.params;
    let listing = await Listing.findById(id);
    
    // Fix: Check if listing exists and if owner exists
    if (!listing) {
      req.flash("error", "Listing not found!");
      return res.redirect("/listings");
    }
    
    // Fix: Use optional chaining and proper comparison
    if (!listing.owner || !listing.owner.equals(res.locals.currUser._id)) {
      req.flash("error", "You are not the owner of this listing!");
      return res.redirect(`/listings/${id}`);
    }
    next();
  } catch (err) {
    next(err);
  }
}

// Fix: Wrap validateListing in try-catch or use express-async-errors
module.exports.validateListing = (req, res, next) => {
  let { error } = listingSchema.validate(req.body);
  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    req.flash("error", errMsg);
    return res.redirect("/listings/new");
  }
  next();
}

module.exports.validateReview = (req, res, next) => {
  console.log("REQ BODY =>", JSON.stringify(req.body));
  let { error } = reviewSchema.validate(req.body);
  if (error) {
    let errMsg = error.details.map((el) => el.message).join(",");
    console.log("VALIDATION ERROR =>", errMsg);
    req.flash("error", errMsg);
    let listingId = req.params.id;
    return res.redirect(`/listings/${listingId}`);
  }
  next();
}

module.exports.isReviewAuthor = async (req, res, next) => {
  try {
    let { id, reviewId } = req.params;
    let review = await Review.findById(reviewId);
    
    if (!review) {
      req.flash("error", "Review not found!");
      return res.redirect(`/listings/${id}`);
    }
    
    if (!review.author.equals(res.locals.currUser._id)) {
      req.flash("error", "You are not the author of this review!");
      return res.redirect(`/listings/${id}`);
    }
    next();
  } catch (err) {
    next(err);
  }
}