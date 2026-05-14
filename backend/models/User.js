const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide your full name'],
    trim: true
  },
  email: {
    type: String,
    required: [true, 'Please provide your email address'],
    unique: true,
    trim: true
  },
  contact: {
    type: String,
    required: [true, 'Please provide your contact number'],
    trim: true
  },
  cnic: {
    type: String,
    default: ''
  },
  password: {
    type: String,
    required: [true, 'Please provide a secure password']
  },
  resetOTP: String,          // Added for numeric OTP code
  resetOTPExpire: Date,      // Added for OTP expiration time
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', UserSchema);