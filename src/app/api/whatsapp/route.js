import { NextResponse } from 'next/server';
import { db } from '@/lib/firebaseAdmin';
import { timingSafeEqualStr } from '@/lib/security';
import {
  normalizePhoneToWaId,
  isValidBsuid,
  verifyMetaSignature,
  sendWhatsAppText,
  sendWhatsAppImage,
  markWhatsAppMessageRead,
} from '@/lib/whatsappCloud';
import { generateWhatsAppBotReply } from '@/lib/whatsappBot';

export const dynamic = 'force-dynamic';

const BOT_AUTO_RESUME_MS = 10 * 60 * 1000;

function isBotPauseActive(conv) {
  if (!conv?.botPaused) return false;
  const refIso = conv.lastStaffMessageAt || conv.botPausedAt || conv.updatedAt || conv.lastMessageAt;
  if (!refIso) return false;
  const refTs = new Date(refIso).getTime();
  if (!Number.isFinite(refTs) || refTs <= 0) return false;
  return Date.now() - refTs < BOT_AUTO_RESUME_MS;
}

/**
 * GET /api/whatsapp — Meta Webhook Verification Challenge
 */
export async function GET(req) {
  const { searchParams } = req.nextUrl;
  const mode = searchParams.get('hub.mode');
  const token = searchParams.get('hub.verify_token') || '';
  const challenge = searchParams.get('hub.challenge') || '';

  const expectedToken = (process.env.WHATSAPP_VERIFY_TOKEN || '').trim();
  if (!expectedToken) {
    return NextResponse.json({ error: 'WHATSAPP_VERIFY_TOKEN not configured' }, { status: 503 });
  }

  if (mode === 'subscribe' && timingSafeEqualStr(token, expectedToken)) {
    return new NextResponse(challenge, {
      status: 200,
      headers: { 'Content-Type': 'text/plain' },
    });
  }

  return new NextResponse('Forbidden', { status: 403 });
}

function extractInboundText(msg) {
  if (!msg) return '';
  if (msg.type === 'text' && msg.text?.body) return String(msg.text.body).trim();
  if (msg.type === 'button' && msg.button?.text) return String(msg.button.text).trim();
  if (msg.type === 'interactive') {
    return String(
      msg.interactive?.button_reply?.title ||
        msg.interactive?.list_reply?.title ||
        '[Interactive reply]'
    ).trim();
  }
  return `[Unsupported media type: ${msg.type || 'unknown'}]`;
}

/**
 * POST /api/whatsapp — Meta WhatsApp Cloud API Inbound Webhook
 */
