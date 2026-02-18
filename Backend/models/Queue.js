import mongoose from "mongoose";

const queueSchema = new mongoose.Schema(
  {
    shopId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shop",
      required: [true, "Shop ID is required"],
    },
    currentToken: {
      type: Number,
      default: 0,
      min: [0, "Current token cannot be negative"],
    },
    totalTokens: {
      type: Number,
      default: 0,
      min: [0, "Total tokens cannot be negative"],
    },
    lastResetDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
);

// Index for faster queries
queueSchema.index({ shopId: 1 });

// Method to increment token
queueSchema.methods.incrementToken = function () {
  this.totalTokens += 1;
  return this.save();
};

// Method to update current token
queueSchema.methods.updateCurrentToken = function (tokenNumber) {
  this.currentToken = tokenNumber;
  return this.save();
};

// Method to reset queue
queueSchema.methods.resetQueue = function () {
  this.currentToken = 0;
  this.totalTokens = 0;
  this.lastResetDate = Date.now();
  return this.save();
};

const Queue = mongoose.model("Queue", queueSchema);

export default Queue;
