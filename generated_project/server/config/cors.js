const cors = require('cors');

const corsOptions = {
  origin: 'http://localhost:3000', // Update this to your frontend URL
  methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
};

module.exports = cors(corsOptions);