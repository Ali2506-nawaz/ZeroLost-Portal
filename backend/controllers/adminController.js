const User = require("../models/User");
const Item = require("../models/Item");
const ActivityLog = require("../models/ActivityLog");
const mongoose = require("mongoose");

// ==================== STATS ====================
const getStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalItems = await Item.countDocuments();
    const pendingItems = await Item.countDocuments({
      isVerified: { $ne: true },
      isFlagged: { $ne: true },
    });
    const verifiedItems = await Item.countDocuments({ isVerified: true });
    const returnedItems = await Item.countDocuments({ isReturned: true });
    const flaggedItems = await Item.countDocuments({ isFlagged: true });

    res.status(200).json({
      success: true,
      data: {
        totalUsers,
        totalItems,
        pendingItems,
        verifiedItems,
        returnedItems,
        flaggedItems,
      },
    });
  } catch (error) {
    console.error("getStats error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==================== USERS ====================
const getUsers = async (req, res) => {
  try {
    const { search, role, suspended } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { username: { $regex: search, $options: "i" } },
        { contact: { $regex: search, $options: "i" } },
      ];
    }
    if (role) filter.role = role;
    if (suspended !== undefined) filter.isSuspended = suspended === "true";

    const users = await User.find(filter)
      .select(
        "-password -passwordChecksum -passwordHistory -otpHash -otpExpiry -passwordChangeOTPHash -passwordChangeExpiry -emailChangeOldOTPHash -emailChangeOldExpiry -emailChangeNewOTPHash -emailChangeNewExpiry -forgotPasswordOtpAttempts -forgotPasswordOtpLockUntil -twoFactorOtpAttempts -twoFactorOtpLockUntil -passwordChangeOtpAttempts -passwordChangeOtpLockUntil -emailChangeOtpAttempts -emailChangeOtpLockUntil",
      )
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: users });
  } catch (error) {
    console.error("getUsers error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const toggleSuspendUser = async (req, res) => {
  try {
    const { id } = req.params;
    const admin = req.admin;

    if (id === admin._id.toString()) {
      return res
        .status(400)
        .json({ success: false, message: "You cannot suspend yourself." });
    }

    const user = await User.findById(id);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found." });
    }

    if (user.role === "admin") {
      return res
        .status(403)
        .json({ success: false, message: "Cannot suspend another admin." });
    }

    user.isSuspended = !user.isSuspended;
    await user.save();

    // Log activity
    await ActivityLog.create({
      adminId: admin._id,
      adminName: admin.name,
      action: user.isSuspended ? "user_suspend" : "user_unsuspend",
      targetType: "User",
      targetId: user._id,
      details: { username: user.username, email: user.email },
    });

    res.status(200).json({
      success: true,
      message: `User ${user.isSuspended ? "suspended" : "unsuspended"} successfully.`,
      data: user,
    });
  } catch (error) {
    console.error("toggleSuspendUser error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const admin = req.admin;

    if (id === admin._id.toString()) {
      return res
        .status(400)
        .json({ success: false, message: "You cannot delete yourself." });
    }

    const user = await User.findById(id);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found." });
    }

    if (user.role === "admin") {
      return res
        .status(403)
        .json({ success: false, message: "Cannot delete another admin." });
    }

    await ActivityLog.create({
      adminId: admin._id,
      adminName: admin.name,
      action: "user_delete",
      targetType: "User",
      targetId: user._id,
      details: { username: user.username, email: user.email },
    });

    await User.findByIdAndDelete(id);

    // (Optional) Also delete their items? Or keep items but set reportedBy to null? I'll keep items but mark them.
    await Item.updateMany(
      { reportedBy: id },
      { $set: { reportedBy: null, isFlagged: true } },
    );

    res.status(200).json({
      success: true,
      message: "User deleted successfully. Their items have been flagged.",
    });
  } catch (error) {
    console.error("deleteUser error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
// ==================== TOGGLE USER ROLE (MAKE/REMOVE ADMIN) ====================
const toggleUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const admin = req.admin; // Current logged-in admin

    // 1. Check if target user exists
    const user = await User.findById(id);
    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found." });
    }

    // 2. Prevent admin from changing their OWN role (taake apni admin access na kho dein)
    if (id === admin._id.toString()) {
      return res.status(400).json({
        success: false,
        message: "You cannot change your own role.",
      });
    }

    // 3. Toggle the role (if admin -> user, if user -> admin)
    const newRole = user.role === "admin" ? "user" : "admin";
    user.role = newRole;
    await user.save();

    // 4. Log this activity
    await ActivityLog.create({
      adminId: admin._id,
      adminName: admin.name,
      action: newRole === "admin" ? "user_make_admin" : "user_remove_admin",
      targetType: "User",
      targetId: user._id,
      details: { username: user.username, email: user.email },
    });

    res.status(200).json({
      success: true,
      message: `User is now ${newRole === "admin" ? "an Admin" : "a regular User"}.`,
      data: user,
    });
  } catch (error) {
    console.error("toggleUserRole error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
// ==================== ITEMS ====================
const getItems = async (req, res) => {
  try {
    const { search, status, verified, flagged, returned } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
        { location: { $regex: search, $options: "i" } },
      ];
    }
    if (status) filter.status = status;
    if (verified !== undefined) {
      filter.isVerified = verified === "true" ? true : { $ne: true };
    }
    if (flagged !== undefined) {
      filter.isFlagged = flagged === "true" ? true : { $ne: true };
    }
    if (returned !== undefined) filter.isReturned = returned === "true";

    const items = await Item.find(filter)
      .populate("reportedBy", "name email username")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: items });
  } catch (error) {
    console.error("getItems error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const toggleVerifyItem = async (req, res) => {
  try {
    const { id } = req.params;
    const admin = req.admin;

    const item = await Item.findById(id);
    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Item not found." });
    }

    item.isVerified = !item.isVerified;
    await item.save();

    await ActivityLog.create({
      adminId: admin._id,
      adminName: admin.name,
      action: item.isVerified ? "item_verify" : "item_unverify",
      targetType: "Item",
      targetId: item._id,
      details: { title: item.title, status: item.status },
    });

    res.status(200).json({
      success: true,
      message: `Item ${item.isVerified ? "verified" : "unverified"} successfully.`,
      data: item,
    });
  } catch (error) {
    console.error("toggleVerifyItem error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const toggleFlagItem = async (req, res) => {
  try {
    const { id } = req.params;
    const admin = req.admin;

    const item = await Item.findById(id);
    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Item not found." });
    }

    item.isFlagged = !item.isFlagged;
    await item.save();

    await ActivityLog.create({
      adminId: admin._id,
      adminName: admin.name,
      action: item.isFlagged ? "item_flag" : "item_unflag",
      targetType: "Item",
      targetId: item._id,
      details: { title: item.title },
    });

    res.status(200).json({
      success: true,
      message: `Item ${item.isFlagged ? "flagged" : "unflagged"} successfully.`,
      data: item,
    });
  } catch (error) {
    console.error("toggleFlagItem error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteItem = async (req, res) => {
  try {
    const { id } = req.params;
    const admin = req.admin;

    const item = await Item.findById(id);
    if (!item) {
      return res
        .status(404)
        .json({ success: false, message: "Item not found." });
    }

    await ActivityLog.create({
      adminId: admin._id,
      adminName: admin.name,
      action: "item_delete",
      targetType: "Item",
      targetId: item._id,
      details: { title: item.title, status: item.status },
    });

    await Item.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Item deleted successfully.",
    });
  } catch (error) {
    console.error("deleteItem error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ==================== ACTIVITY LOGS ====================
const getActivityLogs = async (req, res) => {
  try {
    const { limit = 50 } = req.query;
    const logs = await ActivityLog.find()
      .populate("adminId", "name email")
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));
    res.status(200).json({ success: true, data: logs });
  } catch (error) {
    console.error("getActivityLogs error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getStats,
  getUsers,
  toggleSuspendUser,
  deleteUser,
  toggleUserRole,
  getItems,
  toggleVerifyItem,
  toggleFlagItem,
  deleteItem,
  getActivityLogs,
};
