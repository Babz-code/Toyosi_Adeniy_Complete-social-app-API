const post = require("../Model/posts");
const user = require("../Model/users");
const like = require("../Model/like");

// Funtion to create post by signed in users
async function createPost(req, res) {
  try {
    const { title, content, tags } = req.body;

    // create the post
    const new_post = {
        title,
        content,
        tags,
        author: req.user.userId
    };

    const post_created = await post.create(new_post);
    res.status(201).json({
        message: "New post drafted!",
        post: post_created
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Function to get all post
async function getPosts(req, res) {
  try {
    const page = parseInt(req.query.page) || 1;
    const limitNo = parseInt(req.query.limit) || 20;
    const sortBy = req.query.orderBy || "createdAt";
    const skipNo = (page - 1) * limitNo;
    const search = req.query.search;

    const criteria = { state: "published" };

    if (search) {
      const matchingUsers = await user.find({
        $or: [
          { first_name: { $regex: search, $options: "i" } },
          { last_name: { $regex: search, $options: "i" } },
          { username: { $regex: search, $options: "i" } }
        ]
      });
      const matchingUserIds = matchingUsers.map((u) => u._id);

      criteria.$or = [
        { title: { $regex: search, $options: "i" } },
        { tags: { $regex: search, $options: "i" } },
        { author: { $in: matchingUserIds } }
      ];
    }

    const allPost = await post.find(criteria).sort({ [sortBy]: -1 }).limit(limitNo).skip(skipNo);
      
    res.status(200).json({
      message: "All post per page retrieved successfully",
      page: page,
      Posts: allPost
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Function to update post from draft to publish
async function publishPost(req, res) {
  try {
    const { id } = req.params;

    // find the post by id
    const postToBeUpdated = await post.findById(id);
    // if no post found, return 404
    if (!postToBeUpdated) {
      res.status(404).json({
        error: "Post not found!"
      })
      return;
    }

    // To check if the owner of the post is signed in
    if (req.user.userId !== postToBeUpdated.author.toString()) {
      res.status(403).json({
        error: "Unauthorized user! Cannot update post!"
      })
      return;
    } else {
      const updatedPost = await post.findOneAndUpdate(
        { _id: postToBeUpdated.id },
        { $set: {state: "published"} },
        { new: true }
      );
      res.status(200).json({
      message: "Post status updated successfully",
      data: updatedPost
      })
    }

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Function to get a single published post
async function getSinglePost(req, res) {
  try {
    const { id } = req.params;

    // find the post by id
    const postToBeDisplayed = await post.findById(id);
    if (!postToBeDisplayed || postToBeDisplayed.state !== "published") {
      res.status(404).json({
        error: "Post not found!"
      });
      return;
    }
    
    await postToBeDisplayed.populate("author", "first_name last_name username email")
    res.status(200).json({
      post: postToBeDisplayed 
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Function to edit a post by the author
async function editPost(req, res) {
  try {
    const { id } = req.params;
    const { title, content, tags } = req.body;

    // find the post by id
    const postToBeEdited = await post.findById(id);
    // if no post found, return 404
    if (!postToBeEdited) {
      res.status(404).json({
        error: "Post not found!"
      })
      return;
    }

    // To check if the owner of the post is signed in
    if (req.user.userId !== postToBeEdited.author.toString()) {
      res.status(403).json({
        error: "Unauthorized user! Cannot edit post!"
      })
      return;
    }

    const updates = {};
    if (title !== undefined) updates.title = title;
    if (content !== undefined) updates.content = content;
    if (tags !== undefined) updates.tags = tags;

    const editedPost = await post.findOneAndUpdate(
      { _id: postToBeEdited.id },
      { $set: updates },
      { new: true }
    );
    res.status(200).json({
    message: "Post edited successfully",
    data: editedPost
    });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// Function for deleting a post by an author
async function deletePost(req, res) {
  try {
    const { id } = req.params;

    // find the post by id
    const postToBeDeleted = await post.findById(id);
    // if no post found, return 404
    if (!postToBeDeleted) {
      res.status(404).json({
        error: "Post not found!"
      })
      return;
    }

    // To check if the owner of the post is signed in
    if (req.user.userId !== postToBeDeleted.author.toString()) {
      res.status(403).json({
        error: "Unauthorized user! Cannot delete post!"
      })
      return;
    }

    await post.deleteOne({_id: postToBeDeleted.id});
    res.status(200).json({
    message: "Post deleted successfully"
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Function to get all post by an author signed in
async function getMyPosts(req, res) {
  try {
    const userId = req.user.userId;
    const stateFilter = req.query.state; // optional — "draft" or "published"


    const criteria = {}
    criteria.author = userId;
    if (stateFilter !== undefined) criteria.state = stateFilter;
    
    const myPost = await post.find(criteria);

    res.status(200).json({
      message: "Post retrieved successfully!",
      data: myPost
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Like a post
async function likePost(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    await like.create({ user: userId, post: id });

    const likedPost = await post.findByIdAndUpdate(
      id,
      { $inc: { like_count: 1 } },
      { new: true }
    );

    res.status(200).json({
      message: "Post liked successfully",
      data: likedPost
    });

  } catch (error) {
    if (error.code === 11000) {
      res.status(400).json({ error: "You already liked this post" });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
};

// Unlike a post
async function unlikePost(req, res) {
  try {
    const { id } = req.params;
    const userId = req.user.userId;

    const existingLike = await like.findOne({ user: userId, post: id });

    if (!existingLike) {
      res.status(400).json({ error: "You haven't liked this post" });
      return;
    }

    await like.deleteOne({ user: userId, post: id });
    await post.findByIdAndUpdate(id, { $inc: { like_count: -1 } });
    res.status(200).json({
      message: "Post unliked successfully!"
    })

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};



module.exports = { createPost, getPosts, publishPost, getSinglePost, editPost, deletePost, getMyPosts, likePost, unlikePost };
