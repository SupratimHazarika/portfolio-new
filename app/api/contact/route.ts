import nodemailer from 'nodemailer';
import { NextRequest } from 'next/server';

const limits = { name: 100, email: 200, subject: 150, message: 4000 } as const;
type Field = keyof typeof limits;

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: 'Invalid request' }, { status: 400 });
  }
  // Honeypot: people never see this field, bots fill it in.
  if (body.website) return Response.json({ ok: true });

  const data = {} as Record<Field, string>;
  for (const key of Object.keys(limits) as Field[]) {
    const value = typeof body[key] === 'string' ? (body[key] as string).trim() : '';
    if (!value || value.length > limits[key]) return Response.json({ error: `Check the ${key} field.` }, { status: 400 });
    data[key] = key === 'message' ? value : value.replace(/[\r\n]+/g, ' ');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return Response.json({ error: 'Check the email field.' }, { status: 400 });

  const { GMAIL_USER: user, GMAIL_PASS: pass } = process.env;
  if (!user || !pass) return Response.json({ error: 'not-configured' }, { status: 503 });

  try {
    await nodemailer.createTransport({ service: 'gmail', auth: { user, pass } }).sendMail({
      from: user,
      to: user,
      replyTo: { name: data.name, address: data.email },
      subject: `Portfolio: ${data.subject}`,
      text: `From ${data.name} <${data.email}>\n\n${data.message}`,
    });
    return Response.json({ ok: true });
  } catch (error) {
    console.error('Error sending email:', error);
    return Response.json({ error: 'send-failed' }, { status: 502 });
  }
}
