import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
  {
    shopId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Shop",
      required: [true, "Shop ID is required"],
    },
    tokenNumber: {
      type: Number,
      required: [true, "Token number is required"],
      min: [1, "Token number must be at least 1"],
    },
    name: {
      type: String,
      required: [true, "Customer name is required"],
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: ["waiting", "completed"],
        message: "{VALUE} is not a valid status",
      },
      default: "waiting",
    },
  },
  {
    timestamps: true,
  },
);

// Compound index for faster queries
customerSchema.index({ shopId: 1, status: 1 });
customerSchema.index({ shopId: 1, tokenNumber: 1 });

// Method to mark customer as completed
customerSchema.methods.markCompleted = function () {
  this.status = "completed";
  return this.save();
};

// Static method to get waiting customers for a shop
customerSchema.statics.getWaitingCustomers = function (shopId) {
  return this.find({ shopId, status: "waiting" }).sort({ tokenNumber: 1 });
};

// Static method to get next waiting customer
customerSchema.statics.getNextCustomer = function (shopId) {
  return this.findOne({ shopId, status: "waiting" }).sort({ tokenNumber: 1 });
};

const Customer = mongoose.model("Customer", customerSchema);

export default Customer;
