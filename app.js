const express = require("express");
require("dotenv").config();
const {connectToMongoDb} = require("./db");
const authRouter = require("./Routes/authRoutes");
const postRouter = require("./Routes/postRoutes");
const userRouter = require("./Routes/userRoutes");

const PORT = process.env.PORT
const app = express()

// Connecting to MongoDb
const db = connectToMongoDb()

// JSON Parser
app.use(express.json())

// Redirect to the authRoutes
app.use("/auth", authRouter);

// Redirect to the postRoutes
app.use("/posts", postRouter);

// Redirect to the userRoutes where you manage followership
app.use("/users", userRouter);

app.get("/", (req, res) => {
    res.send("Welcome to our server")
});

app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`)
});

module.exports = app;