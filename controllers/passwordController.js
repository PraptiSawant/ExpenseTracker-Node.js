const { BrevoClient } = require('@getbrevo/brevo');
const User = require('../models/user');
const forgotPassword = require('../models/ForgotPasswordRequests');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const bcrypt = require('bcrypt');
const connection = require('../utils/db-connection');

const apiInstance = new BrevoClient({
    "apiKey": process.env.BREVO_API_KEY,
});

const forgotPasswordMail = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ message: 'Please enter your email address.' });
        }

        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(404).json({ message: 'No account found with this email.' });
        }

        const uuid = uuidv4();
        await forgotPassword.create({ id: uuid, isactive: true, userId: user.id });

        const resetUrl = `${process.env.BASE_URL}/password/resetpassword/${uuid}`;

        await apiInstance.transactionalEmails.sendTransacEmail({
            htmlContent:
                `<html>
        <body>
          <h3>Hello ${user.name},</h3>
          <p>We received a request to reset your password for Day-to-Day Expenses.</p>
          <p>Click the link below to reset your password (dummy link for now):</p>
          <a href="${resetUrl}">Reset Password</a>
        </body>
      </html>`,
            sender: {
                email: process.env.SENDER_EMAIL,
                name: 'Day-to-Day Expenses',
            },
            subject: "Reset Your Day-to-Day Expenses Password",
            to: [
                {
                    email: email,
                    name: user.name,
                },
            ],
        });

        res.status(200).json({
            message: 'Password reset email sent! Please check your inbox.'
        });
    } catch (err) {
        console.error('Brevo Email Error:', err.response?.body || err.message);
        res.status(500).json({ message: 'Failed to send reset email.' });
    }
};


const resetPasswordForm = async (req, res) => {
    try {
        const id = req.params.id;

        const resetRequest = await forgotPassword.findOne({
            where: { id: id, isactive: true }
        });

        if (!resetRequest) {
            return res.status(400).send('<h3>This password reset link is invalid or has already expired.</h3>');
        }

        res.status(200).sendFile(path.join(__dirname, '..', 'view', 'resetPassword.html'));
    } catch (err) {
        console.error('Reset Password Form Error:', err);
        res.status(500).json({ message: 'Internal server error.' });
    }
};


const updatePassword = async (req, res) => {
    const t = await connection.transaction();
    try {

        const { newPassword } = req.body;
        const id = req.params.id;

        const request = await forgotPassword.findOne({ where: { id, isactive: true } });
        if (!request) {
            await t.rollback()
            return res.status(404).json({ message: 'Request not found.' });
        }

        const user = await User.findOne({ where: { id: request.userId } });
        if (!user) {
            await t.rollback()
            return res.status(404).json({ message: 'User not found.' });
        }

        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

        await user.update({ password: hashedPassword }, { transaction: t });

        await request.update({ isactive: false }, { transaction: t });

        await t.commit();
        res.status(200).send();
    } catch (err) {
        await t.rollback();
        console.error('Brevo Email Error:', err.response?.body || err.message);
        res.status(500).json({ message: 'Failed to send reset email.' });
    }
};



module.exports = {
    resetPasswordForm,
    forgotPasswordMail,
    updatePassword
}