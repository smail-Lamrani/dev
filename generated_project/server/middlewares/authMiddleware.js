const express = require('express');
const jwt = require('jsonwebtoken');

const secretKey = 'your_secret_key_here'; // Replace with your actual secret key

function checkAuth(req, res, next) {
    const token = req.headers.authorization;

    if (!token) {
        return res.status(401).json({ message: 'No token provided' });
    }

    try {
        const decoded = jwt.verify(token, secretKey);
        req.user = decoded; // Add user info to the request object
        next(); // Proceed to the next middleware or route handler
    } catch (error) {
        return res.status(403).json({ message: 'Failed to authenticate token' });
    }
}

module.exports = { checkAuth };