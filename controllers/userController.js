const follow = require("../Model/follow");

// Follow user logic
async function followUser(req, res) {
  try {
    // id of the user being followed
    const { id } = req.params;
    // the logged-in user
    const followerId = req.user.userId; 

    // Check to guard against a user following themself
    if ( followerId === id ) {
        res.status(400).json({
            error: "You cannot follow yourself!"
        });
        return;
    };

    await follow.create({ follower: followerId, following: id });
    res.status(200).json({
        message: `User with ${id} followed successfully!`
    })

  } catch (error) {
    if (error.code === 11000) {
      res.status(400).json({ error: "You already followed this person" });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
};

// Unfollow user logic
async function unfollowUser(req, res) {
    try {
        const { id } = req.params;
        const userUnfollowingId = req.user.userId;
        
        // Check to guard against a user unfollowing themself
        if ( userUnfollowingId === id ) {
            res.status(400).json({
                error: "You cannot unfollow yourself!"
            });
            return;
        };

        const existingFollow = await follow.findOne({ follower: userUnfollowingId, following: id });
        if (!existingFollow) {
        res.status(400).json({ error: "You haven't followed this person" });
        return;
        }
        await follow.deleteOne({ follower: userUnfollowingId, following: id });
        res.status(200).json({
            message: "You have unfollowed this user successfully"
        });
        
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// Get user following
async function getFollowing(req, res) {
  try {
    const userId = req.user.userId;

    const followingList = await follow.find({ follower: userId })
      .populate("following", "first_name last_name username");

    res.status(200).json({
      message: "Following list retrieved successfully",
      data: followingList
    });
    
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// Get user followers
async function getFollowers(req, res) {
  try {
    const userId = req.user.userId;

    const followerList = await follow.find({ following: userId })
      .populate("follower", "first_name last_name username");

    res.status(200).json({
      message: "Follower list retrieved successfully",
      data: followerList
    });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};



module.exports = { followUser, unfollowUser, getFollowing, getFollowers };




    
