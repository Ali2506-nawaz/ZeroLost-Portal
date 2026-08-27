const express = require("express");
const router = express.Router();
const {
  registerUser,
  loginUser,
  forgotPassword,
  verifyOtp,
  resetPassword,
  verifyRegistrationEmail,
  resendVerificationOtp,
  toggleTwoFactor,
  verify2fa,
  initiateEmailChange,
  confirmEmailChange,
  initiatePasswordChange,
  verifyPasswordChangeOtp,
  confirmPasswordChange,
  verifyDashboardPassword,
  RESERVED_WORDS, 
} = require("../controllers/authController");

router.post("/register", registerUser);
router.post("/login", loginUser);
router.post("/forgotpassword", forgotPassword);
router.post("/verify-otp", verifyOtp);
router.post("/resetpassword", resetPassword);
router.post("/verify-email", verifyRegistrationEmail);
router.post("/resend-verification", resendVerificationOtp);
router.post("/toggle-2fa", toggleTwoFactor);
router.post("/verify-2fa", verify2fa);
router.post("/initiate-email-change", initiateEmailChange);
router.post("/confirm-email-change", confirmEmailChange);
router.post("/initiate-password-change", initiatePasswordChange);
router.post("/verify-password-otp", verifyPasswordChangeOtp);
router.post("/confirm-password-change", confirmPasswordChange);
router.post("/verify-password", verifyDashboardPassword);

// Endpoint to get reserved usernames list (for frontend)
router.get("/reserved-usernames", (req, res) => {
  res.json({ reserved: RESERVED_WORDS });
});

module.exports = router;
