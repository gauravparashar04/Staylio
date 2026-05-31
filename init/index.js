const mongoose = require('mongoose');
const initData = require('./data.js');
const Listing = require('../models/listing.js');


main().then((res)=>{
  console.log("Connected to MongoDB");
}).catch((err)=>{
  console.log(err);
})

async function main(){
  await mongoose.connect('mongodb://127.0.0.1:27017/Staylio');
}


const initDB = async ()=>{
  await Listing.deleteMany({});
  initData.data = initData.data.map((obj)=> ({...obj, owner:'6a142cfea62c334f6fc3587e'}))
  await Listing.insertMany(initData.data);
  console.log("Database initialized with sample data");
};

initDB();