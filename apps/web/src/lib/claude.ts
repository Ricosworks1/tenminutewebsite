import Anthropic from '@anthropic-ai/sdk';
import { SYSTEM_PROMPT } from '@tenminutecv/cv-engine';

const oauthToken = process.env.CLAUDE_CODE_OAUTH_TOKEN;
const apiKey = process.env.ANTHROPIC_API_KEY;
const anthropic = oauthToken && !apiKey
  ? new Anthropic({ authToken: oauthToken })
  : new Anthropic({ apiKey });

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export async function chat(messages: Message[]): Promise<string> {
  const response = await anthropic.messages.create({
    model: 'claude-opus-4-5',
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages,
  });
  return response.content
    .filter(b => b.type === 'text')
    .map(b => (b as { type: 'text'; text: string }).text)
    .join('');
}

export function extractJsonBlock(text: string, label: string): unknown | null {
  const regex = new RegExp('```' + label + '\\s*([\\s\\S]*?)```', 'i');
  const match = text.match(regex);
  if (!match) return null;
  try {
    return JSON.parse(match[1].trim());
  } catch {
    return null;
  }
}
