import fs from 'fs';
import { Resend } from 'resend';

// Load env vars manually
const envContent = fs.readFileSync('.env.local', 'utf8');
const envMap = {};
envContent.split('\n').forEach(line => {
    const match = line.match(/^([^=]+)=(.*)$/);
    if (match) {
        envMap[match[1].trim()] = match[2].trim().replace(/(^"|"$)/g, ''); // strip optional quotes
    }
});

const resend = new Resend(envMap['RESEND_API_KEY']);
const orderNumber = 'THP-MRC3E5LF';
const customerName = 'Gabriel Asampana Demordzie';
const customerEmail = 'gabrieldasampana@gmail.com';
const customerPhone = '+233 0553986269';
const paidAmount = 1.00;
const reference = 'T831294095041831';
const orderDate = '8 July 2026';
const cartItems = [{ name: 'Test Product', quantity: 4, price: 0.25 }];
const deliveryAddress = 'Inside GreenField Estate, Amrahia - Accra, Ghana';
const deliveryFee = 0;
const discountAmount = 0;
const paymentChannel = 'PAID • MOBILE_MONEY';

const itemRowsHtmlAdmin = (cartItems || [])
  .map(
    (item) => `
    <tr>
      <td style="font-size:14px; color:#1a1a1a; padding:12px 0 0 0;">${item.name}</td>
      <td style="font-size:14px; color:#6b7178; padding:12px 0 0 0; text-align:center;">${item.quantity}</td>
      <td style="font-size:14px; color:#1a1a1a; padding:12px 0 0 0; text-align:right;">₵${(item.price * item.quantity).toFixed(2)}</td>
    </tr>
  `
  )
  .join('');

const discountRowHtmlAdmin = discountAmount > 0 
  ? `
    <tr>
      <td style="font-size:14px; color:#1a1a1a; padding:12px 0 0 0;">Discount Applied</td>
      <td style="font-size:14px; color:#6b7178; padding:12px 0 0 0; text-align:center;">&mdash;</td>
      <td style="font-size:14px; color:#c2410c; padding:12px 0 0 0; text-align:right;">-₵${discountAmount.toFixed(2)}</td>
    </tr>
  `
  : '';

const deliveryRowHtmlAdmin = deliveryFee > 0
  ? `
    <tr>
      <td style="font-size:14px; color:#1a1a1a; padding:12px 0 12px 0;">Delivery Fee</td>
      <td style="font-size:14px; color:#6b7178; padding:12px 0 12px 0; text-align:center;">&mdash;</td>
      <td style="font-size:14px; color:#1a1a1a; padding:12px 0 12px 0; text-align:right;">₵${deliveryFee.toFixed(2)}</td>
    </tr>
  `
  : '';

const adminNotificationHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>New Order Received</title>
</head>
<body style="margin:0; padding:0; background-color:#e9eaec; font-family:'Helvetica Neue', Helvetica, Arial, sans-serif;">

<!-- Preheader (hidden preview text in inbox) -->
<div style="display:none; max-height:0; overflow:hidden; opacity:0; color:transparent; height:0; width:0;">
  New order ${orderNumber} &mdash; ₵${paidAmount.toFixed(2)} from ${customerName}. ${cartItems ? cartItems.length : 0} items awaiting fulfillment.
