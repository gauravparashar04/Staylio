const Listing = require("../models/listing");

// Index Route (With Integrated Search Functionality)
module.exports.index = async (req, res) => {
  const { search } = req.query; // Catch search string from URL query (?search=...)
  let allListings;

  if (search && search.trim() !== "") {
    // 'i' makes it case-insensitive (e.g., "delhi" will still match "Delhi")
    const regex = new RegExp(search.trim(), 'i'); 
    
    // Filter database using MongoDB $or condition
    allListings = await Listing.find({
      $or: [
        { title: regex },
        { location: regex },
        { country: regex }
      ]
    });
  } else {
    // If no search query exists, pull all listings normally
    allListings = await Listing.find({});
  }

  // Pass down both allListings and the search string parameter to avoid template undefined bugs
  res.render("listings/index", { allListings, search });
};

// New Route Form
module.exports.renderNewForm = (req, res) => {
  res.render("listings/new");
};

// Show Route
module.exports.showListing = async (req, res) => {
  let { id } = req.params;

  const listing = await Listing.findById(id)
    .populate({
      path: "reviews",
      populate: {
        path: "author",
      },
    })
    .populate("owner");

  if (!listing) {
    req.flash("error", "Listing you requested for does not exist");
    return res.redirect("/listings");
  }

  res.render("listings/show", { listing });
};

// Create Route
module.exports.createListing = async (req, res) => {
  let url = req.file.path;
  let filename = req.file.filename;
  const newListing = new Listing(req.body.listing);

  newListing.owner = req.user._id;
  newListing.image = { url, filename };
  await newListing.save();

  req.flash("success", "New Listing Created!");
  return res.redirect("/listings");
};

// Edit Route
module.exports.renderEditForm = async (req, res) => {
  let { id } = req.params;

  const listing = await Listing.findById(id);

  if (!listing) {
    req.flash(
      "error",
      "Listing you requested for Editing does not exist"
    );
    return res.redirect("/listings");
  }
  let originalimageurl = listing.image.url;
  originalimageurl = originalimageurl.replace("/upload", "/upload/w_250");
  res.render("listings/edit.ejs", { listing ,originalimageurl});
};

// Update Route
module.exports.updateListing = async (req, res) => {
  let { id } = req.params;

  let listing = await Listing.findByIdAndUpdate(id,{...req.body.listing});
  if(typeof req.file !== "undefined"){
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = { url, filename };
    await listing.save();
  }
  
  req.flash("success", "Listing Updated!");
  return res.redirect(`/listings/${id}`);
};

// Delete Route
module.exports.deleteListing = async (req, res) => {
  let { id } = req.params;

  let deletedListing = await Listing.findByIdAndDelete(id);

  console.log(deletedListing);

  req.flash("success", "Listing Deleted!");
  return res.redirect("/listings");
};