const express = require("express");
const router = express.Router();
const User = require("../models/User");
const { validateUsernameFormat } = require("../controllers/authController");

router.get("/", async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.status(200).json({ success: true, data: users });
  } catch (error) {
    res
      .status(500)
      .json({ success: false, message: "Directory synchronization failed." });
  }
});

router.get("/email/:email", async (req, res) => {
  try {
    const user = await User.findOne({
      email: req.params.email.toLowerCase(),
    }).select("username name");
    if (!user)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    res.json({
      success: true,
      user: { username: user.username, name: user.name },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

router.put("/profile/:id", async (req, res) => {
  try {
    const { name, username, email, contact, cnic } = req.body;

    if (contact && !/^\d{11}$/.test(contact)) {
      return res.status(400).json({
        success: false,
        message: "Phone number must be exactly 11 digits.",
      });
    }
    if (cnic && !/^\d{13}$/.test(cnic)) {
      return res
        .status(400)
        .json({ success: false, message: "CNIC must be exactly 13 digits." });
    }

    const updateData = { name, username, email, contact, cnic };

    if (username) {
      const usernameError = validateUsernameFormat(username);
      if (usernameError) {
        return res.status(400).json({ success: false, message: usernameError });
      }

      const existingUser = await User.findOne({
        username: { $regex: `^${username}$`, $options: "i" },
        _id: { $ne: req.params.id },
      });
      if (existingUser) {
        return res
          .status(400)
          .json({ success: false, message: "Username already taken." });
      }

      const currentName = name || (await User.findById(req.params.id)).name;
      const nameWords = (currentName || "").toLowerCase().split(/\s+/);
      if (nameWords.includes(username.toLowerCase())) {
        return res.status(400).json({
          success: false,
          message: `Username cannot be exactly "${username}". Please add numbers or symbols (e.g., ${username}8).`,
        });
      }
    }

    if (email) {
      const existingEmail = await User.findOne({
        email: { $regex: `^${email}$`, $options: "i" },
        _id: { $ne: req.params.id },
      });
      if (existingEmail) {
        return res.status(400).json({
          success: false,
          message: "Email already in use by another account.",
        });
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true },
    ).select("-password");
    if (!updatedUser)
      return res
        .status(404)
        .json({ success: false, message: "User not found." });

    res.status(200).json({
      success: true,
      message: "Profile updated!",
      user: {
        id: updatedUser._id,
        _id: updatedUser._id,
        name: updatedUser.name,
        username: updatedUser.username,
        email: updatedUser.email,
        contact: updatedUser.contact,
        cnic: updatedUser.cnic,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
});

module.exports = router;
