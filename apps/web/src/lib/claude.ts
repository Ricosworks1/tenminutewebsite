export interface Message {
  role: 'user' | 'assistant';
  content: string;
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
