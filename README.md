# Wanderlust

A full-stack property listing app in the style of Airbnb, where users can list places and review them.

**Live demo:** _add your Render link here_ (the first load may take a minute on a free plan)

## Features
- Sign up and log in (Passport, server-side sessions stored in MongoDB)
- Create, edit and delete listings; only the owner can change a listing
- Image uploads with Cloudinary
- Reviews with star ratings; only the author can delete a review
- Map view of each listing with Mapbox
- Search by title, location or country
- Server-side validation with Joi

## Tech stack
Node.js, Express, EJS, MongoDB (Mongoose), Passport, Cloudinary, Mapbox, Bootstrap

## Run locally
1. `git clone https://github.com/MonuJangid01/Wanderlust.git`
2. `cd Wanderlust && npm install`
3. Copy `.env.example` to `.env` and fill in the values
4. `node app.js`
5. Open http://localhost:8080/listings

## Screenshots
_Add 2-3 screenshots here._
