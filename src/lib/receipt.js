import { Resend } from 'resend';
import { sendSMS } from '@/lib/sms';
import { escapeHtml } from '@/lib/security';

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

function buildReceiptHTML(receipt) {
  const itemsRowsHTML = (receipt.cartItems || []).map(item => `
    <tr>
      <td style="font-size:14px; color:#1a1a1a; padding:14px 0 0 0; font-family: 'Poppins', Helvetica, Arial, sans-serif;">
        ${escapeHtml(item.name)}
        <div style="font-size:11px; color:#9aa0a6; margin-top:2px; font-family: 'Poppins', Helvetica, Arial, sans-serif;">Qty: ${Number(item.quantity) || 1}</div>
      </td>
      <td style="font-size:14px; color:#1a1a1a; padding:14px 0 0 0; text-align:right; font-family: 'Tango Sans', 'Poppins', sans-serif; font-weight:700;">GHS ${(Number(item.quantity || 1) * Number(item.price || item.unitPrice || 0)).toFixed(2)}</td>
    </tr>
  `).join('');

  const receiptId = escapeHtml(receipt.order_number || receipt.orderId || `HP-${Date.now().toString(36).toUpperCase()}`);
  const customerName = escapeHtml(receipt.customerName || receipt.customer_name || receipt.name || 'Valued Customer');
  const paymentMethod = escapeHtml(receipt.paymentMethod || receipt.payment_method || 'Paystack');
  const totalPaid = (receipt.subtotal || 0) + (receipt.deliveryFee || 0) - (receipt.discountAmount || 0);
  const subtotal = receipt.subtotal || 0;
  const discount = receipt.discountAmount || 0;
  const tax = receipt.deliveryFee || 0;

  return `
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
<title>Payment Confirmation Email</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
</head>
<body style="margin:0; padding:0; background-color:#e9eaec; font-family: 'Poppins', Helvetica, Arial, sans-serif;">

<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#e9eaec; padding:32px 0;">
  <tr>
    <td align="center">
      <table role="presentation" width="380" cellpadding="0" cellspacing="0" style="max-width:380px; background-color:#ffffff; border-radius:6px; overflow:hidden;">
        <tr>
          <td align="center" style="padding:28px 24px 20px 24px;">
            <img src="https://thehoneypalaceafrica.com/assets/cloud/Honey-Palace-Logo-Design-3-e1700045253681.png" style="height:48px; width:auto; display:block;" alt="The Honey Palace Logo" />
          </td>
        </tr>
        <tr>
          <td style="background-color:#141006; padding:36px 24px 40px 24px;" align="center">
            <table role="presentation" cellpadding="0" cellspacing="0">
              <tr>
                <td style="width:56px; height:56px; border-radius:50%; border:2px solid #ffa200; text-align:center; vertical-align:middle;" align="center">
                  <span style="color:#ffa200; font-size:24px; font-weight:bold;">&#10003;</span>
                </td>
              </tr>
            </table>

            <p style="color:#c9cfcb; font-size:14px; margin:20px 0 8px 0; font-family: 'Tango Sans', 'Poppins', sans-serif; text-transform:uppercase; letter-spacing:1px; font-weight:600;">RECEIPT</p>
            <p style="color:#ffffff; font-size:36px; font-weight:800; margin:0 0 16px 0; font-family: 'Tango Sans', 'Poppins', sans-serif;">GHS ${totalPaid.toFixed(2)}</p>
            <p style="color:#a9b0ac; font-size:13px; line-height:1.5; margin:0; max-width:280px; font-family: 'Poppins', sans-serif;">
              Thank you for shopping with us. Your receipt details are detailed below.
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:0; line-height:0; font-size:0; background-color:#ffffff;">
            <img src="https://thehoneypalaceafrica.com/perforation.png" width="380" alt="" style="display:block; width:100%; height:auto; border:0;">
          </td>
        </tr>
        <tr>
          <td style="padding:24px 28px 8px 28px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="font-size:11px; color:#9aa0a6; text-transform:uppercase; letter-spacing:0.5px; padding-bottom:4px; font-family: 'Tango Sans', 'Poppins', sans-serif;">Receipt ID:</td>
                <td style="font-size:11px; color:#9aa0a6; text-transform:uppercase; letter-spacing:0.5px; padding-bottom:4px; text-align:right; font-family: 'Tango Sans', 'Poppins', sans-serif;">Date & Time:</td>
              </tr>
              <tr>
                <td style="font-size:13px; color:#1a1a1a; font-weight:700; padding-bottom:14px; font-family: 'Tango Sans', 'Poppins', sans-serif;">${receiptId}</td>
                <td style="font-size:13px; color:#1a1a1a; font-weight:600; padding-bottom:14px; text-align:right; font-family: 'Poppins', sans-serif;">
                  ${new Date(receipt.createdAt || receipt.placed_at || Date.now()).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                </td>
              </tr>
              <tr>
                <td style="font-size:11px; color:#9aa0a6; text-transform:uppercase; letter-spacing:0.5px; padding-bottom:4px; font-family: 'Tango Sans', 'Poppins', sans-serif;">Customer:</td>
                <td style="font-size:11px; color:#9aa0a6; text-transform:uppercase; letter-spacing:0.5px; padding-bottom:4px; text-align:right; font-family: 'Tango Sans', 'Poppins', sans-serif;">Method:</td>
              </tr>
              <tr>
                <td style="font-size:13px; color:#1a1a1a; font-weight:600; font-family: 'Poppins', sans-serif;">${customerName}</td>
                <td style="font-size:13px; color:#1a1a1a; font-weight:600; text-align:right; font-family: 'Poppins', sans-serif;">${paymentMethod}</td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:20px 28px 8px 28px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="font-size:11px; color:#9aa0a6; text-transform:uppercase; letter-spacing:0.5px; padding-bottom:10px; border-bottom:1px solid #eceeef; font-family: 'Tango Sans', 'Poppins', sans-serif;">Purchased Item</td>
                <td style="font-size:11px; color:#9aa0a6; text-transform:uppercase; letter-spacing:0.5px; padding-bottom:10px; border-bottom:1px solid #eceeef; text-align:right; font-family: 'Tango Sans', 'Poppins', sans-serif;">Amount</td>
              </tr>
              ${itemsRowsHTML}
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:16px 28px 32px 28px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f8f9fa; border-radius:6px; padding:16px;">
              <tr>
                <td style="font-size:13px; color:#5f6368; padding-bottom:8px; font-family: 'Poppins', sans-serif;">Subtotal</td>
                <td style="font-size:13px; color:#1a1a1a; padding-bottom:8px; text-align:right; font-family: 'Poppins', sans-serif; font-weight:600;">GHS ${subtotal.toFixed(2)}</td>
              </tr>
              ${discount > 0 ? `
              <tr>
                <td style="font-size:13px; color:#5f6368; padding-bottom:8px; font-family: 'Poppins', sans-serif;">Discount</td>
                <td style="font-size:13px; color:#e53935; padding-bottom:8px; text-align:right; font-family: 'Poppins', sans-serif; font-weight:600;">-GHS ${discount.toFixed(2)}</td>
              </tr>
              ` : ''}
              <tr>
                <td style="font-size:13px; color:#5f6368; padding-bottom:12px; border-bottom:1px solid #e0e0e0; font-family: 'Poppins', sans-serif;">Delivery Fee</td>
                <td style="font-size:13px; color:#1a1a1a; padding-bottom:12px; border-bottom:1px solid #e0e0e0; text-align:right; font-family: 'Poppins', sans-serif; font-weight:600;">GHS ${tax.toFixed(2)}</td>
              </tr>
              <tr>
                <td style="font-size:14px; color:#1a1a1a; font-weight:700; padding-top:12px; font-family: 'Tango Sans', 'Poppins', sans-serif;">Total Amount</td>
                <td style="font-size:16px; color:#ffa200; font-weight:800; padding-top:12px; text-align:right; font-family: 'Tango Sans', 'Poppins', sans-serif;">GHS ${totalPaid.toFixed(2)}</td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="background-color:#1a1a1a; padding:24px; text-align:center;">
            <p style="color:#ffffff; font-size:12px; font-family: 'Poppins', sans-serif; margin:0;">
              <strong>The Honey Palace</strong><br>
              Amrahia, Adentan Municipality, Greater Accra<br>
              purchases@thehoneypalaceafrica.com | +233 50 260 6270 | +233 55 454 8978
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

export async function sendFinalReceipt(orderData) {
  try {
    const customerEmail = orderData.customerEmail || orderData.email;
    const customerPhone = orderData.customerPhone || orderData.phone;
    const orderNumber = orderData.order_number || orderData.orderId || 'Order';

    // 1. Send Email
    if (customerEmail && resend) {
      const htmlContent = buildReceiptHTML(orderData);
      await resend.emails.send({
        from: 'The Honey Palace <purchases@thehoneypalaceafrica.com>',
        to: [customerEmail],
        subject: `Payment Receipt for ${orderNumber} - The Honey Palace`,
        html: htmlContent
      });
      console.log(`[Receipt] Sent email to ${customerEmail}`);
    }

    // 2. Send SMS
    if (customerPhone) {
      const totalPaid = (orderData.subtotal || 0) + (orderData.deliveryFee || 0) - (orderData.discountAmount || 0);
      const smsMessage = `Your payment of GHS ${totalPaid.toFixed(2)} has been verified! Order ${orderNumber} is confirmed. Thank you for choosing The Honey Palace.`;
      await sendSMS(customerPhone, smsMessage);
      console.log(`[Receipt] Sent SMS to ${customerPhone}`);
    }
    
    return true;
  } catch (err) {
    console.error('[Receipt] Failed to send receipt:', err);
    return false;
  }
}
