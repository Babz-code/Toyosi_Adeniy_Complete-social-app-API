const mongoose = require("mongoose");

const followSchema = new mongoose.Schema(
  {
    follower: { type: mongoose.Schema.Types.ObjectId, ref: "Users", required: true },
    following: { type: mongoose.Schema.Types.ObjectId, ref: "Users", required: true },
  },
  { timestamps: true }
);

// Prevents the same follower/following pair existing twice at the DB level
followSchema.index({ follower: 1, following: 1 }, { unique: true });

module.exports = mongoose.model("Follow", followSchema);