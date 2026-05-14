const express = require('express'); 
const router = express.Router(); 
const { registerUser, loginUser, forgotPassword, resetPassword } = require('../controllers/authController'); 

router.post('/register', registerUser); 
router.post('/login', loginUser); 
router.post('/forgotpassword', forgotPassword); 

// FIXED: Changed from .put() to .post() and removed the token parameter from URL
router.post('/resetpassword', resetPassword); 

module.exports = router;