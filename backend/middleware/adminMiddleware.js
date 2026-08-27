const User = require("../models/User");

const isAdmin = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "User not found." });
    }
    if (user.role !== "admin") {
      return res
        .status(403)
        .json({ success: false, message: "Admin access required." });
    }
    if (user.isSuspended) {
      return res
        .status(403)
        .json({ success: false, message: "Your account is suspended." });
    }
    req.admin = user;
    next();
  } catch (error) {
    console.error("Admin middleware error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { isAdmin };
