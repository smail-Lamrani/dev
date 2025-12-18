const jwt = require('jsonwebtoken');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET;
const TOKEN_ALGORITHM = process.env.TOKEN_ALGORITHM || 'HS256';
const TOKEN_EXPIRATION_TIME = process.env.TOKEN_EXPIRATION_TIME || '1d';

if (!JWT_SECRET) {
    throw new Error('JWT_SECRET is not defined in the environment variables.');
}

const signToken = (payload) => {
    return jwt.sign(payload, JWT_SECRET, { algorithm: TOKEN_ALGORITHM, expiresIn: TOKEN_EXPIRATION_TIME });
};

const verifyToken = (token) => {
    try {
        return jwt.verify(token, JWT_SECRET, { algorithms: [TOKEN_ALGORITHM] });
    } catch (error) {
        throw new Error('Invalid token.');
    }
};

module.exports = {
    signToken,
    verifyToken,
    JWT_SECRET,
    TOKEN_ALGORITHM,
    TOKEN_EXPIRATION_TIME
};