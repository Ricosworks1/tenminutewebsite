import { CVData, CoverLetterData, ThemeName } from '@tenminutewebsite/website-engine';

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export interface Session {
  id: string;
  messages: Message[];
  cvData?: Partial<CVData>;
  coverLetterData?: Partial<CoverLetterData>;
  theme: ThemeName;
  stage: 'collecting' | 'cv_ready' | 'cover_letter' | 'complete';
  outputDir: string;
}

const sessions = new Map<string, Session>();

export function createSession(id: string, outputDir: string): Session {
  const session: Session = {
    id,
    messages: [],
    theme: 'classic',
    stage: 'collecting',
    outputDir,
  };
  sessions.set(id, session);
  return session;
}

export function getSession(id: string): Session | undefined {
  return sessions.get(id);
}

export function updateSession(id: string, update: Partial<Session>): void {
  const session = sessions.get(id);
  if (session) {
    sessions.set(id, { ...session, ...update });
  }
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
