import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Create nodemailer transporter
 */
const createTransporter = () => {
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT || '587'),
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
  return transporter;
};

/**
 * Send AI recommendations email to user
 */
export const sendRecommendationsEmail = async (user, recommendations) => {
  try {
    const transporter = createTransporter();

    // HTML email template
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #4F46E5;">📧 Your Personalized AI Scheme Recommendations</h2>
        <p>Hi <strong>${user.name}</strong>,</p>
        <p>Here are the top schemes recommended for you by our AI system:</p>
        
        <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
          <thead>
            <tr style="background-color: #4F46E5; color: white;">
              <th style="padding: 12px; text-align: left;">Scheme</th>
              <th style="padding: 12px; text-align: left;">Match Score</th>
              <th style="padding: 12px; text-align: left;">Why Recommended</th>
            </tr>
          </thead>
          <tbody>
            ${recommendations.map((rec, index) => `
              <tr style="border-bottom: 1px solid #eee;">
                <td style="padding: 12px;"><strong>${rec.schemeName || rec.scheme_id || 'Scheme'}</strong></td>
                <td style="padding: 12px;"><span style="background: #10B981; color: white; padding: 4px 8px; border-radius: 12px; font-size: 12px;">${rec.match_score || 'High'}</span></td>
                <td style="padding: 12px; color: #6B7280;">${rec.reason || 'Great match for your profile!'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div style="background: #F3F4F6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Profile Used:</strong></p>
          <ul>
            <li>Age: ${user.age}</li>
            <li>State: ${user.state}</li>
            <li>Category: ${user.category}</li>
            <li>Income: ${user.income}</li>
            <li>Education: ${user.education_level}</li>
          </ul>
        </div>

        <p>Login to <a href="http://localhost:3000">your dashboard</a> to apply instantly!</p>
        <p>Best,<br><strong>Smart Scheme AI Team</strong></p>
      </div>
    `;

    const info = await transporter.sendMail({
      from: `"Smart Scheme AI" <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: 'Your Personalized Government Scheme Recommendations',
      html: htmlContent,
    });

    console.log('Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };

  } catch (error) {
    console.error('Email error:', error);
    return { success: false, error: error.message };
  }
};

