import { db } from '@/lib/firebaseAdmin';
import { checkRateLimit } from '@/lib/rateLimit';
import { assertSafeEmail } from '@/lib/security';

export async function POST(request) {
  const limited = checkRateLimit(request, { key: 'newsletter', limit: 8, windowMs: 60_000 });
  if (limited) return limited;

  try {
    const { email } = await request.json();

    const emailCheck = assertSafeEmail(email);
    if (!emailCheck.ok) {
      return new Response(JSON.stringify({ error: emailCheck.error }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    const cleanEmail = emailCheck.value;

    let savedToFirestore = false;
    let savedToSheets = false;

    // 1. Write to Firestore if db is available
    if (db) {
      try {
        await db.collection('subscribers').doc(cleanEmail).set({
          email: cleanEmail,
          subscribedAt: new Date().toISOString(),
        });
        savedToFirestore = true;
      } catch (dbErr) {
        console.error("Failed to save subscriber to Firestore:", dbErr);
      }
    }

    // 2. Forward to Google Sheets if configured
    const scriptUrl = process.env.GOOGLE_SCRIPT_URL;
    if (scriptUrl) {
      try {
        const response = await fetch(scriptUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            type: 'newsletter',
            email,
          }),
        });

        if (response.ok) {
          const result = await response.json();
          if (result.status !== 'error') {
            savedToSheets = true;
          }
        }
      } catch (sheetErr) {
        console.error("Failed to forward newsletter to Google Sheet:", sheetErr);
      }
    }

    // If both are unconfigured, run in sandbox mode
    if (!db && !scriptUrl) {
      console.warn(
        "\x1b[33m%s\x1b[0m",
        "WARNING: Neither FIREBASE_SERVICE_ACCOUNT nor GOOGLE_SCRIPT_URL is configured. " +
        "Running in Mock Sandbox Mode."
      );
      return new Response(
        JSON.stringify({
          success: true,
          mock: true,
          message: 'Running in Sandbox mode. Email submitted successfully.',
        }),
        {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }

    return new Response(JSON.stringify({ 
      success: true, 
      savedToFirestore, 
      savedToSheets 
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error("Error in newsletter API route:", error);
    return new Response(JSON.stringify({ error: error.message || 'Internal Server Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}
