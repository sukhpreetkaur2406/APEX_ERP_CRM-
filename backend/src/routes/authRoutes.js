const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { isValidAuthToken } = require('../middlewares/auth');
const { catchErrors } = require('../middlewares/errorHandler');

router.post('/login', catchErrors(authController.login));
router.post('/logout', isValidAuthToken, catchErrors(authController.logout));
router.get('/current', isValidAuthToken, catchErrors(authController.current));
router.patch('/profile', isValidAuthToken, catchErrors(authController.updateProfile));
router.patch('/password', isValidAuthToken, catchErrors(authController.updatePassword));

module.exports = router;

