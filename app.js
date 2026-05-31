if(process.env.NODE_ENV !== "production"){
  require('dotenv').config();
}

const express = require('express');
const app = express();
const mongoose = require('mongoose');
const path = require('path');
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');
const ExpressError = require('./utils/ExpressError.js');
const listingsRouter = require("./routes/listing");
const reviewsRouter = require("./routes/review");
const userRouter = require("./routes/user");
const session = require("express-session");
const MongoDBStore = require('connect-mongodb-session')(session);
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");



app.set('view engine','ejs');
app.set('views',path.join(__dirname,'views'));
app.use(express.static(path.join(__dirname,'public')));
app.use(express.urlencoded({extended:true}));
app.use(methodOverride('_method'));
app.engine('ejs',ejsMate);

main().then((res)=>{
  console.log("Connected to MongoDB");
}).catch((err)=>{
  console.log(err);
})

async function main(){
  await mongoose.connect(process.env.ATLAS_URL);
}



const store = new MongoDBStore({
  uri: process.env.ATLAS_URL,
  collection: 'sessions',
  expires: 7 * 24 * 60 * 60 * 1000 // 7 days
});

// Handle store errors
store.on('error', function(error) {
  console.log('Session store error:', error);
});

const sessionoptions = {
  store,
  secret: process.env.SECRET ,
  resave: false,
  saveUninitialized: false,  // Change this to false
  cookie: {
    expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
  }
}


app.use(session(sessionoptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req,res,next)=>{
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error")
  res.locals.currUser = req.user;
  next();
})



app.use("/listings",listingsRouter)
app.use("/listings/:id/reviews",reviewsRouter)
app.use("/",userRouter);


app.use((req,res,next)=>{
  next(new ExpressError(404,"Page Not Found"));
});


// Global error handler
app.use((err,req,res,next)=>{
  console.error("Error:", err.message);
  
  // If headers already sent, let express handle it
  if (res.headersSent) {
    return next(err);
  }
  
  let { statusCode = 500, message = "Something went wrong" } = err;
  
  // Flash the error message
  req.flash("error", message);
  
  // Redirect back or to listings
  const redirectUrl = req.get('referer') || "/listings";
  return res.redirect(redirectUrl);
});


app.listen(8080,()=>{
    console.log('Server is running on port 8080');
});