import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { checkRateLimit } from '@/lib/rateLimit';

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export async function POST(request) {
  const limited = checkRateLimit(request, { key: 'bulk-quote', limit: 6, windowMs: 60_000 });
  if (limited) return limited;

  try {
    const { name, company, email, phone, volume, message } = await request.json();

    if (!name || !company || !email || !phone || !volume) {
      return NextResponse.json(
        { error: 'Required fields are missing.' },
        { status: 400 }
      );
    }

    const emailHtml = `
<!DOCTYPE html>
<html lang="en">
<head>

<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<style>
  :root { color-scheme: light; }
  @media (prefers-color-scheme: dark) {
    body, table, td, p, a, span { color-scheme: light !important; }
  }
</style>

<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Bulk Quote Request Received</title>
</head>
<body style="margin:0; padding:0; background-color:#e9eaec; font-family:'Helvetica Neue', Helvetica, Arial, sans-serif;">

<div style="display:none; max-height:0; overflow:hidden; opacity:0; color:transparent; height:0; width:0;">
  New Bulk Honey Inquiry from ${company} &mdash; ${name} requests ${volume}.
</div>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#e9eaec; padding:32px 0;">
  <tr>
    <td align="center">
      <table role="presentation" width="380" cellpadding="0" cellspacing="0" style="max-width:380px; background-color:#ffffff; border-radius:6px; overflow:hidden;">

        <!-- Logo -->
        <tr>
          <td align="center" style="padding:28px 24px 20px 24px;">
            <img src="https://thehoneypalaceafrica.com/assets/cloud/Honey-Palace-Logo-Design-3-e1700045253681.png" alt="The Honey Palace" width="141" height="50" style="display: block; margin: 0 auto; width: 141px; height: 50px; border: none;" />
          </td>
        </tr>

        <!-- Dark hero -->
        <tr>
          <td style="background-color:#0a0803; padding:34px 24px 38px 24px;" align="center">
            <table role="presentation" cellpadding="0" cellspacing="0">
              <tr>
                <td style="width:58px; height:58px; border-radius:50%; border:2px solid rgba(255,255,255,0.45); text-align:center; vertical-align:middle; background-color:rgba(255,255,255,0.15);" align="center">
                  <span style="font-size:28px; line-height:58px; color:#ffffff; font-weight:bold; font-family:'Segoe UI',Arial,sans-serif;">✓</span>
                </td>
              </tr>
            </table>

            <!-- Gold status pill -->
            <div style="display:inline-block; margin-top:18px; padding:5px 12px; background-color:#ffa200; border-radius:20px; font-size:10px; font-weight:700; color:#000000; letter-spacing:1.2px;">
              QUOTE INQUIRY
            </div>

            <p style="color:#c9cfcb; font-size:14px; margin:16px 0 6px 0;">Bulk Supply Request</p>
            <p style="color:#ffffff; font-size:26px; font-weight:700; margin:0 0 14px 0; text-transform:uppercase;">${volume}</p>
            <p style="color:#a9b0ac; font-size:13px; line-height:1.5; margin:0;">
              Inquiry from <span style="color:#ffa200; font-weight:600;">${company}</span> requires a bulk pricing quote or invoice.
            </p>
          </td>
        </tr>

        <!-- Perforation -->
        <tr>
          <td style="padding:0; line-height:0; font-size:0; background-color:#ffffff;">
            <img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAvgAAAAUCAIAAAB3Wd5kAAAA3UlEQVR4nO3aMQrCUBBFUROstdRO978qS1tXEIuAdgOS+SqPcxq7ycXqETIdLqcdAECi+dcBAACjGDoAQCxDBwCIZegAALH268/jdt9y5Xg9d8S86anpqemp6anpqemp6al9v2fe/tSWC73X9Iy+0HtNz+gLvdf0jL7Qe03P6Au91/S0X5iWZdn41JeW3df4n+qp6anpqemp6anpqempfdTjGx0AIJahAwDEMnQAgFid3+gAAPwVb3QAgFiGDgAQy9ABAGIZOgBALEMHAIhl6AAAsQwdACCWoQMAxHoCY/q6zZhJLo8AAAAASUVORK5CYII=" width="380" alt="" style="display:block; width:100%; height:auto; border:0;">
          </td>
        </tr>

        <!-- Contact info block -->
        <tr>
          <td style="padding:18px 28px 0 28px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f7f8f9; border-radius:6px;">
              <tr>
                <td style="padding:14px 16px;">
                  <div style="font-size:11px; color:#9aa0a6; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:7px;">Contact Person</div>
                  <div style="font-size:14px; color:#1a1a1a; font-weight:600; margin-bottom:3px;">${name}</div>
                  <div style="font-size:13px; color:#6b7178; margin-bottom:2px;">${email}</div>
                  <div style="font-size:13px; color:#6b7178;">${phone}</div>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Inquiry details -->
        <tr>
          <td style="padding:22px 28px 8px 28px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="font-size:11px; color:#9aa0a6; text-transform:uppercase; letter-spacing:0.5px; padding-bottom:10px; border-bottom:1px solid #eceeef;">Specification</td>
                <td style="font-size:11px; color:#9aa0a6; text-transform:uppercase; letter-spacing:0.5px; padding-bottom:10px; border-bottom:1px solid #eceeef; text-align:right;">Details</td>
              </tr>
              <tr>
                <td style="font-size:14px; color:#1a1a1a; padding:12px 0 0 0; font-weight:600;">Requested Volume</td>
                <td style="font-size:14px; color:#1a1a1a; padding:12px 0 0 0; text-align:right;">${volume}</td>
              </tr>
              ${message ? `
              <tr>
                <td colspan="2" style="font-size:13px; color:#5d5a4f; padding:16px 0 0 0; line-height:1.45; border-top:1px dashed #eceeef; margin-top:12px;">
                  <strong>Notes:</strong><br>${message.replace(/\n/g, '<br>')}
                </td>
              </tr>
              ` : ''}
            </table>
          </td>
        </tr>

        <!-- CTAs -->
        <tr>
          <td align="center" style="padding:24px 28px 10px 28px;">
            <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
              <tr>
                <td align="center" style="background-color:#ffa200; border-radius:6px;">
                  <a href="mailto:${email}?subject=Bulk%20Honey%20Supply%20Quote%20-%20The%20Honey%20Palace%20Africa" style="display:block; padding:14px 24px; color:#000000; font-size:14px; font-weight:700; text-decoration:none;">Email client / Send Quote</a>
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td align="center" style="padding:0 28px 28px 28px;">
            <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
              <tr>
                <td align="center" style="background-color:#ffffff; border:1px solid #d9dcdf; border-radius:6px;">
                  <a href="tel:${phone}" style="display:block; padding:13px 24px; color:#1a1a1a; font-size:14px; font-weight:600; text-decoration:none;">Call Client</a>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background-color:#f4f5f6; padding:26px 24px; text-align:center;">
            <p style="font-size:11px; color:#b0b5bb; margin:0 0 6px 0;">&copy; ${new Date().getFullYear()} The Honey Palace Africa. All rights reserved.</p>
            <p style="font-size:11px; color:#b0b5bb; margin:0;">
              <a href="https://inventory.thehoneypalaceafrica.com/orders" style="color:#b0b5bb; text-decoration:underline;">Admin Panel</a> &bull;
              <a href="https://thehoneypalaceafrica.com/contact" style="color:#b0b5bb; text-decoration:underline;">Support</a>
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

    await resend.emails.send({
      from: 'THP Bulk Quotes <purchases@thehoneypalaceafrica.com>',
      to: process.env.ADMIN_EMAIL ? process.env.ADMIN_EMAIL.split(',').map(e => e.trim()).filter(Boolean) : ['purchases@thehoneypalaceafrica.com'],
      subject: `📦 New Bulk Supply Quote Request — ${company}`,
      html: emailHtml
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Bulk-quote API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
