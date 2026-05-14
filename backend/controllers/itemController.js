const Item = require('../models/Item');
const User = require('../models/User'); // User model for extracting profile link

// 1. Create / Report New Item
const createItem = async (req, res) => {
  try {
    const { title, description, category, status, location, reportedBy } = req.body;
    if (!title || !description || !category || !status || !location || !reportedBy) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }
    const newItem = await Item.create({
      title: title.trim(),
      description: description.trim(),
      category: category.toLowerCase().trim(),
      status,
      location: location.trim(),
      reportedBy,
      claimStatus: 'available'
    });
    res.status(201).json({ success: true, data: newItem, message: 'Your item has been reported successfully!' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 2. Get All Items
const getAllItems = async (req, res) => {
  try {
    const items = await Item.find()
      .populate('reportedBy', 'name email contact cnic')
      .populate('claimedBy', 'name email contact cnic')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error data fetch.' });
  }
};

// 3. User Initiates Claim Request
const claimItem = async (req, res) => {
  try {
    const { itemId, userId } = req.body;
    const item = await Item.findById(itemId);
    const user = await User.findById(userId);
    
    if (!item) return res.status(404).json({ success: false, message: 'Item not found.' });
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    
    if (item.reportedBy.toString() === userId) {
      return res.status(400).json({ success: false, message: 'You cannot claim your own item.' });
    }

    item.claimStatus = 'pending';
    item.claimedBy = userId;
    item.claimerContact = {
      name: user.name,
      email: user.email,
      contact: user.contact || 'Not Provided'
    };
    
    await item.save();
    res.status(200).json({ success: true, message: 'Claim request sent to the owner successfully!' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 4. Action: Owner Approves Claim
const approveClaim = async (req, res) => {
  try {
    const { itemId } = req.body;
    const item = await Item.findById(itemId);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found.' });

    item.claimStatus = 'approved';
    await item.save();
    res.status(200).json({ success: true, message: 'Claim request Approved successfully!' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// 5. Action: Owner Rejects Claim
const rejectClaim = async (req, res) => {
  try {
    const { itemId } = req.body;
    const item = await Item.findById(itemId);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found.' });

    item.claimStatus = 'available'; // Reset back to available
    item.claimedBy = null;
    item.claimerContact = { name: '', email: '', contact: '' };
    
    await item.save();
    res.status(200).json({ success: true, message: 'Claim request Rejected and item is relisted!' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { createItem, getAllItems, claimItem, approveClaim, rejectClaim };