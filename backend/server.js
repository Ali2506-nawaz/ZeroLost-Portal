// Import required external modules
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config(); // Load environment variables from the .env file

// Import routes
const authRoutes = require('./routes/authRoutes');
const itemRoutes = require('./routes/itemRoutes'); // Imported Item Routes

// Initialize the Express application
const app = express();

// Enable Cross-Origin Resource Sharing (CORS) and JSON parsing middleware
app.use(cors());
app.use(express.json());

// Register API Routes
app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes); // Registered Item Routes

// Fetch the MongoDB URI from environment variables
const mongoURI = process.env.MONGO_URI;

// Establish connection to the MongoDB Cloud Database
mongoose.connect(mongoURI)
    .then(() => console.log('Successfully connected to MongoDB Cloud Database! 🍃'))
    .catch((error) => console.error('Database connection error:', error));

// Define a test route to verify if the server is running successfully
app.get('/', (req, res) => {
    res.status(200).send('ZeroLost Backend Server is running successfully! 🎉');
});

// Configure the port and start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
    console.log(`Server successfully started on port: ${PORT}`);
    
    // Automatically open the browser once the server starts
    try {
        const open = (await import('open')).default;
        await open(`http://localhost:${PORT}`);
        console.log(`Successfully opened browser at http://localhost:${PORT}`);
    } catch (error) {
        console.error('Error opening browser automatically:', error);
    }
});