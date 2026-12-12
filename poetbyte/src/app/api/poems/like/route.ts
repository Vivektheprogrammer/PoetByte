import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import connectToDatabase from '@/lib/mongodb';
import { checkRateLimit, getClientIp } from '@/lib/rateLimit';
import Poem from '@/models/Poem';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request);
    if (!checkRateLimit(`like:${ip}`, 30, 60_000)) {
      return NextResponse.json({ error: 'Too many requests. Please try again shortly.' }, { status: 429 });
    }

    const { poemId, action } = await request.json();

    if (!poemId || !mongoose.Types.ObjectId.isValid(poemId)) {
      return NextResponse.json({ error: 'Valid poem ID is required' }, { status: 400 });
    }

    if (action !== 'like' && action !== 'unlike') {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    await connectToDatabase();

    if (action === 'like') {
      const updated = await Poem.findByIdAndUpdate(
        poemId,
        { $inc: { likes: 1 } },
        { new: true }
      );
      if (!updated) {
        return NextResponse.json({ error: 'Poem not found' }, { status: 404 });
      }
    } else {
      const updated = await Poem.findOneAndUpdate(
        { _id: poemId, likes: { $gt: 0 } },
        { $inc: { likes: -1 } },
        { new: true }
      );
      if (!updated) {
        const exists = await Poem.exists({ _id: poemId });
        if (!exists) {
          return NextResponse.json({ error: 'Poem not found' }, { status: 404 });
        }
      }
    }

    // Don't return the like count to frontend
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error handling like:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
