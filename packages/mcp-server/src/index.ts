#!/usr/bin/env node
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import Anthropic from '@anthropic-ai/sdk';
import * as path from 'path';
import * as fs from 'fs';
import * as os from 'os';
import {
  buildCVHtml,
  buildCoverLetterHtml,
  getTheme,
  htmlToPdf,
  SYSTEM_PROMPT,
  ThemeName,
  CVData,
  CoverLetterData,
} from '@tenminutewebsite/website-engine';
import {
  createSession,
  getSession,
  updateSession,
  extractJsonBlock,
  Message,
} from './session.js';

const anthropic = new Anthropic();
const DEFAULT_OUTPUT = path.join(os.homedir(), 'Downloads', 'tenminutecv');

const server = new Server(
  { name: 'tenminutecv', version: '1.0.0' },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: 'start_cv',
      description: 'Start a new CV building session. Call this first.',
      inputSchema: {
        type: 'object',
        properties: {
          outputDir: {
            type: 'string',
            description: 'Directory to save the generated files (default: ~/Downloads/tenminutecv)',
          },
        },
      },
    },
    {
      name: 'chat',
      description: 'Send a message in the CV building conversation. Claude collects your information and builds your CV.',
      inputSchema: {
        type: 'object',
        required: ['sessionId', 'message'],
        properties: {
          sessionId: { type: 'string', description: 'Session ID from start_cv' },
          message: { type: 'string', description: 'Your message' },
        },
      },
    },
    {
      name: 'set_theme',
      description: 'Set the color theme for the CV and cover letter.',
      inputSchema: {
        type: 'object',
        required: ['sessionId', 'theme'],
        properties: {
          sessionId: { type: 'string' },
          theme: {
            type: 'string',
            enum: ['classic', 'navy', 'emerald', 'slate', 'warm', 'midnight'],
            description: 'classic=red, navy=blue, emerald=green, slate=dark gray, warm=brown, midnight=black',
          },
        },
      },
    },
    {
      name: 'preview_cv',
      description: 'Generate a watermarked HTML preview of the CV so far.',
      inputSchema: {
        type: 'object',
        required: ['sessionId'],
        properties: {
          sessionId: { type: 'string' },
        },
      },
    },
    {
      name: 'generate_cv',
      description: 'Generate the final CV (HTML + PDF). Call when CV data is complete.',
      inputSchema: {
        type: 'object',
        required: ['sessionId'],
        properties: {
          sessionId: { type: 'string' },
        },
      },
    },
    {
      name: 'generate_cover_letter',
      description: 'Generate the cover letter (HTML + PDF). Requires CV to be complete first.',
      inputSchema: {
        type: 'object',
        required: ['sessionId'],
        properties: {
          sessionId: { type: 'string' },
        },
      },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'start_cv': {
        const sessionId = `cv_${Date.now()}`;
        const outputDir = (args?.outputDir as string) || DEFAULT_OUTPUT;
        fs.mkdirSync(outputDir, { recursive: true });
        createSession(sessionId, outputDir);

        return {
          content: [{
            type: 'text',
            text: `Session started! ID: **${sessionId}**\nFiles will be saved to: ${outputDir}\n\nNow use the \`chat\` tool with this session ID. Start by describing yourself — who you are, what you do, your career history. Don't worry about format, just talk naturally.`,
          }],
        };
      }

      case 'chat': {
        const { sessionId, message } = args as { sessionId: string; message: string };
        const session = getSession(sessionId);
        if (!session) {
          return { content: [{ type: 'text', text: 'Session not found. Use start_cv first.' }] };
        }

        const messages: Message[] = [...session.messages, { role: 'user', content: message }];

        const response = await anthropic.messages.create({
          model: 'claude-opus-4-5',
          max_tokens: 4096,
          system: SYSTEM_PROMPT,
          messages,
        });

        const assistantText = response.content
          .filter(b => b.type === 'text')
          .map(b => (b as { type: 'text'; text: string }).text)
          .join('');

        const updatedMessages: Message[] = [...messages, { role: 'assistant', content: assistantText }];

        // Check if CV data is embedded in the response
        const cvJson = extractJsonBlock(assistantText, 'cvdata');
        const clJson = extractJsonBlock(assistantText, 'coverletterdata');

        updateSession(sessionId, {
          messages: updatedMessages,
          ...(cvJson ? { cvData: cvJson as Partial<CVData>, stage: 'cv_ready' } : {}),
          ...(clJson ? { coverLetterData: clJson as Partial<CoverLetterData>, stage: 'complete' } : {}),
        });

        // Strip the raw JSON block from the reply shown to user
        const displayText = assistantText
          .replace(/```cvdata[\s\S]*?```/g, '[CV data captured]')
          .replace(/```coverletterdata[\s\S]*?```/g, '[Cover letter data captured]')
          .trim();

        return { content: [{ type: 'text', text: displayText }] };
      }

      case 'set_theme': {
        const { sessionId, theme } = args as { sessionId: string; theme: ThemeName };
        if (!getSession(sessionId)) {
          return { content: [{ type: 'text', text: 'Session not found.' }] };
        }
        updateSession(sessionId, { theme });
        return { content: [{ type: 'text', text: `Theme set to **${theme}**. It will be applied when you generate the CV.` }] };
      }

      case 'preview_cv': {
        const { sessionId } = args as { sessionId: string };
        const session = getSession(sessionId);
        if (!session?.cvData) {
          return { content: [{ type: 'text', text: 'No CV data yet. Keep chatting to build your CV first.' }] };
        }
        const theme = getTheme(session.theme);
        const html = buildCVHtml(session.cvData as CVData, theme, true);
        const previewPath = path.join(session.outputDir, `preview_${sessionId}.html`);
        fs.writeFileSync(previewPath, html, 'utf-8');
        return { content: [{ type: 'text', text: `Watermarked preview saved to:\n${previewPath}\n\nOpen it in your browser to check the layout.` }] };
      }

      case 'generate_cv': {
        const { sessionId } = args as { sessionId: string };
        const session = getSession(sessionId);
        if (!session?.cvData) {
          return { content: [{ type: 'text', text: 'No CV data yet. Complete the chat first.' }] };
        }
        const theme = getTheme(session.theme);
        const html = buildCVHtml(session.cvData as CVData, theme, false);
        const pdf = await htmlToPdf(html);
        const htmlPath = path.join(session.outputDir, `CV_${sessionId}.html`);
        const pdfPath = path.join(session.outputDir, `CV_${sessionId}.pdf`);
        fs.writeFileSync(htmlPath, html, 'utf-8');
        fs.writeFileSync(pdfPath, pdf);
        return {
          content: [{
            type: 'text',
            text: `CV generated!\n\nHTML: ${htmlPath}\nPDF:  ${pdfPath}\n\nWant to generate a cover letter? Use the \`chat\` tool to provide the job description and recipient name.`,
          }],
        };
      }

      case 'generate_cover_letter': {
        const { sessionId } = args as { sessionId: string };
        const session = getSession(sessionId);
        if (!session?.coverLetterData) {
          return { content: [{ type: 'text', text: 'No cover letter data yet. Use chat to provide the job description first.' }] };
        }
        const theme = getTheme(session.theme);
        const html = buildCoverLetterHtml(session.coverLetterData as CoverLetterData, theme, false);
        const pdf = await htmlToPdf(html);
        const htmlPath = path.join(session.outputDir, `CoverLetter_${sessionId}.html`);
        const pdfPath = path.join(session.outputDir, `CoverLetter_${sessionId}.pdf`);
        fs.writeFileSync(htmlPath, html, 'utf-8');
        fs.writeFileSync(pdfPath, pdf);
        return {
          content: [{
            type: 'text',
            text: `Cover letter generated!\n\nHTML: ${htmlPath}\nPDF:  ${pdfPath}\n\nYour full application package is ready.`,
          }],
        };
      }

      default:
        return { content: [{ type: 'text', text: `Unknown tool: ${name}` }] };
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    return { content: [{ type: 'text', text: `Error: ${msg}` }], isError: true };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('TenMinuteCV MCP server running');
}

main().catch(console.error);
