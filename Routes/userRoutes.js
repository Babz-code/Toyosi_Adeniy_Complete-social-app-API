const express = require("express");
const userRouter = express.Router();
const authenticate = require("../middleware/auth");
const { followUser, unfollowUser, getFollowing, getFollowers } = require("../controllers/userController");

// Follow a user
userRouter.post("/:id/follow", authenticate, followUser);

// Unfollow a user
userRouter.delete("/:id/follow", authenticate, unfollowUser);

// Get user following list
userRouter.get("/following", authenticate, getFollowing);

// Get user follower list
userRouter.get("/followers", authenticate, getFollowers);


module.exports = userRouter;