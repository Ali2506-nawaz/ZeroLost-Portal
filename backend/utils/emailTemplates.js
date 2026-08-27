const brandGradient = "linear-gradient(135deg, #06b6d4, #10b981)";

// Always dark theme
const darkBg = "#0f172a";
const cardBgDark = "#1e293b";
const textWhite = "#f1f5f9";
const otpBg = "#0f172a";
const otpBorder = "#334155";
const footerText = "#94a3b8";

function wrapTemplate(title, contentHtml) {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    /* Basic reset for email clients that support style tags */
    body {
      margin: 0;
      padding: 20px 0;
      background-color: ${darkBg};
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      text-align: center; /* Forces injected buttons to center */
    }
    /* Fallback for Outlook */
    .ExternalClass, .ReadMsgBody {
      width: 100%;
      background-color: ${darkBg};
    }
    /* Main content table – centered and fixed width */
    .email-table {
      width: 100%;
      max-width: 560px;
      margin: 0 auto;
      background-color: ${cardBgDark};
      border-radius: 32px;
      border-collapse: separate;
      overflow: hidden;
      box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5);
      border: 1px solid rgba(6, 182, 212, 0.2);
    }
    /* Responsive on mobile */
    @media (max-width: 600px) {
      .email-table {
        width: 95% !important;
      }
      .otp-box {
        font-size: 28px !important;
        letter-spacing: 6px !important;
        padding: 16px !important;
      }
      .content-cell {
        padding: 24px 20px !important;
      }
      .header-cell {
        padding: 32px 24px !important;
      }
      .header-cell h1 {
        font-size: 24px !important;
      }
    }
  </style>
</head>
<body style="margin:0; padding:20px 0; background-color:${darkBg}; text-align:center;">
  <!-- Centered outer table – this is the key to centering the injected "Show quoted text" button -->
  <table width="100%" cellpadding="0" cellspacing="0" border="0" align="center" bgcolor="${darkBg}" style="background-color:${darkBg}; width:100%;">
    <tr>
      <td align="center" style="padding:0; text-align:center;">
        <!-- Main content table with fixed max-width -->
        <table width="100%" cellpadding="0" cellspacing="0" border="0" align="center" class="email-table" style="max-width:560px; width:100%; background-color:${cardBgDark}; border-radius:32px; border-collapse:separate; overflow:hidden; box-shadow:0 25px 50px -12px rgba(0,0,0,0.5); border:1px solid rgba(6,182,212,0.2);">
          <!-- Header row -->
          <tr>
            <td class="header-cell" align="center" style="background:${brandGradient}; padding:32px 24px; text-align:center;">
              <h1 style="margin:0; font-size:28px; font-weight:800; letter-spacing:-0.5px; color:#ffffff;">🔐 ZEROLOST</h1>
              <p style="margin:8px 0 0; font-size:14px; opacity:0.9; color:#ffffff;">Campus Lost & Found Portal</p>
            </td>
          </tr>
          <!-- Content row -->
          <tr>
            <td class="content-cell" align="left" style="padding:32px 28px; text-align:left;">
              ${contentHtml}
            </td>
          </tr>
          <!-- Footer row -->
          <tr>
            <td align="center" style="padding:20px; text-align:center; border-top:1px solid ${otpBorder}; color:${footerText}; font-size:12px;">
              <p style="margin:0;">ZeroLost – Secure & Trusted</p>
              <p style="margin:4px 0 0;">This is an automated message, please do not reply.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

exports.verifyEmailTemplate = (name, otp) => {
  const content = `
    <h2 style="margin:0 0 8px; font-size:22px; color:${textWhite};">Hello ${name},</h2>
    <p style="margin:0 0 16px; line-height:1.5; color:${textWhite};">Thank you for joining ZeroLost. To complete your registration, please verify your email address with the OTP below.</p>
    <div class="otp-box" style="background:${otpBg}; border:1px solid ${otpBorder}; border-radius:20px; padding:20px; text-align:center; font-size:36px; font-weight:800; letter-spacing:10px; font-family:'SF Mono','Fira Code',monospace; color:${textWhite}; margin:24px 0; word-break:break-all;">${otp}</div>
    <p style="margin:0 0 16px; line-height:1.5; color:${textWhite};">This OTP is valid for <strong style="color:#06b6d4;">5 minutes</strong>.</p>
    <p style="margin:0; line-height:1.5; color:${textWhite};">If you didn't create an account, please ignore this email.</p>
  `;
  return wrapTemplate("Verify Your Email", content);
};
exports.supportMessageTemplate = (userName, subject, message) => `
  <h2>📩 Support Request from ${userName}</h2>
  <p><strong>Subject:</strong> ${subject}</p>
  <p><strong>Message:</strong></p>
  <p>${message}</p>
  <p>Reply in Admin Panel.</p>
`;