export async function POST(req) {
  const rawBuf = Buffer.from(await req.arrayBuffer());
  const rawBody = rawBuf.toString('utf8');
  const signature = req.headers.get('x-hub-signature-256');

  if (!verifyMetaSignature(rawBuf, signature)) {
    console.warn(
      '[WhatsApp Webhook] Invalid signature',
      JSON.stringify({
        hasSig: Boolean(signature),
        sigPrefix: signature ? signature.slice(0, 12) : null,
        bodyBytes: rawBuf.length,
      })
    );
    return NextResponse.json({ success: false, error: 'Invalid webhook signature' }, { status: 401 });
  }

  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    console.warn('[WhatsApp Webhook] Invalid JSON body', JSON.stringify({ bodyBytes: rawBuf.length }));
    return NextResponse.json({ success: false, error: 'Invalid JSON' }, { status: 400 });
  }

  const summary = (Array.isArray(payload?.entry) ? payload.entry : []).flatMap((e) =>
    (Array.isArray(e.changes) ? e.changes : []).map((c) => ({
      field: c.field || null,
      messages: Array.isArray(c.value?.messages) ? c.value.messages.length : 0,
      statuses: Array.isArray(c.value?.statuses) ? c.value.statuses.length : 0,
      phoneNumberId: c.value?.metadata?.phone_number_id || null,
    }))
  );
  console.log('[WhatsApp Webhook] Received:', JSON.stringify({ object: payload?.object || null, summary }));

  if (payload?.object !== 'whatsapp_business_account') {
    return NextResponse.json({ success: true, ignored: true });
  }

  if (!db) {
    console.error('[WhatsApp Webhook] Firestore Admin DB unavailable.');
    return NextResponse.json({ success: true });
  }

  const entries = Array.isArray(payload.entry) ? payload.entry : [];

  for (const entry of entries) {
    const changes = Array.isArray(entry.changes) ? entry.changes : [];

    for (const change of changes) {
      const value = change?.value || {};

      // 1. Delivery / Read Status Updates
      if (Array.isArray(value.statuses)) {
        for (const st of value.statuses) {
          try {
            const phoneId = normalizePhoneToWaId(st.recipient_id);
            const userId = isValidBsuid(st.recipient_user_id) ? st.recipient_user_id.trim() : '';
            const convId = phoneId || userId;
            const msgId = st.id;
            if (convId && msgId && st.status) {
              const msgRef = db.collection('whatsapp_conversations').doc(convId).collection('messages').doc(msgId);
              const snap = await msgRef.get();
              if (snap.exists) {
                await msgRef.update({ status: st.status });
              }
            }
          } catch (err) {
            console.warn('[WhatsApp Webhook] Status update warning:', err.message);
          }
        }
      }

      // 2. Inbound Customer Messages
      if (Array.isArray(value.messages)) {
        const contactsList = Array.isArray(value.contacts) ? value.contacts : [];
        const contactsByWaId = new Map();
        const contactsByUserId = new Map();
        for (const c of contactsList) {
          const cid = normalizePhoneToWaId(c.wa_id);
          if (cid) contactsByWaId.set(cid, c);
          const uid = String(c.user_id || '').trim();
          if (uid) contactsByUserId.set(uid, c);
        }
        const firstContact = contactsList[0] || null;

        for (const msg of value.messages) {
          try {
            const rawFromUserId = String(msg.from_user_id || msg.from_parent_user_id || '').trim();
            const matchedContact =
              (msg.from && contactsByWaId.get(normalizePhoneToWaId(msg.from))) ||
              (rawFromUserId && contactsByUserId.get(rawFromUserId)) ||
              (value.messages.length === 1 && contactsList.length === 1 ? firstContact : null);

            const phoneWaId = normalizePhoneToWaId(msg.from || matchedContact?.wa_id || '');
            const bsuid = isValidBsuid(rawFromUserId)
              ? rawFromUserId
              : (isValidBsuid(matchedContact?.user_id) ? matchedContact.user_id.trim() : '');
            const convId = phoneWaId || bsuid;
            const replyTarget = phoneWaId || bsuid;
            const wamid = msg.id;

            if (!convId || !wamid) {
              console.warn(
                '[WhatsApp Webhook] Skipping message with missing waId/wamid',
                JSON.stringify({
                  rawFrom: msg.from || null,
                  rawFromUserId: rawFromUserId || null,
                  contactKeys: matchedContact ? Object.keys(matchedContact) : [],
                  msgKeys: Object.keys(msg),
                  hasId: Boolean(wamid),
                  type: msg.type || null,
                })
              );
              continue;
            }

            const convRef = db.collection('whatsapp_conversations').doc(convId);
            const inboundMsgRef = convRef.collection('messages').doc(wamid);

            // Idempotency: ignore duplicate Meta webhook deliveries
            const existingMsg = await inboundMsgRef.get();
            if (existingMsg.exists) continue;

            const inboundText = extractInboundText(msg);
            const nowIso = new Date().toISOString();
            const convSnap = await convRef.get();
            const existingConv = convSnap.exists ? convSnap.data() : {};
            const profileName = matchedContact?.profile?.name || '';
            const username = matchedContact?.profile?.username || '';
            const customerName =
              profileName ||
              (username ? `@${username}` : '') ||
              existingConv.customerName ||
              (phoneWaId ? `WhatsApp +${phoneWaId}` : `WhatsApp User (${convId})`);

            await inboundMsgRef.set({
              id: wamid,
              waMessageId: wamid,
              direction: 'inbound',
              sender: 'customer',
              senderName: customerName,
              type: msg.type || 'text',
              text: inboundText,
              status: 'received',
              timestamp: nowIso,
              metadata: {},
            });

            const isResumeCommand = /^(bot|resume bot|ai|menu|start over)$/i.test(inboundText);
            const stillPaused = isBotPauseActive(existingConv);
            const autoResumed = Boolean(existingConv.botPaused) && !stillPaused;

            const currentUnread = Number(existingConv.unreadCount || 0);
            await convRef.set(
              {
                waId: convId,
                phone: phoneWaId ? `+${phoneWaId}` : (existingConv.phone || ''),
                bsuid: bsuid || existingConv.bsuid || '',
                username: username || existingConv.username || '',
                customerName,
                botPaused: stillPaused && !isResumeCommand,
                ...(autoResumed || isResumeCommand ? { botPausedAt: null } : {}),
                lastMessage: inboundText.slice(0, 200),
                lastMessageDirection: 'inbound',
                lastMessageAt: nowIso,
                lastCustomerMessageAt: nowIso,
                unreadCount: currentUnread + 1,
                createdAt: existingConv.createdAt || nowIso,
                updatedAt: nowIso,
              },
              { merge: true }
            );

            // Mark inbound message as read (non-blocking)
            markWhatsAppMessageRead(wamid).catch(() => {});

            if (autoResumed) {
              console.log('[WhatsApp Webhook] Auto-resumed AI bot after 10m inactivity for', convId);
            }

            // Respect human takeover for 10 min unless customer explicitly asks for BOT
            if (stillPaused && !isResumeCommand) {
              console.log('[WhatsApp Webhook] Bot paused for', convId, '— notified staff only');
              await db.collection('notifications').add({
                title: `💬 WhatsApp reply from ${customerName}`,
                message: inboundText.slice(0, 140),
                time: nowIso,
                unread: true,
                link: '/communications',
              }).catch(() => {});
              continue;
            }

            // Load recent conversation history for context
            const historySnap = await convRef
              .collection('messages')
              .orderBy('timestamp', 'desc')
              .limit(10)
              .get();
            const history = [];
            historySnap.forEach((d) => {
              if (d.id === wamid) return;
              const m = d.data();
              if (m?.text) history.push({ direction: m.direction, text: m.text });
            });
            history.reverse();

            const botRes = await generateWhatsAppBotReply({
              waId: phoneWaId || convId,
              customerName,
              incomingText: inboundText,
              history,
            });

            const sendResult = await sendWhatsAppText(replyTarget, botRes.reply);
            console.log(
              '[WhatsApp Webhook] Bot reply result:',
              JSON.stringify({
                convId,
                hasPhone: Boolean(phoneWaId),
                hasBsuid: Boolean(bsuid),
                ok: sendResult.ok,
                error: sendResult.error || null,
              })
            );
            const replyTime = new Date().toISOString();
            const outboundId = sendResult.messageId || `bot-${Date.now().toString(36)}`;

            await convRef.collection('messages').doc(outboundId).set({
              id: outboundId,
              waMessageId: sendResult.messageId || null,
              direction: 'outbound',
              sender: 'bot',
              senderName: 'HoneyBot AI',
              type: 'text',
              text: botRes.reply,
              status: sendResult.ok ? 'sent' : 'failed',
              timestamp: replyTime,
              metadata: {
                ...(botRes.metadata || {}),
                ...(sendResult.error ? { sendError: sendResult.error } : {}),
              },
            });

            const convUpdates = {
              lastMessage: botRes.reply.slice(0, 200),
              lastMessageDirection: 'outbound_bot',
              lastMessageAt: replyTime,
              updatedAt: replyTime,
            };
            if (botRes.pauseBot) {
              convUpdates.botPaused = true;
              convUpdates.botPausedAt = replyTime;
            }
            if (botRes.resumeBot) {
              convUpdates.botPaused = false;
              convUpdates.botPausedAt = null;
            }
            await convRef.set(convUpdates, { merge: true });

            if (botRes.notifyStaff) {
              await db.collection('notifications').add({
                title: `🙋 WhatsApp Staff Help Requested`,
                message: `${customerName} (${phoneWaId ? `+${phoneWaId}` : convId}) asked for a team member.`,
                time: replyTime,
                unread: true,
                link: '/communications',
              }).catch(() => {});
            }

            // Send any requested product photos (up to 3) after the text reply
            if (Array.isArray(botRes.imagesToSend) && botRes.imagesToSend.length > 0) {
              for (const img of botRes.imagesToSend.slice(0, 3)) {
                const imgRes = await sendWhatsAppImage(replyTarget, {
                  imageUrl: img.imageUrl,
                  caption: img.caption,
                });
                console.log(
                  '[WhatsApp Webhook] Bot image sent:',
                  JSON.stringify({
                    convId,
                    productId: img.productId,
                    ok: imgRes.ok,
                    error: imgRes.error || null,
                  })
                );
                const imgTime = new Date().toISOString();
                const imgMsgId = imgRes.messageId || `bot-img-${Date.now().toString(36)}-${img.productId}`;
                await convRef.collection('messages').doc(imgMsgId).set({
                  id: imgMsgId,
                  waMessageId: imgRes.messageId || null,
                  direction: 'outbound',
                  sender: 'bot',
                  senderName: 'HoneyBot AI',
                  type: 'image',
                  text: img.caption,
                  status: imgRes.ok ? 'sent' : 'failed',
                  timestamp: imgTime,
                  metadata: {
                    imageUrl: img.imageUrl,
                    productId: img.productId,
                    productName: img.name,
                    ...(imgRes.error ? { sendError: imgRes.error } : {}),
                  },
                });
                await convRef.set(
                  {
                    lastMessage: `Photo: ${img.name}`.slice(0, 200),
                    lastMessageDirection: 'outbound_bot',
                    lastMessageAt: imgTime,
                    updatedAt: imgTime,
                  },
                  { merge: true }
                );
              }
            }
          } catch (err) {
            console.error('[WhatsApp Webhook] Message processing error:', err.message);
          }
        }
      }
    }
  }

  return NextResponse.json({ success: true });
}
