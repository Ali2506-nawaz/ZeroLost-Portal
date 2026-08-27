const mongoose = require("mongoose");

const activityLogSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    adminName: { type: String, required: true },
    action: {
      type: String,
      enum: [
        "user_suspend",
        "user_unsuspend",
        "user_delete",
        "user_make_admin", 
        "user_remove_admin", 
        "item_verify",
        "item_unverify",
        "item_delete",
        "item_flag",
        "item_unflag",
      ],
      required: true,
    },
    targetType: {
      type: String,
      enum: ["User", "Item"],
      required: true,
    },
    targetId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      refPath: "targetType",
    },
    details: { type: Object, default: {} },
  },
  { timestamps: true },
);

module.exports = mongoose.model("ActivityLog", activityLogSchema);