exports.supportReplyTemplate = (userName, subject, reply) => `
  <h2>📩 Admin Reply</h2>
  <p><strong>Subject:</strong> ${subject}</p>
  <p><strong>Reply:</strong></p>
  <p>${reply}</p>
  <p>You can view this in your dashboard.</p>
`;
exports.twoFactorOtpTemplate = (name, otp) => {
  const content = `
    <h2 style="margin:0 0 8px; font-size:22px; color:${textWhite};">Two‑Factor Authentication</h2>
    <p style="margin:0 0 16px; line-height:1.5; color:${textWhite};">Hi ${name},</p>
    <p style="margin:0 0 16px; line-height:1.5; color:${textWhite};">Your login requires an extra security step. Use the OTP below to complete sign‑in.</p>
    <div class="otp-box" style="background:${otpBg}; border:1px solid ${otpBorder}; border-radius:20px; padding:20px; text-align:center; font-size:36px; font-weight:800; letter-spacing:10px; font-family:'SF Mono','Fira Code',monospace; color:${textWhite}; margin:24px 0; word-break:break-all;">${otp}</div>
    <p style="margin:0 0 16px; line-height:1.5; color:${textWhite};">This code expires in <strong style="color:#06b6d4;">5 minutes</strong>.</p>
    <p style="margin:0; line-height:1.5; color:${textWhite};">If you did not attempt to log in, please change your password immediately.</p>
  `;
  return wrapTemplate("Your 2FA Code", content);
};

exports.emailChangeOldOtpTemplate = (name, oldEmail, newEmail, otp) => {
  const content = `
    <h2 style="margin:0 0 8px; font-size:22px; color:${textWhite};">Email Change Request – OLD EMAIL</h2>
    <p style="margin:0 0 16px; line-height:1.5; color:${textWhite};">Hello ${name},</p>
    <p style="margin:0 0 16px; line-height:1.5; color:${textWhite};">You requested to change your email from <strong style="color:#06b6d4;">${oldEmail}</strong> to <strong style="color:#06b6d4;">${newEmail}</strong>.</p>
    <p style="margin:0 0 16px; line-height:1.5; color:${textWhite};"><strong style="color:#06b6d4;">This OTP is for your OLD email address.</strong> Use it to confirm the change:</p>
    <div class="otp-box" style="background:${otpBg}; border:1px solid ${otpBorder}; border-radius:20px; padding:20px; text-align:center; font-size:36px; font-weight:800; letter-spacing:10px; font-family:'SF Mono','Fira Code',monospace; color:${textWhite}; margin:24px 0; word-break:break-all;">${otp}</div>
    <p style="margin:0; line-height:1.5; color:${textWhite};">This OTP is valid for 5 minutes. If you did not initiate this, please ignore this email.</p>
  `;
  return wrapTemplate("Confirm Email Change (Old Email)", content);
};

exports.emailChangeNewOtpTemplate = (name, newEmail, otp) => {
  const content = `
    <h2 style="margin:0 0 8px; font-size:22px; color:${textWhite};">Email Change Request – NEW EMAIL</h2>
    <p style="margin:0 0 16px; line-height:1.5; color:${textWhite};">Hi ${name},</p>
    <p style="margin:0 0 16px; line-height:1.5; color:${textWhite};">We received a request to associate this email address (${newEmail}) with your ZeroLost account.</p>
    <p style="margin:0 0 16px; line-height:1.5; color:${textWhite};"><strong style="color:#06b6d4;">This OTP is for your NEW email address.</strong> Use it to verify:</p>
    <div class="otp-box" style="background:${otpBg}; border:1px solid ${otpBorder}; border-radius:20px; padding:20px; text-align:center; font-size:36px; font-weight:800; letter-spacing:10px; font-family:'SF Mono','Fira Code',monospace; color:${textWhite}; margin:24px 0; word-break:break-all;">${otp}</div>
    <p style="margin:0; line-height:1.5; color:${textWhite};">Valid for 5 minutes.</p>
  `;
  return wrapTemplate("Verify New Email", content);
};

exports.passwordResetOtpTemplate = (name, otp) => {
  const content = `
    <h2 style="margin:0 0 8px; font-size:22px; color:${textWhite};">Reset Your Password</h2>
    <p style="margin:0 0 16px; line-height:1.5; color:${textWhite};">Hi ${name},</p>
    <p style="margin:0 0 16px; line-height:1.5; color:${textWhite};">You requested to reset your password. Use the OTP below:</p>
    <div class="otp-box" style="background:${otpBg}; border:1px solid ${otpBorder}; border-radius:20px; padding:20px; text-align:center; font-size:36px; font-weight:800; letter-spacing:10px; font-family:'SF Mono','Fira Code',monospace; color:${textWhite}; margin:24px 0; word-break:break-all;">${otp}</div>
    <p style="margin:0 0 16px; line-height:1.5; color:${textWhite};">This OTP expires in <strong style="color:#06b6d4;">5 minutes</strong>.</p>
    <p style="margin:0; line-height:1.5; color:${textWhite};">If you didn't request this, please ignore this email.</p>
  `;
  return wrapTemplate("Password Reset OTP", content);
};

