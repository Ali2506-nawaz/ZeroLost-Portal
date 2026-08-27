    const express = require("express");
    const mongoose = require("mongoose");
    const cors = require("cors");
    const dotenv = require("dotenv");
    const path = require("path");
    const bootstrapSuperAdmin = require("./utils/bootstrap");
    const { loadModel } = require('./services/imageService');
    dotenv.config();
    const app = express();

    app.use(express.json({ limit: "50mb" }));
    app.use(express.urlencoded({ limit: "50mb", extended: true }));
    // ✅ CORS with restricted origins
    const allowedOrigins = ["http://localhost:5173", "http://localhost:3000"];
    app.use(
        cors({
            origin: function (origin, callback) {
                if (!origin || allowedOrigins.includes(origin)) {
                    callback(null, true);
                } else {
                    callback(new Error("Not allowed by CORS"));
                }
            },
            credentials: true,
        }),
    );

    const connectDB = async () => {
        try {
            await mongoose.connect(process.env.MONGO_URI, {
                serverSelectionTimeoutMS: 30000,
                socketTimeoutMS: 45000,
                connectTimeoutMS: 30000,
            });
            console.log("✅ Connected to MongoDB");
            await bootstrapSuperAdmin();
            await loadModel();
        } catch (err) {
            console.error("❌ MongoDB connection error:", err.message);
            setTimeout(connectDB, 5000);
        }
    };

    connectDB();

    mongoose.connection.on("error", (err) => {
        console.error("MongoDB error:", err);
    });

    mongoose.connection.on("disconnected", () => {
        console.log("MongoDB disconnected, attempting to reconnect...");
        connectDB();
    });

    const authRoutes = require("./routes/authRoutes");
    const itemRoutes = require("./routes/itemRoutes");
    const userRoutes = require("./routes/userRoutes");
    const adminRoutes = require("./routes/adminRoutes");
    const supportRoutes = require("./routes/supportRoutes");

    app.use("/api/auth", authRoutes);
    app.use("/api/items", itemRoutes);
    app.use("/api/users", userRoutes);
    app.use("/api/admin", adminRoutes);
    app.use("/api/support", supportRoutes);

    app.get("/", (req, res) => {
        res.send("ZeroLost API Operational.");
    });

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => {
        console.log(`✅ 🚀 Server running on port ${PORT}`);
    });
