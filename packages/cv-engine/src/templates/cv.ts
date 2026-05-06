import { CVData, Theme } from '../types';

function esc(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function contactLinks(p: CVData['personal']): string {
  const items: string[] = [];
  if (p.location?.length) items.push(esc(p.location.join(' / ')));
  if (p.whatsapp) items.push(`<a href="https://wa.me/${p.whatsapp.replace(/\D/g,'')}">WhatsApp: ${esc(p.whatsapp)}</a>`);
  if (p.telegram) items.push(`<a href="https://t.me/${p.telegram.replace('@','')}">Telegram: ${esc(p.telegram)}</a>`);
  if (p.email) items.push(`<a href="mailto:${esc(p.email)}">${esc(p.email)}</a>`);
  if (p.website) items.push(`<a href="${esc(p.website)}">${esc(p.website.replace(/^https?:\/\//,''))}</a>`);
  if (p.twitter) items.push(`<a href="${esc(p.twitter)}">${esc(p.twitter.split('/').pop() ?? p.twitter)}</a>`);
  if (p.linkedin) items.push(`<a href="${esc(p.linkedin)}">LinkedIn</a>`);
  if (p.github) items.push(`<a href="https://github.com/${esc(p.github)}">${esc(p.github)}</a>`);
  return items.join(' &nbsp;|&nbsp; ');
}

function experienceBlocks(exp: CVData['experience'], accent: string): string {
  return exp.map(e => `
    <div class="entry">
      <div class="entry-header">
        <span class="entry-title">${esc(e.company)}${e.companyDescription ? ` - ${esc(e.companyDescription)}` : ''}</span>
        <span class="entry-location">${esc(e.location)}</span>
      </div>
      <div class="entry-subtitle">
        <span class="entry-role">${esc(e.role)}</span>
        <span class="entry-date">${esc(e.startDate)} – ${esc(e.endDate)}</span>
      </div>
      <ul class="entry-bullets">
        ${e.bullets.map(b => `<li>${b}</li>`).join('\n        ')}
      </ul>
    </div>`).join('\n');
}

function referencesGrid(refs: CVData['references']): string {
  if (!refs?.length) return '';
  return `
    <div class="section" style="page-break-before: always;">
      <div class="section-title" style="color: #333;">References</div>
      <div class="references-grid">
        ${refs.map(r => `
        <div class="ref-entry">
          <strong>${esc(r.name)}</strong><br>
          ${esc(r.title)}, ${esc(r.company)}<br>
          ${r.phone ? esc(r.phone) : ''}${r.email ? `<br>${esc(r.email)}` : ''}
        </div>`).join('\n')}
      </div>
    </div>`;
}

export function buildCVHtml(data: CVData, theme: Theme, watermark = false): string {
  const { accent, text } = theme;

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Source+Sans+Pro:wght@300;400;600;700&display=swap');
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Source Sans Pro', Arial, sans-serif;
      font-size: 10pt; line-height: 1.4; color: ${text};
      max-width: 850px; margin: 0 auto; padding: 28px 40px 44px 40px; background: white;
    }
    @media print { body { padding: 20px 40px 44px 40px; font-size: 9pt; } }
    .header { text-align: center; margin-bottom: 10px; }
    .name { font-size: 22pt; font-weight: 300; letter-spacing: 2px; margin-bottom: 4px; }
    .tagline { font-size: 9pt; text-transform: uppercase; letter-spacing: 1px; color: #666; margin-bottom: 6px; }
    .contact-info { font-size: 9pt; color: #444; margin-bottom: 4px; }
    .contact-info a { color: #0066cc; text-decoration: none; }
    .quote { font-style: italic; color: #555; margin-top: 8px; font-size: 9.5pt; }
    .divider { border: none; border-top: 2px solid ${accent}; margin: 12px 0; }
    .section { margin-bottom: 10px; }
    .section-title { font-size: 13pt; font-weight: 600; color: ${accent}; border-bottom: 2px solid ${accent}; padding-bottom: 3px; margin-bottom: 10px; }
    .summary p { text-align: justify; margin-bottom: 6px; }
    .summary ul { list-style: disc; margin-left: 18px; margin-top: 4px; }
    .summary ul li { margin-bottom: 3px; text-align: justify; }
    .entry { margin-bottom: 8px; }
    .entry-header { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2px; }
    .entry-title { font-weight: 600; font-size: 11pt; }
    .entry-location { color: ${accent}; font-size: 9.5pt; text-align: right; }
    .entry-subtitle { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 5px; }
    .entry-role { font-size: 9pt; text-transform: uppercase; letter-spacing: 0.5px; color: #555; }
    .entry-date { font-style: italic; font-size: 9pt; color: ${accent}; }
    .entry-bullets { list-style: disc; margin-left: 18px; }
    .entry-bullets li { margin-bottom: 2px; text-align: justify; }
    .entry-bullets strong { font-weight: 600; }
    .references-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 5px 16px; }
    .ref-entry { font-size: 8.5pt; line-height: 1.35; }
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
      pointer-events: none; z-index: 9999; white-space: nowrap;
      letter-spacing: 8px;
    }` : ''}
  `;

  const monthYear = new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' }).toUpperCase();

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${esc(data.personal.fullName)} - Resume</title>
  <style>${css}</style>
</head>
<body>
  ${watermark ? '<div class="watermark">PREVIEW</div>' : ''}

  <div class="header">
    <div class="name">${esc(data.personal.fullName)}</div>
    <div class="tagline">${esc(data.personal.title)}</div>
    <div class="contact-info">${contactLinks(data.personal)}</div>
    ${data.personal.quote ? `<div class="quote">"${esc(data.personal.quote)}"</div>` : ''}
  </div>

  <div class="section">
    <div class="section-title" style="color: #333;">Summary</div>
    <div class="summary">
      <p>${esc(data.summary)}</p>
      ${data.summaryBullets.length ? `<ul>${data.summaryBullets.map(b => `<li>${b}</li>`).join('')}</ul>` : ''}
    </div>
  </div>

  <div class="section">
    <div class="section-title" style="color: #333;">Work Experience</div>
    ${experienceBlocks(data.experience, accent)}
  </div>

  <div class="section">
    <div class="section-title" style="color: #333;">Education</div>
    ${data.education.map(e => `
    <div class="entry">
      <div class="entry-header">
        <span class="entry-title">${esc(e.institution)}</span>
        <span class="entry-location">${esc(e.location)}</span>
      </div>
      <div class="entry-subtitle">
        <span class="entry-role">${esc(e.degree)}</span>
        <span class="entry-date">${esc(e.startDate)} – ${esc(e.endDate)}</span>
      </div>
      <ul class="entry-bullets">${e.bullets.map(b => `<li>${b}</li>`).join('')}</ul>
    </div>`).join('')}
  </div>

  <div class="section">
    <div class="section-title">Languages & Certifications</div>
    <div class="entry">
      <ul class="entry-bullets">
        <li>${data.languages.map(l => `${esc(l.language)} (${esc(l.level)})`).join(' · ')}</li>
        ${data.certifications?.map(c => `<li>${esc(c)}</li>`).join('') ?? ''}
      </ul>
    </div>
  </div>

  ${referencesGrid(data.references)}

  <div class="footer">
    <span>${monthYear}</span>
    <span>${esc(data.personal.fullName)} · Résumé</span>
  </div>
</body>
</html>`;
}
