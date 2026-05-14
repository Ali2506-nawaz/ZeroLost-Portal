const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true },
  status: { type: String, enum: ['lost', 'found'], required: true },
  location: { type: String, required: true },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  // Naye Fields Jo Claim System Ko Chalaenge
  claimStatus: { 
    type: String, 
    enum: ['available', 'pending', 'approved', 'rejected'], 
    default: 'available' 
  },
  claimedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    default: null 
  },
  claimerContact: {
    name: { type: String, default: '' },
    email: { type: String, default: '' },
    contact: { type: String, default: '' }
  }
}, { timestamps: true });

module.exports = mongoose.model('Item', itemSchema);