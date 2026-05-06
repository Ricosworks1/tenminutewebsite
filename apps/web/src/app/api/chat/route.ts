import { NextRequest, NextResponse } from 'next/server';
import { chat, extractJsonBlock, Message } from '@/lib/claude';

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json() as { messages: Message[] };
    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: 'messages required' }, { status: 400 });
    }

    const reply = await chat(messages);

    const cvData = extractJsonBlock(reply, 'cvdata');
    const coverLetterData = extractJsonBlock(reply, 'coverletterdata');

    const displayReply = reply
      .replace(/```cvdata[\s\S]*?```/g, '')
      .replace(/```coverletterdata[\s\S]*?```/g, '')
      .trim();

    return NextResponse.json({ reply: displayReply, cvData, coverLetterData });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error('chat error', err);
    return NextResponse.json({ error: 'Internal error', detail: msg }, { status: 500 });
  }
}
