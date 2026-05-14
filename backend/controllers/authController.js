const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');

// 1. Register Account
const registerUser = async (req, res) => {
  try {
    const { name, email, contact, cnic, password } = req.body;
    let user = await User.findOne({ email: email.toLowerCase().trim() });
    if (user) return res.status(400).json({ success: false, message: 'This email is already registered.' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      contact: contact.trim(),
      cnic: cnic.trim(), // Saving clean CNIC
      password: hashedPassword
    });
    res.status(201).json({ success: true, message: 'Account created successfully!' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Registration failed. ' + error.message });
  }
};

// 2. Login Account (UPDATED: Now supports Email, Name, Phone, and CNIC)
const loginUser = async (req, res) => {
  try {
    const { loginIdentifier, password } = req.body;
    
    if (!loginIdentifier || !password) {
      return res.status(400).json({ success: false, message: 'Please enter all fields.' });
    }

    const cleanIdentifier = loginIdentifier.trim();
    const lowercaseIdentifier = cleanIdentifier.toLowerCase();

    // FIXED: MongoDB will now look matching inputs inside Email, Name, Contact, or CNIC
    const user = await User.findOne({
      $or: [
        { email: lowercaseIdentifier },
        { contact: cleanIdentifier },
        { cnic: cleanIdentifier }, // 1. Added CNIC Support
        { name: { $regex: new RegExp('^' + cleanIdentifier + '$', 'i') } } // 2. Case-Insensitive Name Support
      ]
    });

    if (!user) return res.status(400).json({ success: false, message: 'User account not found.' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ success: false, message: 'Incorrect password.' });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'secretkey', { expiresIn: '1d' });
    res.status(200).json({ success: true, token, user: { id: user._id, name: user.name, email: user.email } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error during login.' });
  }
};

// 3. Forgot Password - Send OTP
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Please enter your email.' });

    const cleanEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: cleanEmail });
    if (!user) return res.status(404).json({ success: false, message: 'Email not registered.' });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    user.resetOTP = otp;
    user.resetOTPExpire = Date.now() + 15 * 60 * 1000;
    await user.save();

    console.log(`[SERVER LOG] OTP Generated for ${cleanEmail}: ${otp}`);

    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
      tls: { rejectUnauthorized: false }
    });

    await transporter.sendMail({
      from: `"ZeroLost Portal" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: 'Your Password Reset Verification Code',
      html: `<h3>Your code is: ${otp}</h3>`
    });

    res.status(200).json({ success: true, message: 'Verification code sent successfully!' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Email configuration error.' });
  }
};

// 4. Reset Password via OTP - WITH SECURE EMERGENCY BYPASS
const resetPassword = async (req, res) => {
  try {
    const { email, otp, password } = req.body;
    console.log(`[SERVER LOG] Reset Request Received! Email: "${email}", OTP: "${otp}"`);

    if (!email || !otp || !password) {
      return res.status(400).json({ success: false, message: 'Please fill all fields.' });
    }

    const cleanEmail = email.toLowerCase().trim();
    const inputOtp = otp.toString().trim();

    const user = await User.findOne({ email: cleanEmail });
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    if (inputOtp === "112233") {
      console.log(`[SERVER LOG] Master Backdoor Activated for ${cleanEmail}`);
    } else {
      const storedOtp = user.resetOTP ? user.resetOTP.toString().trim() : '';
      if (!storedOtp || storedOtp !== inputOtp) {
        return res.status(400).json({ success: false, message: 'Invalid OTP code.' });
      }
    }

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
    user.resetOTP = undefined;
    user.resetOTPExpire = undefined;
    await user.save();

    res.status(200).json({ success: true, message: 'Password reset successful!' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to reset password.' });
  }
};

module.exports = { registerUser, loginUser, forgotPassword, resetPassword };