const express = require('express');
const router = express.Router();
const passwordController = require('../controllers/passwordController');

router.post('/forgotpassword', passwordController.forgotPasswordMail);
router.get('/resetpassword/:id', passwordController.resetPasswordForm);
router.post('/updatepassword/:id', passwordController.updatePassword);

module.exports = router;
