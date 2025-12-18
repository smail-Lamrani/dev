const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { connectToDatabase } = require('./database');
const eventRoutes = require('./routes/events');
const { signToken, verifyToken, JWT_SECRET, TOKEN_ALGORITHM, TOKEN_EXPIRATION_TIME } = require('./config/authConfig');

const app = express();
const PORT = process.env.PORT || 3000;

// Apply middleware
app.use(cors());
app.use(bodyParser.json());

// Initialize database connection
connectToDatabase();

// Apply routes
app.use('/api', eventRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Internal Server Error'});
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});