exports.emailVerificationReminder = (name, otp) => {
  const content = `
    <h2 style="margin:0 0 8px; font-size:22px; color:${textWhite};">Almost there, ${name}!</h2>
    <p style="margin:0 0 16px; line-height:1.5; color:${textWhite};">Please verify your email to access all features.</p>
    <div class="otp-box" style="background:${otpBg}; border:1px solid ${otpBorder}; border-radius:20px; padding:20px; text-align:center; font-size:36px; font-weight:800; letter-spacing:10px; font-family:'SF Mono','Fira Code',monospace; color:${textWhite}; margin:24px 0; word-break:break-all;">${otp}</div>
    <p style="margin:0; line-height:1.5; color:${textWhite};">OTP valid for 5 minutes.</p>
  `;
  return wrapTemplate("Verify Your Email", content);
};

exports.supportNotificationTemplate = ({ from, subject, message, attachments = [], conversationLink, isAdmin = false }) => {
  const brandColor = "#06b6d4";
  const borderColor = "#334155";

  let attachmentsHtml = '';
  if (attachments.length > 0) {
    attachmentsHtml = `
      <div style="margin: 20px 0 10px;">
        <p style="margin: 0 0 8px; font-size: 16px; font-weight: 600; color: #f1f5f9;">📎 Attachments (${attachments.length})</p>
        <ul style="list-style: none; padding: 0; margin: 0;">
    `;
    attachments.forEach(att => {
      const fileUrl = `http://localhost:5000/api/support/download/${att.filename}`;
      attachmentsHtml += `
        <li style="padding: 8px 0; border-bottom: 1px solid ${borderColor}; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap;">
          <span style="font-size: 15px; color: #f1f5f9; word-break: break-word; flex: 1; margin-right: 10px;">📄 ${att.originalName}</span>
          <span style="white-space: nowrap; font-size: 14px;">
            <a href="${fileUrl}" target="_blank" style="color: ${brandColor}; text-decoration: underline; margin-right: 12px;">View</a>
            <a href="${fileUrl}" download="${att.originalName}" style="color: ${brandColor}; text-decoration: underline;">Download</a>
          </span>
        </li>
      `;
    });
    attachmentsHtml += `
        </ul>
      </div>
    `;
  }

  const content = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #e2e8f0; max-width: 560px; margin: 0 auto; line-height: 1.6;">
      <!-- Header -->
      <div style="text-align: center; padding: 20px 0 16px; border-bottom: 1px solid ${borderColor};">
        <span style="font-size: 28px; font-weight: 700; color: ${brandColor};">ZeroLost</span>
        <span style="font-size: 14px; color: #94a3b8; display: block; margin-top: 4px;">Campus Lost & Found</span>
      </div>

      <!-- Greeting -->
      <div style="padding: 24px 0 8px;">
        <p style="margin: 0; font-size: 18px; font-weight: 600; color: #f1f5f9;">${isAdmin ? '🛡️ New Support Activity' : '💬 New Message'}</p>
      </div>

      <!-- From & Subject -->
      <div style="padding: 4px 0 12px; font-size: 16px;">
        <p style="margin: 4px 0;"><strong style="color: #f1f5f9;">From:</strong> ${from}</p>
        <p style="margin: 4px 0;"><strong style="color: #f1f5f9;">Subject:</strong> ${subject}</p>
      </div>

      <!-- Message -->
      <div style="background: #1e293b; border-radius: 12px; padding: 16px 20px; margin: 12px 0 16px; border: 1px solid ${borderColor};">
        <p style="margin: 0; font-size: 17px; white-space: pre-wrap; word-break: break-word; color: #f1f5f9;">${message}</p>
      </div>

      <!-- Attachments -->
      ${attachmentsHtml}

      <!-- Conversation Link -->
      <div style="padding: 16px 0 8px; text-align: center;">
        <a href="${conversationLink}" style="color: ${brandColor}; font-size: 16px; font-weight: 600; text-decoration: underline; letter-spacing: 0.2px;">View Full Conversation →</a>
      </div>

      <!-- Footer -->
      <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid ${borderColor}; font-size: 13px; color: #94a3b8; text-align: center;">
        This is an automated message from ZeroLost. Please do not reply directly to this email.
      </div>
    </div>
  `;

  return wrapTemplate('Support Notification', content);
};