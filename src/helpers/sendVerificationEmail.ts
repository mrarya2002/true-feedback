import VerificationEmail from "../../emails/VerificationEmail";
import { resend } from "@/lib/resend";
import { ApiResponse } from '@/types/ApiResponse';


// export async function sendVerificationEmail(
//   email: string,
//   username: string,
//   verifyCode: string
// ): Promise<ApiResponse> {
//   try {
//     await resend.emails.send({
//       from: 'onboarding@resend.dev',
//       to: email,
//       subject: 'Mystery Message Verification Code',
//       react:VerificationEmail({username,otp:verifyCode}),
//     });
//     return { success: true, message: 'Verification email sent successfully.' };
//   } catch (emailError) {
//     console.error('Error sending verification email:', emailError);
//     return { success: false, message: 'Failed to send verification email.' };
//   }
// }


// Small helper to prevent HTML injection in emails
const escapeHtml = (v: string) =>
  v
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export async function sendVerificationEmail(
  email: string,
  username: string,
  verifyCode: string
): Promise<ApiResponse> {
  const safeName = escapeHtml(username || "");
  const safeCode = escapeHtml(verifyCode || "");

  const subject = "Your Verification Code";

  const text = `Hello ${username},

Thank you for registering. Please use the following verification code to complete your registration:

${verifyCode}

If you did not request this code, please ignore this email.
`;

  // Keep email HTML simple & table-based for broad client support
  const html = `<!DOCTYPE html>
<html lang="en" dir="ltr">
  <head>
    <meta charset="utf-8" />
    <meta http-equiv="x-ua-compatible" content="ie=edge" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${subject}</title>
    <style>
      /* Client resets */
      body, table, td, a { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; }
      img { border: 0; line-height: 100%; outline: none; text-decoration: none; }
      table { border-collapse: collapse !important; }
      body { margin: 0 !important; padding: 0 !important; background-color: #f6f7f9; color: #111827; }
      /* Container */
      .wrapper { width: 100%; background-color: #f6f7f9; padding: 24px 0; }
      .container { width: 100%; max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e5e7eb; }
      .header { padding: 24px 24px 0 24px; }
      .title { margin: 0; font-size: 20px; font-weight: 700; color: #111827; }
      .content { padding: 16px 24px 24px 24px; font-size: 16px; line-height: 1.6; color: #111827; }
      .greeting { font-size: 18px; font-weight: 600; margin: 12px 0 8px; }
      .code-box { margin: 16px 0 20px; }
      .code { display: inline-block; font-size: 24px; letter-spacing: 4px; font-weight: 700; padding: 12px 16px; border-radius: 10px; border: 1px solid #e5e7eb; background: #f9fafb; }
      .muted { color: #6b7280; font-size: 14px; }
      .footer { padding: 16px 24px 24px 24px; text-align: center; color: #9ca3af; font-size: 12px; }
      @media (prefers-color-scheme: dark) {
        body { background-color: #0b0f14; color: #e5e7eb; }
        .container { background: #0f172a; border-color: #1f2937; }
        .title, .content { color: #e5e7eb; }
        .code { background: #111827; border-color: #374151; color: #f3f4f6; }
        .muted { color: #9ca3af; }
        .footer { color: #6b7280; }
      }
      @media only screen and (max-width: 600px) {
        .content, .header, .footer { padding-left: 16px; padding-right: 16px; }
        .code { font-size: 22px; letter-spacing: 3px; }
      }
    </style>
  </head>
  <body>
    <div class="wrapper">
      <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
        <tr>
          <td align="center">
            <table role="presentation" class="container">
              <tr>
                <td class="header">
                  <h1 class="title">Verification Code</h1>
                </td>
              </tr>
              <tr>
                <td class="content">
                  <div class="greeting">Hello ${safeName},</div>
                  <p>Thank you for registering. Please use the following verification code to complete your registration:</p>
                  <div class="code-box">
                    <span class="code">${safeCode}</span>
                  </div>
                  <p class="muted">If you did not request this code, please ignore this email.</p>
                </td>
              </tr>
              <tr>
                <td class="footer">
                  © ${new Date().getFullYear()} Mystery Message
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </div>
  </body>
</html>`;

  try {
    await resend.emails.send({
      from: "onboarding@resend.dev", // must be a verified domain/sender in Resend
      to: email,
      subject,
      html,
      text, // good for spam filters + clients that don't render HTML
    });

    return { success: true, message: "Verification email sent successfully." };
  } catch (emailError) {
    console.error("Error sending verification email:", emailError);
    return { success: false, message: "Failed to send verification email." };
  }
}
