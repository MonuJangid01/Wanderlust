const Listing = require("../models/listing");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });
const ExpressError = require("../utils/ExpressError.js");

module.exports.index = async (req, res) => {
    const q = typeof req.query.q === "string" ? req.query.q.trim().slice(0, 100) : "";
    let filter = {};
    if (q) {
        // Escape special characters so the search text is matched literally
        const pattern = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
        filter = { $or: [{ title: pattern }, { location: pattern }, { country: pattern }] };
    }
    const allListings = await Listing.find(filter);
    res.render("listings/index.ejs", { allListings, q });
};

module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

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
    if(!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }
    res.render("listings/show.ejs", {listing});
};

module.exports.createListing = async (req, res) => {
    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;

    if (!req.file) {
        throw new ExpressError(400, "Please upload an image");
    }

    const response = await geocodingClient
        .forwardGeocode({
            query: `${newListing.location}, ${newListing.country}`,
            limit: 1,
        })
        .send();

    if (!response.body.features.length) {
        throw new ExpressError(400, "Location could not be found");
    }

    newListing.image = {
        url: req.file.path,
        filename: req.file.filename,
    };

    newListing.geometry = response.body.features[0].geometry;

    await newListing.save();
    req.flash("success", "New Listing Created");
    res.redirect("/listings");
};

module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if(!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return res.redirect("/listings");
    }

    let orgImgUrl = listing.image.url;
    orgImgUrl = orgImgUrl.replace("/upload", "/upload/w_250");
    res.render("listings/edit.ejs", { listing, orgImgUrl });
};

module.exports.updateListing = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);

    if (!listing) {
    req.flash("error", "Listing does not exist");
    return res.redirect("/listings");
    }

    const { location, country } = req.body.listing;
    const moved = location !== listing.location || country !== listing.country;
    listing.set(req.body.listing);

    // Look up the map pin again if the address changed or was never saved
    if (moved || !listing.geometry?.coordinates?.length) {
        const response = await geocodingClient
            .forwardGeocode({ query: `${location}, ${country}`, limit: 1 })
            .send();
        if (!response.body.features.length) {
            throw new ExpressError(400, "Location could not be found");
        }
        listing.geometry = response.body.features[0].geometry;
    }

    if (req.file) {
        listing.image = { url: req.file.path, filename: req.file.filename };
    }

    await listing.save();
    req.flash("success", "Listing Updated");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    req.flash("success", "Listing Deleted");
    res.redirect("/listings");
};