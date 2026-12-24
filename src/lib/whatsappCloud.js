import crypto from 'crypto';

export const WHATSAPP_GRAPH_VERSION = 'v25.0';

/**
 * Normalize phone numbers (including Ghana local 0XXXXXXXXX) into digits-only E.164 WhatsApp IDs.
 */
export function normalizePhoneToWaId(rawPhone) {
  if (!rawPhone) return '';
  let digits = String(rawPhone).replace(/\D/g, '');
  if (!digits) return '';

  // Strip international 00 prefix if present
  if (digits.startsWith('00')) {
    digits = digits.slice(2);
  }

  // Ghana local format: 0XXXXXXXXX (10 digits) -> 233XXXXXXXXX
  if (digits.length === 10 && digits.startsWith('0')) {
    digits = `233${digits.slice(1)}`;
  } else if (digits.length === 9 && !digits.startsWith('0')) {
    // Missing leading 0 or country code (e.g. 502606270) -> 233502606270
    digits = `233${digits}`;
  }

  if (digits.length < 10 || digits.length > 15) {
    return '';
  }

  return digits;
}

export function isWhatsAppConfigured() {
  const hasToken = Boolean((process.env.WHATSAPP_ACCESS_TOKEN || '').trim());
  const hasPhoneId = Boolean((process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim());
  const hasVerifyToken = Boolean((process.env.WHATSAPP_VERIFY_TOKEN || '').trim());
  const hasAppSecret = Boolean((process.env.WHATSAPP_APP_SECRET || '').trim());
  return {
    configured: hasToken && hasPhoneId,
    hasToken,
    hasPhoneId,
    hasVerifyToken,
    hasAppSecret,
  };
}

/**
 * Verify Meta X-Hub-Signature-256 HMAC header against the raw request body.
 * Fails closed in production when WHATSAPP_APP_SECRET is unset.
 */
export function verifyMetaSignature(rawBody, signatureHeader) {
  const appSecret = (process.env.WHATSAPP_APP_SECRET || '').trim();
  if (!appSecret) {
    return process.env.NODE_ENV !== 'production';
  }
  if (!signatureHeader || typeof signatureHeader !== 'string' || !signatureHeader.startsWith('sha256=')) {
    return false;
  }

  const hmac = crypto.createHmac('sha256', appSecret);
  if (Buffer.isBuffer(rawBody)) {
    hmac.update(rawBody);
  } else {
    hmac.update(String(rawBody || ''), 'utf8');
  }
  const expectedHex = hmac.digest('hex');
  const providedHex = signatureHeader.slice(7).trim();

  const a = Buffer.from(expectedHex, 'utf8');
  const b = Buffer.from(providedHex, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

async function callGraphMessages(payload) {
  const token = (process.env.WHATSAPP_ACCESS_TOKEN || '').trim();
  const phoneNumberId = (process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();

  if (!token || !phoneNumberId) {
    return {
      ok: false,
      error: 'WhatsApp Cloud API is not configured. Add WHATSAPP_ACCESS_TOKEN and WHATSAPP_PHONE_NUMBER_ID in Vercel.',
    };
  }

  const url = `https://graph.facebook.com/${WHATSAPP_GRAPH_VERSION}/${phoneNumberId}/messages`;

  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const errMsg = data?.error?.message || `Meta API returned HTTP ${res.status}`;
      console.error('[WhatsAppCloud] Send failed:', errMsg);
      return { ok: false, error: errMsg, code: data?.error?.code };
    }

    return {
      ok: true,
      messageId: data?.messages?.[0]?.id || null,
      data,
    };
  } catch (err) {
    console.error('[WhatsAppCloud] Network error:', err.message);
    return { ok: false, error: err.message || 'Network error calling Meta WhatsApp API' };
  }
}

export function isValidBsuid(raw) {
  if (!raw || typeof raw !== 'string') return false;
  const trimmed = raw.trim();
  // Meta BSUID format e.g. "GH.2124566744990207" or alphanumeric id containing at least one letter (no slashes/spaces)
  return (
    trimmed.length >= 4 &&
    trimmed.length <= 128 &&
    /[A-Za-z]/.test(trimmed) &&
    /^[A-Za-z0-9._-]+$/.test(trimmed)
  );
}

export function resolveRecipientTarget(rawTarget) {
  if (!rawTarget) return null;
  const trimmed = String(rawTarget).trim();
  if (!trimmed) return null;
  if (isValidBsuid(trimmed)) {
    return { kind: 'bsuid', id: trimmed, field: 'recipient', value: trimmed };
  }
  const digits = normalizePhoneToWaId(trimmed);
  if (digits) {
    return { kind: 'phone', id: digits, field: 'to', value: digits };
  }
  return null;
}

export async function sendWhatsAppText(to, text) {
  const target = resolveRecipientTarget(to);
  if (!target) {
    return { ok: false, error: 'Invalid recipient phone number or user ID.' };
  }
  const body = String(text || '').trim().slice(0, 4096);
  if (!body) {
    return { ok: false, error: 'Message text cannot be empty.' };
  }

  return callGraphMessages({
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    [target.field]: target.value,
    type: 'text',
    text: {
      preview_url: true,
      body,
    },
  });
}

export async function sendWhatsAppTemplate(to, { templateName, languageCode = 'en_US', bodyParams = [] } = {}) {
  const target = resolveRecipientTarget(to);
  if (!target) {
    return { ok: false, error: 'Invalid recipient phone number or user ID.' };
  }
  const cleanName = String(templateName || '').trim();
  if (!cleanName) {
    return { ok: false, error: 'Template name is required.' };
  }

  const templatePayload = {
    name: cleanName,
    language: { code: String(languageCode || 'en_US').trim() },
  };

  if (Array.isArray(bodyParams) && bodyParams.length > 0) {
    templatePayload.components = [
      {
        type: 'body',
        parameters: bodyParams.map((val) => ({
          type: 'text',
          text: String(val ?? ''),
        })),
      },
    ];
  }

  return callGraphMessages({
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    [target.field]: target.value,
    type: 'template',
    template: templatePayload,
  });
}

export const ALLOWED_IMAGE_HOSTS = [
  'thehoneypalaceafrica.com',
  'www.thehoneypalaceafrica.com',
  'firebasestorage.googleapis.com',
  'res.cloudinary.com',
];

export function isAllowedWhatsAppImageUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:') return '';
    const host = parsed.hostname.toLowerCase();
    const allowed =
      ALLOWED_IMAGE_HOSTS.includes(host) || host.endsWith('.firebasestorage.app');
    return allowed ? parsed.toString() : '';
  } catch {
    return '';
  }
}

