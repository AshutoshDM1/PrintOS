import { SeverityNumber } from '@opentelemetry/api-logs';
import { after, NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { flushPostHogLogs, getPostHogLogger } from '../../../../../instrumentation';

const resendApiKey = process.env.RESEND_API;

if (!resendApiKey) {
  throw new Error('Missing required environment variable: RESEND_API');
}

const resend = new Resend(resendApiKey);
const postHogLogger = getPostHogLogger('opnixlabs.posthog-contact-email');

const FROM_EMAIL = process.env.FROM_EMAIL || 'OpnixLabs <contact@contact.opnixlabs.com>';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'shivam@opnixlabs.com';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function getUserEmailTemplate(fullName: string, message: string): string {
  const safeName = escapeHtml(fullName);
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br />');

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Thank you for contacting OpnixLabs</title>
</head>
<body style="margin: 0; padding: 32px 16px; background-color: #f3f4f6; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #374151; -webkit-font-smoothing: antialiased;">
  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 540px; background-color: #ffffff; border-radius: 16px; border: 1px solid #e5e7eb; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03);">
          <!-- Top Blue Header Banner -->
          <tr>
            <td style="background-color: #2563eb; padding: 24px 28px; text-align: left;">
              <h1 style="margin: 0; color: #ffffff; font-size: 22px; font-weight: 700; letter-spacing: -0.02em;">
                Message Received
              </h1>
            </td>
          </tr>

          <!-- Email Content Body -->
          <tr>
            <td style="padding: 32px 28px 24px 28px;">
              <p style="margin: 0 0 18px 0; font-size: 16px; font-weight: 600; color: #111827;">
                Hi ${safeName},
              </p>

              <p style="margin: 0 0 16px 0; font-size: 14px; line-height: 1.6; color: #4b5563;">
                Thank you for reaching out to <strong>OpnixLabs</strong>.
              </p>

              <p style="margin: 0 0 20px 0; font-size: 14px; line-height: 1.6; color: #4b5563;">
                We have received your message and our technical team is already reviewing your inquiry. We typically respond within <strong>24 business hours</strong>.
              </p>

              <!-- Message Summary Box -->
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin: 20px 0; background-color: #f9fafb; border-left: 3px solid #2563eb; border-radius: 6px; padding: 14px 16px;">
                <tr>
                  <td>
                    <p style="margin: 0 0 6px 0; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: #6b7280;">
                      Your Message
                    </p>
                    <p style="margin: 0; font-size: 13px; line-height: 1.5; color: #374151; font-style: italic;">
                      "${safeMessage}"
                    </p>
                  </td>
                </tr>
              </table>

              <!-- Call to Action Button -->
              <table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin: 26px 0 24px 0;">
                <tr>
                  <td align="center" style="border-radius: 8px; background-color: #2563eb;">
                    <a href="https://opnixlabs.com" target="_blank" style="display: inline-block; padding: 12px 24px; font-size: 14px; font-weight: 600; color: #ffffff; text-decoration: none; border-radius: 8px;">
                      Visit Website
                    </a>
                  </td>
                </tr>
              </table>

              <p style="margin: 0 0 24px 0; font-size: 13px; line-height: 1.6; color: #6b7280;">
                For any immediate assistance, feel free to reply directly to this email or reach us at
                <a href="mailto:shivam@opnixlabs.com" style="color: #2563eb; text-decoration: none; font-weight: 500;">shivam@opnixlabs.com</a>.
              </p>

              <hr style="border: 0; border-top: 1px solid #f3f4f6; margin: 24px 0 20px 0;" />

              <p style="margin: 0; font-size: 13px; color: #9ca3af;">
                Regards,
              </p>
              <p style="margin: 4px 0 0 0; font-size: 14px; font-weight: 700; color: #111827;">
                Team OpnixLabs
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;
}

function getAdminEmailTemplate(fullName: string, email: string, message: string): string {
  const safeName = escapeHtml(fullName);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\n/g, '<br />');

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>New Contact Request - OpnixLabs</title>
</head>
<body style="margin: 0; padding: 32px 16px; background-color: #f3f4f6; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #374151;">
  <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 540px; background-color: #ffffff; border-radius: 16px; border: 1px solid #e5e7eb; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);">
          <!-- Top Blue Header Banner -->
          <tr>
            <td style="background-color: #2563eb; padding: 24px 28px; text-align: left;">
              <h1 style="margin: 0; color: #ffffff; font-size: 20px; font-weight: 700;">
                New Contact Form Submission
              </h1>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding: 28px;">
              <table role="presentation" width="100%" border="0" cellspacing="0" cellpadding="0" style="margin-bottom: 20px;">
                <tr>
                  <td style="padding: 6px 0; font-size: 13px; color: #6b7280; width: 80px;"><strong>Name:</strong></td>
                  <td style="padding: 6px 0; font-size: 14px; color: #111827; font-weight: 600;">${safeName}</td>
                </tr>
                <tr>
                  <td style="padding: 6px 0; font-size: 13px; color: #6b7280;"><strong>Email:</strong></td>
                  <td style="padding: 6px 0; font-size: 14px; color: #2563eb;">
                    <a href="mailto:${safeEmail}" style="color: #2563eb; text-decoration: none;">${safeEmail}</a>
                  </td>
                </tr>
              </table>

              <div style="background-color: #f9fafb; border-left: 3px solid #2563eb; border-radius: 6px; padding: 14px 16px; margin: 16px 0;">
                <p style="margin: 0 0 6px 0; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: #6b7280;">
                  Message
                </p>
                <p style="margin: 0; font-size: 14px; line-height: 1.6; color: #111827;">
                  ${safeMessage}
                </p>
              </div>

              <table role="presentation" border="0" cellspacing="0" cellpadding="0" style="margin-top: 24px;">
                <tr>
                  <td align="center" style="border-radius: 8px; background-color: #2563eb;">
                    <a href="mailto:${safeEmail}" style="display: inline-block; padding: 10px 20px; font-size: 13px; font-weight: 600; color: #ffffff; text-decoration: none; border-radius: 8px;">
                      Reply to ${safeName}
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;
}

