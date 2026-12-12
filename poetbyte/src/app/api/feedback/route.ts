import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectToDatabase from '@/lib/mongodb';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import Feedback from '@/models/Feedback';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    if (!checkRateLimit(`feedback:${ip}`, 10, 60_000)) {
      return NextResponse.json({ error: 'Too many submissions. Please try again shortly.' }, { status: 429 });
    }

    const body = await request.json();
    const { poemId, name, email, phone, message, anonymous, website } = body ?? {};

    // Honeypot field: silently accept bot submissions without persisting
    if (typeof website === 'string' && website.trim().length > 0) {
      return NextResponse.json({ success: true }, { status: 201 });
    }

    if (!poemId || typeof message !== 'string' || !message.trim()) {
      return NextResponse.json({ error: 'Poem ID and message are required' }, { status: 400 });
    }

    if (!mongoose.Types.ObjectId.isValid(poemId)) {
      return NextResponse.json({ error: 'Invalid poem ID' }, { status: 400 });
    }

    const trimmedMessage = message.trim();
    if (trimmedMessage.length > 2000) {
      return NextResponse.json({ error: 'Message must be 2000 characters or fewer' }, { status: 400 });
    }

    const isAnonymous = Boolean(anonymous);
    const trimmedName = !isAnonymous && typeof name === 'string' ? name.trim().slice(0, 100) : undefined;
    const trimmedEmail = !isAnonymous && typeof email === 'string' ? email.trim().slice(0, 200) : undefined;
    const trimmedPhone = !isAnonymous && typeof phone === 'string' ? phone.trim().slice(0, 30) : undefined;

    if (trimmedEmail && !EMAIL_REGEX.test(trimmedEmail)) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
    }

    await connectToDatabase();
    const feedback = new Feedback({
      poemId,
      name: trimmedName || undefined,
      email: trimmedEmail || undefined,
      phone: trimmedPhone || undefined,
      message: trimmedMessage,
      anonymous: isAnonymous,
    });

    await feedback.save();

    return NextResponse.json(feedback, { status: 201 });
  } catch (error) {
    console.error('Feedback submission error:', error);
    return NextResponse.json({ error: 'Failed to submit feedback' }, { status: 500 });
  }
}
