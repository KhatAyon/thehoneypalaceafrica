import { Resend } from 'resend';
import { db } from '@/lib/firebaseAdmin';
import { checkRateLimit } from '@/lib/rateLimit';

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export async function POST(request) {
  const limited = checkRateLimit(request, { key: 'contact', limit: 6, windowMs: 60_000 });
  if (limited) return limited;

  try {
    const { name, email, subject, message } = await request.json();

    if (!name || !email || !message) {
      return new Response(JSON.stringify({ error: 'Name, email, and message are required.' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { data, error } = await resend.emails.send({
      from: 'The Honey Palace <hello@thehoneypalaceafrica.com>', // Verified Subdomain
      to: ['hello@thehoneypalaceafrica.com'], // Where you want to receive the contact emails
      reply_to: email, // Reply to the customer
      subject: `New Contact Form Submission: ${subject || 'General Inquiry'}`,
      html: `
        <h2>New Contact Inquiry from ${name}</h2>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Subject:</strong> ${subject || 'No Subject Provided'}</p>
        <hr />
        <p><strong>Message:</strong></p>
        <p style="white-space: pre-wrap;">${message}</p>
      `,
    });

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    let savedToFirestore = false;

    // 1. Save contact inquiry to Firestore
    if (db) {
      try {
        await db.collection('inquiries').add({
          name,
          email: email.toLowerCase(),
          subject: subject || 'General Inquiry',
          message,
          submittedAt: new Date().toISOString(),
        });
        savedToFirestore = true;
      } catch (dbErr) {
        console.error("Failed to save contact inquiry to Firestore:", dbErr);
      }
    }

    // 2. Securely forward contact data to Google Sheets
    let savedToSheets = false;
    const scriptUrl = process.env.GOOGLE_SCRIPT_URL;
    if (scriptUrl) {
      try {
        const response = await fetch(scriptUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            type: 'contact',
            name,
            email,
            subject: subject || 'General Inquiry',
            message,
          }),
        });
        if (response.ok) {
          savedToSheets = true;
        }
      } catch (err) {
        console.error("Failed to forward contact data to Google Sheet:", err);
      }
    }

    return new Response(JSON.stringify({ 
      success: true, 
      data,
      savedToFirestore,
      savedToSheets
    }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}

