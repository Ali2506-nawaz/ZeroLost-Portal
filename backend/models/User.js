const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    username: { type: String, required: true, unique: true, lowercase: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    contact: { type: String, required: true, unique: true },
    cnic: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    passwordChecksum: { type: String, unique: true, sparse: true },
    passwordHistory: { type: [String], default: [] },
    failedLoginAttempts: { type: Number, default: 0 },
    loginLockUntil: { type: Date, default: null },
    dashboardFailedAttempts: { type: Number, default: 0 },
    dashboardLockUntil: { type: Date, default: null },
    isEmailVerified: { type: Boolean, default: true },

    role: { type: String, enum: ["user", "admin"], default: "user" },
    isSuspended: { type: Boolean, default: false },

    twoFactorEnabled: { type: Boolean, default: false },

    pendingNewEmail: { type: String, default: null },
    emailChangeOldOTPHash: { type: String, default: null },
    emailChangeOldExpiry: { type: Date, default: null },
    emailChangeNewOTPHash: { type: String, default: null },
    emailChangeNewExpiry: { type: Date, default: null },

    otpHash: { type: String, default: null },
    otpExpiry: { type: Date, default: null },

    passwordChangeOTPHash: { type: String, default: null },
    passwordChangeExpiry: { type: Date, default: null },

    forgotPasswordOtpAttempts: { type: Number, default: 0 },
    forgotPasswordOtpLockUntil: { type: Date, default: null },

    twoFactorOtpAttempts: { type: Number, default: 0 },
    twoFactorOtpLockUntil: { type: Date, default: null },

    passwordChangeOtpAttempts: { type: Number, default: 0 },
    passwordChangeOtpLockUntil: { type: Date, default: null },

    emailChangeOtpAttempts: { type: Number, default: 0 },
    emailChangeOtpLockUntil: { type: Date, default: null },

    notifications: [
      {
        cardId: { type: String },
        isRead: { type: Boolean, default: false },
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema);
