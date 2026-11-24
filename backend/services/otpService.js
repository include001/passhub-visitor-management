const crypto = require('crypto');
const { sendSMS, sendEmail } = require('./notificationService');

/**
 * Generate a 6-digit numerical OTP
 */
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Send OTP via SMS and Email to visitor
 * @param {Object} visitor - Visitor object
 * @returns {Promise<string>} OTP Code
 */
const sendVisitorOTP = async (visitor) => {
  const otp = generateOTP();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes validity

  visitor.otpCode = otp;
  visitor.otpExpiresAt = expiresAt;
  await visitor.save();

  // Dispatch via SMS / Email simulation
  if (visitor.phone) {
    await sendSMS({
      to: visitor.phone,
      message: `Your PassHub verification code is ${otp}. Valid for 10 minutes. Do not share this code.`,
    });
  }

  if (visitor.email) {
    await sendEmail({
      to: visitor.email,
      subject: 'PassHub Verification Code',
      text: `Your visitor verification code is: ${otp}. It expires in 10 minutes.`,
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #1e293b;">
          <h2>Visitor Verification Code</h2>
          <p>Please enter the following 6-digit OTP to verify your identity and generate your visitor pass:</p>
          <div style="font-size: 28px; font-weight: bold; letter-spacing: 4px; color: #16a34a; margin: 20px 0;">${otp}</div>
          <p style="color: #64748b;">This code is valid for 10 minutes. If you did not request this, please ignore this email.</p>
        </div>
      `,
    });
  }

  return otp;
};

/**
 * Verify OTP against visitor record
 * @param {Object} visitor - Visitor object
 * @param {string} inputOtp - User provided OTP
 * @returns {boolean}
 */
const verifyVisitorOTP = async (visitor, inputOtp) => {
  if (!visitor.otpCode || !visitor.otpExpiresAt) {
    return { success: false, message: 'No OTP requested or code expired' };
  }

  if (new Date() > visitor.otpExpiresAt) {
    return { success: false, message: 'OTP has expired. Please request a new one.' };
  }

  if (visitor.otpCode !== inputOtp.trim()) {
    return { success: false, message: 'Invalid verification code.' };
  }

  // Clear OTP and mark verified
  visitor.isOtpVerified = true;
  visitor.otpCode = undefined;
  visitor.otpExpiresAt = undefined;
  await visitor.save();

  return { success: true, message: 'OTP verified successfully.' };
};

module.exports = {
  generateOTP,
  sendVisitorOTP,
  verifyVisitorOTP,
};
