const express = require("express");
const postRouter = express.Router();
const authenticate = require("../middleware/auth");
const { createPost, getPosts, publishPost, getSinglePost, editPost, deletePost, getMyPosts, likePost, unlikePost } = require("../controllers/postController");

// Create post by user signed in
postRouter.post("/", authenticate, createPost);

// Get all posts
postRouter.get("/", getPosts);

// Get all post by an author that is signed in
postRouter.get("/my_post", authenticate, getMyPosts);

// Get single post
postRouter.get("/:id", getSinglePost);

// Publish post by author
postRouter.patch("/:id/publish", authenticate, publishPost);

// Edit post by author
postRouter.patch("/:id", authenticate, editPost);

// Delete a post by author
postRouter.delete("/:id", authenticate, deletePost);

// Like a post
postRouter.post("/:id/like", authenticate, likePost);

// Unlike a post
postRouter.delete("/:id/like", authenticate, unlikePost);





module.exports = postRouter;