export async function sendWhatsAppImage(to, { imageUrl, caption = '' } = {}) {
  const target = resolveRecipientTarget(to);
  if (!target) {
    return { ok: false, error: 'Invalid recipient phone number or user ID.' };
  }
  const cleanUrl = isAllowedWhatsAppImageUrl(imageUrl);
  if (!cleanUrl) {
    return { ok: false, error: 'Image URL must be a valid HTTPS URL on an approved host.' };
  }
  const cleanCaption = String(caption || '').trim().slice(0, 1024);

  return callGraphMessages({
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    [target.field]: target.value,
    type: 'image',
    image: {
      link: cleanUrl,
      ...(cleanCaption ? { caption: cleanCaption } : {}),
    },
  });
}

export async function markWhatsAppMessageRead(messageId) {
  if (!messageId) return;
  const token = (process.env.WHATSAPP_ACCESS_TOKEN || '').trim();
  const phoneNumberId = (process.env.WHATSAPP_PHONE_NUMBER_ID || '').trim();
  if (!token || !phoneNumberId) return;

  try {
    await fetch(`https://graph.facebook.com/${WHATSAPP_GRAPH_VERSION}/${phoneNumberId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        status: 'read',
        message_id: messageId,
      }),
    });
  } catch {
    // Non-blocking soft failure
  }
}