</div>

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#e9eaec; padding:32px 0;">
  <tr>
    <td align="center">
      <table role="presentation" width="380" cellpadding="0" cellspacing="0" style="max-width:380px; background-color:#ffffff; border-radius:6px; overflow:hidden;">

        <!-- Logo -->
        <tr>
          <td align="center" style="padding:28px 24px 20px 24px;">
            <img src="https://res.cloudinary.com/doysykrko/image/upload/c_scale,h_100/v1705796419/Honey-Palace-Logo-Design-3-e1700045253681.png" alt="The Honey Palace" width="141" height="50" style="display: block; margin: 0 auto; width: 141px; height: 50px; border: none;" />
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
              ACTION REQUIRED
            </div>

            <p style="color:#c9cfcb; font-size:14px; margin:16px 0 6px 0;">New order received</p>
            <p style="color:#ffffff; font-size:44px; font-weight:700; margin:0 0 14px 0;">₵${paidAmount.toFixed(2)}</p>
            <p style="color:#a9b0ac; font-size:13px; line-height:1.5; margin:0;">
              Order <span style="color:#ffa200; font-weight:600;">#${orderNumber}</span> is paid and awaiting fulfillment.
            </p>
          </td>
        </tr>

        <!-- Perforation -->
        <tr>
          <td style="padding:0; line-height:0; font-size:0; background-color:#ffffff;">
            <img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAvgAAAAUCAIAAAB3Wd5kAAAA3UlEQVR4nO3aMQrCUBBFUROstdRO978qS1tXEIuAdgOS+SqPcxq7ycXqETIdLqcdAECi+dcBAACjGDoAQCxDBwCIZegAALH268/jdt9y5Xg9d8S86anpqemp6anpqemp6al9v2fe/tSWC73X9Iy+0HtNz+gLvdf0jL7Qe03P6Au91/S0X5iWZdn41JeW3df4n+qp6anpqemp6anpqempfdTjGx0AIJahAwDEMnQAgFid3+gAAPwVb3QAgFiGDgAQy9ABAGIZOgBALEMHAIhl6AAAsQwdACCWoQMAxHoCY/q6zZhJLo8AAAAASUVORK5CYII=" width="380" alt="" style="display:block; width:100%; height:auto; border:0;">
          </td>
        </tr>

        <!-- Order meta -->
        <tr>
          <td style="padding:22px 28px 4px 28px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="font-size:11px; color:#9aa0a6; text-transform:uppercase; letter-spacing:0.5px; padding-bottom:6px;">Order ID:</td>
                <td style="font-size:11px; color:#9aa0a6; text-transform:uppercase; letter-spacing:0.5px; padding-bottom:6px; text-align:right;">Placed:</td>
              </tr>
              <tr>
                <td style="font-size:14px; color:#1a1a1a; font-weight:600;">${orderNumber}</td>
                <td style="font-size:14px; color:#1a1a1a; font-weight:600; text-align:right;">${orderDate}</td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Customer block -->
        <tr>
          <td style="padding:18px 28px 0 28px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f7f8f9; border-radius:6px;">
              <tr>
                <td style="padding:14px 16px;">
                  <div style="font-size:11px; color:#9aa0a6; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:7px;">Customer</div>
                  <div style="font-size:14px; color:#1a1a1a; font-weight:600; margin-bottom:4px;">${customerName}</div>
                  <div style="font-size:13px; color:#6b7178; line-height:1.45;">
                    ${deliveryAddress.replace(/\n/g, '<br>')}
                  </div>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Items -->
        <tr>
          <td style="padding:22px 28px 8px 28px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="font-size:11px; color:#9aa0a6; text-transform:uppercase; letter-spacing:0.5px; padding-bottom:10px; border-bottom:1px solid #eceeef;">Item</td>
                <td style="font-size:11px; color:#9aa0a6; text-transform:uppercase; letter-spacing:0.5px; padding-bottom:10px; border-bottom:1px solid #eceeef; text-align:center;">Qty</td>
                <td style="font-size:11px; color:#9aa0a6; text-transform:uppercase; letter-spacing:0.5px; padding-bottom:10px; border-bottom:1px solid #eceeef; text-align:right;">Amount</td>
              </tr>

              ${itemRowsHtmlAdmin}
              ${discountRowHtmlAdmin}
              ${deliveryRowHtmlAdmin}

              <tr>
                <td style="border-top:1px solid #eceeef; padding-top:14px; font-size:14px; color:#1a1a1a; font-weight:700;">Order Total</td>
                <td style="border-top:1px solid #eceeef; padding-top:14px;"></td>
                <td style="border-top:1px solid #eceeef; padding-top:14px; font-size:14px; color:#1a1a1a; font-weight:700; text-align:right;">₵${paidAmount.toFixed(2)}</td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Payment status row -->
        <tr>
          <td style="padding:16px 28px 0 28px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="font-size:13px; color:#6b7178;">Payment</td>
                <td style="text-align:right;">
                  <span style="display:inline-block; padding:4px 10px; background-color:#e8f6ea; border-radius:12px; font-size:11px; font-weight:700; color:#2f9e41; letter-spacing:0.3px;">${paymentChannel}</span>
                </td>
              </tr>
              <tr>
                <td style="font-size:13px; color:#6b7178; padding-top:8px;">Fulfillment</td>
                <td style="text-align:right; padding-top:8px;">
                  <span style="display:inline-block; padding:4px 10px; background-color:#fdeee2; border-radius:12px; font-size:11px; font-weight:700; color:#ffa200; letter-spacing:0.3px;">PENDING</span>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- CTAs -->
        <tr>
          <td align="center" style="padding:24px 28px 10px 28px;">
            <table role="presentation" cellpadding="0" cellspacing="0" width="100%">
              <tr>
                <td align="center" style="background-color:#ffa200; border-radius:6px;">
                  <a href="https://inventorythehoneypalaceafrica.vercel.app/orders" style="display:block; padding:14px 0; color:#000000; font-size:14px; font-weight:700; text-decoration:none;">Fulfill This Order</a>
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
                  <a href="https://inventorythehoneypalaceafrica.vercel.app" style="display:block; padding:13px 0; color:#1a1a1a; font-size:14px; font-weight:600; text-decoration:none;">View in Dashboard</a>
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
              <a href="https://inventorythehoneypalaceafrica.vercel.app/orders" style="color:#b0b5bb; text-decoration:underline;">Admin Panel</a> &bull;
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

async function sendTest() {
    console.log("Sending admin order received test email...");
    try {
        const response = await resend.emails.send({
            from: 'THP Orders <orders@contact.thehoneypalaceafrica.com>',
            to: ['thehoneypalace2022@gmail.com', 'khatayon@gmail.com'],
            subject: `🍯 New Order #${orderNumber} — GHS ${paidAmount.toFixed(2)} from ${customerName}`,
            html: adminNotificationHtml
        });
        console.log("Response:", response);
    } catch (e) {
        console.error("Error:", e);
    }
}

sendTest();
