const mongoose = require("mongoose");
require("dotenv").config();

const MONGO_URL_CONNECTOR = process.env.MONGO_URL_CONNECTOR;

function connectToMongoDb() {
    mongoose.connect(MONGO_URL_CONNECTOR);

    mongoose.connection.on("connected", () => {
        console.log("Connection to Database successful!")
    });

    mongoose.connection.on("error", (err) => {
        console.log("Failed to Connect to Database!")
        console.log(err)
    });
}

module.exports =  { connectToMongoDb }