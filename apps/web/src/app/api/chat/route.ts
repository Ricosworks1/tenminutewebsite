import { NextRequest, NextResponse } from 'next/server';
import { extractJsonBlock, Message } from '@/lib/claude';

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json() as { messages: Message[] };
    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json({ error: 'messages required' }, { status: 400 });
    }

    const chatServerUrl = process.env.CHAT_SERVER_URL;
    const chatServerToken = process.env.CHAT_SERVER_TOKEN;

    if (!chatServerUrl) {
      return NextResponse.json({ error: 'Chat server not configured' }, { status: 503 });
    }

    const upstream = await fetch(`${chatServerUrl}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(chatServerToken ? { Authorization: `Bearer ${chatServerToken}` } : {}),
      },
      body: JSON.stringify({ messages }),
    });

    if (!upstream.ok) {
      const err = await upstream.text();
      console.error('chat-server error:', err);
      return NextResponse.json({ error: 'Upstream error' }, { status: 502 });
    }

    const { reply } = await upstream.json() as { reply: string };

    const cvData = extractJsonBlock(reply, 'cvdata');
    const coverLetterData = extractJsonBlock(reply, 'coverletterdata');

    const displayReply = reply
      .replace(/```cvdata[\s\S]*?```/g, '')
      .replace(/```coverletterdata[\s\S]*?```/g, '')
      .trim();

    return NextResponse.json({ reply: displayReply, cvData, coverLetterData });
  } catch (err) {
    console.error('chat route error:', err);
    return NextResponse.json({ error: 'Internal error' }, { status: 500 });
  }
}
