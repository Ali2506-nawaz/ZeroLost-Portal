const express = require('express');
const router = express.Router();
const { createItem, getAllItems, claimItem, approveClaim, rejectClaim } = require('../controllers/itemController');

router.get('/', getAllItems);
router.post('/', createItem);
router.post('/claim', claimItem);
router.post('/claim/approve', approveClaim);
router.post('/claim/reject', rejectClaim);

module.exports = router;