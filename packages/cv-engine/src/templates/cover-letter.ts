import { CoverLetterData, Theme } from '../types';

function esc(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function referencesGrid(refs: CoverLetterData['references']): string {
  if (!refs?.length) return '';
  return `
    <div style="page-break-before: always; margin-top: 24px;">
      <div style="font-size:10pt;font-weight:600;color:#333;border-bottom:1px solid #ddd;padding-bottom:3px;margin-bottom:10px;text-transform:uppercase;letter-spacing:0.5px;">References</div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:5px 16px;">
        ${refs.map(r => `
        <div style="font-size:8.5pt;line-height:1.35;">
          <strong>${esc(r.name)}</strong><br>
          ${esc(r.title)}, ${esc(r.company)}<br>
          ${r.phone ? esc(r.phone) : ''}${r.email ? `<br>${esc(r.email)}` : ''}
        </div>`).join('\n')}
      </div>
    </div>`;
}

export function buildCoverLetterHtml(data: CoverLetterData, theme: Theme, watermark = false): string {
  const { accent, text } = theme;
  const monthYear = new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' }).toUpperCase();

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Source+Sans+Pro:wght@300;400;600;700&display=swap');
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Source Sans Pro', Arial, sans-serif;
      font-size: 10pt; line-height: 1.6; color: ${text};
      max-width: 850px; margin: 0 auto; padding: 30px 40px 44px 40px; background: white;
    }
    .header { text-align: center; margin-bottom: 18px; }
    .name { font-size: 22pt; font-weight: 300; letter-spacing: 2px; margin-bottom: 4px; }
    .tagline { font-size: 9pt; text-transform: uppercase; letter-spacing: 1px; color: #666; margin-bottom: 6px; }
    .contact-info { font-size: 9pt; color: #444; margin-bottom: 4px; }
    .contact-info a { color: #0066cc; text-decoration: none; }
    .divider { border: none; border-top: 2px solid ${accent}; margin: 16px 0 18px 0; }
    .salutation { font-size: 10.5pt; font-weight: 600; margin-bottom: 14px; }
    .body-text p { text-align: justify; margin-bottom: 12px; font-size: 10pt; }
    .closing { margin-top: 24px; }
    .closing p { margin-bottom: 4px; }
    .name-sign { font-size: 12pt; font-weight: 600; margin-top: 8px; }
    .title-sign { font-size: 9pt; color: #666; text-transform: uppercase; letter-spacing: 0.5px; }
    .footer {
      position: fixed; bottom: 16px; left: 40px; right: 40px;
      display: flex; justify-content: space-between;
      font-size: 8pt; text-transform: uppercase; letter-spacing: 1px;
      color: #666; border-top: 1px solid #ddd; padding-top: 5px;
    }
    ${watermark ? `
    .watermark {
      position: fixed; top: 50%; left: 50%;
      transform: translate(-50%, -50%) rotate(-35deg);
      font-size: 72pt; font-weight: 700; color: rgba(0,0,0,0.04);
      pointer-events: none; z-index: 9999; white-space: nowrap; letter-spacing: 8px;
    }` : ''}
  `;

  const p = data.personal;
  const contactItems: string[] = [];
  if (p.whatsapp) contactItems.push(`<a href="https://wa.me/${p.whatsapp.replace(/\D/g,'')}">WhatsApp: ${esc(p.whatsapp)}</a>`);
  if (p.telegram) contactItems.push(`<a href="https://t.me/${p.telegram.replace('@','')}">Telegram: ${esc(p.telegram)}</a>`);
  if (p.email) contactItems.push(`<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>`);
  if (p.website) contactItems.push(`<a href="${esc(p.website)}">${esc(p.website.replace(/^https?:\/\//,''))}</a>`);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${esc(p.fullName)} - Cover Letter</title>
  <style>${css}</style>
</head>
<body>
  ${watermark ? '<div class="watermark">PREVIEW</div>' : ''}

  <div class="header">
    <div class="name">${esc(p.fullName)}</div>
    <div class="tagline">${esc(p.title)}</div>
    <div class="contact-info">${esc(p.location?.join(' / ') ?? '')}</div>
    ${contactItems.length ? `<div class="contact-info">${contactItems.join(' &nbsp;|&nbsp; ')}</div>` : ''}
  </div>

  <hr class="divider">

  <div class="salutation">Dear ${esc(data.recipientName)},</div>

  <div class="body-text">
    ${data.paragraphs.map(p => `<p>${p}</p>`).join('\n    ')}
  </div>

  <div class="closing">
    <p>Yours sincerely,</p>
    <p class="name-sign">${esc(p.fullName)}</p>
    <p class="title-sign">${esc(p.title)}</p>
  </div>

  ${referencesGrid(data.references)}

  <div class="footer">
    <span>${monthYear}</span>
    <span>${esc(p.fullName)} · Cover Letter</span>
  </div>
</body>
</html>`;
}