export async function POST(req: NextRequest) {
  after(async () => {
    await flushPostHogLogs();
  });

  try {
    const body = await req.json();
    const { fullName, email, message } = body;

    if (!fullName || !email || !message) {
      return NextResponse.json(
        { error: 'Please provide fullName, email, and message.' },
        { status: 400 },
      );
    }

    postHogLogger?.emit({
      body: 'Contact email request accepted',
      severityNumber: SeverityNumber.INFO,
      attributes: {
        endpoint: '/api/v1/email',
        delivery_provider: 'resend',
      },
    });

    // 1. Send notification email to Admin (Shivam)
    const adminMailPromise = resend.emails.send({
      from: FROM_EMAIL,
      to: ADMIN_EMAIL,
      replyTo: email,
      subject: `New Inquiry from ${fullName} - OpnixLabs`,
      html: getAdminEmailTemplate(fullName, email, message),
    });

    // 2. Send confirmation / acknowledgment email to the user
    const userMailPromise = resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      replyTo: ADMIN_EMAIL,
      subject: 'Thank you for contacting OpnixLabs',
      html: getUserEmailTemplate(fullName, message),
    });

    const [adminResult, userResult] = await Promise.allSettled([adminMailPromise, userMailPromise]);

    if (adminResult.status === 'rejected' && userResult.status === 'rejected') {
      postHogLogger?.emit({
        body: 'Contact email dispatch failed',
        severityNumber: SeverityNumber.ERROR,
        attributes: {
          admin_delivery: adminResult.status,
          confirmation_delivery: userResult.status,
        },
      });
      console.error('Failed to send emails via Resend:', adminResult.reason);
      return NextResponse.json(
        { error: 'Failed to send email. Please verify your Resend API configuration.' },
        { status: 500 },
      );
    }

    postHogLogger?.emit({
      body: 'Contact email dispatch completed',
      severityNumber: SeverityNumber.INFO,
      attributes: {
        admin_delivery: adminResult.status,
        confirmation_delivery: userResult.status,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: 'Emails dispatched successfully.',
      },
      { status: 200 },
    );
  } catch (error) {
    postHogLogger?.emit({
      body: 'Contact email request failed',
      severityNumber: SeverityNumber.ERROR,
      attributes: { endpoint: '/api/v1/email' },
    });
    console.error('Email API error:', error);
    return NextResponse.json(
      { error: 'Internal server error while processing request.' },
      { status: 500 },
    );
  }
}
