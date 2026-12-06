const { BrevoClient } = require('@getbrevo/brevo');
const User = require('../models/user');

const apiInstance = new BrevoClient({
    "apiKey": process.env.BREVO_API_KEY,
});

exports.forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        console.log(apiInstance);

        if (!email) {
            return res.status(400).json({ message: 'Please enter your email address.' });
        }

        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(404).json({ message: 'No account found with this email.' });
        }

        await apiInstance.transactionalEmails.sendTransacEmail({
            htmlContent:
                `<html>
        <body>
          <h3>Hello ${user.name},</h3>
          <p>We received a request to reset your password for Day-to-Day Expenses.</p>
          <p>Click the link below to reset your password (dummy link for now):</p>
          <a href="http://localhost:3000/password/resetpassword/dummy-id">Reset Password</a>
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
