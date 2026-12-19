const jwt = require('jsonwebtoken');
const db = require('../database/db');

const JWT_SECRET = process.env.JWT_SECRET || 'apex_erp_super_secret_jwt_key_2026';

const isValidAuthToken = async (req, res, next) => {
  try {
    let token = null;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        result: null,
        message: 'No authorization token was provided. Please log in.',
      });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const admin = await db.collection('admins').findById(decoded.id);

    if (!admin) {
      return res.status(401).json({
        success: false,
        result: null,
        message: 'Invalid session or user not found.',
      });
    }

    req.user = admin;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      result: null,
      message: 'Session expired or invalid authentication token.',
      error: error.message,
    });
  }
};

module.exports = {
  isValidAuthToken,
  JWT_SECRET,
};

