const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/adminMiddleware");
const {
  getStats,
  getUsers,
  toggleSuspendUser,
  deleteUser,
  toggleUserRole,
  getItems,
  toggleVerifyItem,
  toggleFlagItem,
  deleteItem,
  getActivityLogs,
} = require("../controllers/adminController");

// All routes require authentication AND admin role
router.use(authMiddleware, isAdmin);

// Stats
router.get("/stats", getStats);

// Users
router.get("/users", getUsers);
router.put("/users/:id/suspend", toggleSuspendUser);
router.put("/users/:id/role", toggleUserRole);
router.delete("/users/:id", deleteUser);

// Items
router.get("/items", getItems);
router.put("/items/:id/verify", toggleVerifyItem);
router.put("/items/:id/flag", toggleFlagItem);
router.delete("/items/:id", deleteItem);

// Activity Logs
router.get("/activity-logs", getActivityLogs);

module.exports = router;
