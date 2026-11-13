const nodemailer = require('nodemailer');

// Gmail SMTP transporter
// Configure via environment variables:
//   EMAIL_USER=yourname@gmail.com
//   EMAIL_PASS=your_app_password  (generate at https://myaccount.google.com/apppasswords)
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

const FROM_NAME = 'SmartSurplus AI';
const FROM_EMAIL = process.env.EMAIL_USER || 'noreply@smartsurplus.ai';

/**
 * Send a password reset verification code via email.
 */
const sendPasswordResetEmail = async (toEmail, userName, resetCode) => {
  const mailOptions = {
    from: `"${FROM_NAME}" <${FROM_EMAIL}>`,
    to: toEmail,
    subject: `🔐 SmartSurplus AI — Password Reset Code: ${resetCode}`,
    html: `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 520px; margin: 0 auto; background: #0F172A; border-radius: 16px; overflow: hidden; border: 1px solid #1E2F4D;">
        <div style="height: 6px; background: linear-gradient(90deg, #10b981, #06b6d4, #8b5cf6);"></div>
        <div style="padding: 32px 28px;">
          <h2 style="color: #ffffff; margin: 0 0 8px 0; font-size: 20px;">Password Reset Request</h2>
          <p style="color: #94a3b8; font-size: 14px; margin: 0 0 24px 0;">
            Hi <strong style="color: #ffffff;">${userName}</strong>, you requested a password reset for your SmartSurplus AI account.
          </p>
          <div style="background: #131F33; border: 1px solid #1E2F4D; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 24px;">
            <p style="color: #94a3b8; font-size: 12px; text-transform: uppercase; letter-spacing: 2px; margin: 0 0 8px 0;">Your Verification Code</p>
            <p style="color: #fbbf24; font-size: 36px; font-weight: bold; letter-spacing: 8px; font-family: monospace; margin: 0;">${resetCode}</p>
            <p style="color: #64748b; font-size: 11px; margin: 12px 0 0 0;">This code expires in <strong style="color: #f59e0b;">15 minutes</strong></p>
          </div>
          <p style="color: #64748b; font-size: 12px; margin: 0;">
            If you did not request this reset, please ignore this email. Your password will remain unchanged.
          </p>
        </div>
        <div style="padding: 16px 28px; background: #0B1320; border-top: 1px solid #1E2F4D;">
          <p style="color: #475569; font-size: 11px; margin: 0; text-align: center;">
            SmartSurplus AI — Intelligent Surplus Resource Matching Platform
          </p>
        </div>
      </div>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`[EMAIL] Password reset code sent to ${toEmail} — MessageId: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error(`[EMAIL ERROR] Failed to send password reset email to ${toEmail}:`, error.message);
    return { success: false, error: error.message };
  }
};

/**
 * Send a delivery handover OTP to the recipient via email.
 */
const sendDeliveryOtpEmail = async (toEmail, recipientName, otp, resourceTitle, driverName) => {
  const mailOptions = {
    from: `"${FROM_NAME}" <${FROM_EMAIL}>`,
    to: toEmail,
    subject: `📦 SmartSurplus AI — Delivery Verification PIN: ${otp}`,
    html: `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 520px; margin: 0 auto; background: #0F172A; border-radius: 16px; overflow: hidden; border: 1px solid #1E2F4D;">
        <div style="height: 6px; background: linear-gradient(90deg, #10b981, #f59e0b, #06b6d4);"></div>
        <div style="padding: 32px 28px;">
          <h2 style="color: #ffffff; margin: 0 0 8px 0; font-size: 20px;">Delivery Arriving Soon!</h2>
          <p style="color: #94a3b8; font-size: 14px; margin: 0 0 24px 0;">
            Hi <strong style="color: #ffffff;">${recipientName}</strong>, your food rescue delivery is on the way.
          </p>
          <div style="background: #131F33; border: 1px solid #1E2F4D; border-radius: 12px; padding: 20px; text-align: center; margin-bottom: 20px;">
            <p style="color: #94a3b8; font-size: 12px; text-transform: uppercase; letter-spacing: 2px; margin: 0 0 8px 0;">Your Handover Verification PIN</p>
            <p style="color: #fbbf24; font-size: 40px; font-weight: bold; letter-spacing: 10px; font-family: monospace; margin: 0;">${otp}</p>
            <p style="color: #64748b; font-size: 11px; margin: 12px 0 0 0;">Share this PIN with driver <strong style="color: #10b981;">${driverName}</strong> to verify delivery</p>
          </div>
          <div style="background: #131F33; border: 1px solid #1E2F4D; border-radius: 12px; padding: 16px; margin-bottom: 20px;">
            <p style="color: #64748b; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; margin: 0 0 6px 0;">Delivery Details</p>
            <p style="color: #ffffff; font-size: 14px; font-weight: 600; margin: 0;">${resourceTitle}</p>
          </div>
          <p style="color: #64748b; font-size: 12px; margin: 0;">
            Please provide this PIN only to your assigned delivery driver to confirm safe handover.
          </p>
        </div>
        <div style="padding: 16px 28px; background: #0B1320; border-top: 1px solid #1E2F4D;">
          <p style="color: #475569; font-size: 11px; margin: 0; text-align: center;">
            SmartSurplus AI — Zero-Waste Food Rescue Network
          </p>
        </div>
      </div>
    `
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`[EMAIL] Delivery OTP sent to ${toEmail} — MessageId: ${info.messageId}`);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error(`[EMAIL ERROR] Failed to send delivery OTP to ${toEmail}:`, error.message);
    return { success: false, error: error.message };
  }
};

module.exports = {
  sendPasswordResetEmail,
  sendDeliveryOtpEmail
};

