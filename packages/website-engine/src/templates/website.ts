import { WebsiteData, WebsiteSection, SectionItem, Theme } from '../types';
import { getTheme } from '../themes';

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderIcon(icon?: string): string {
  const icons: Record<string, string> = {
    star: '★', check: '✓', arrow: '→', lightning: '⚡', heart: '♥',
    globe: '🌐', mail: '✉', phone: '📞', map: '📍', clock: '🕐',
    code: '⟨/⟩', design: '◈', mobile: '📱', cloud: '☁', shield: '🛡',
    chart: '📊', rocket: '🚀', team: '👥', idea: '💡', gear: '⚙',
  };
  return icons[icon || ''] || '◆';
}

function renderHeroSection(section: WebsiteSection, theme: Theme, businessName: string): string {
  return `
  <section id="hero" style="background:${theme.bg === '#ffffff' || theme.bg === '#fafaf9' || theme.bg === '#fffbeb' ? `linear-gradient(135deg, ${theme.primary}08 0%, ${theme.bg} 60%)` : theme.bg};padding:100px 24px 80px;text-align:center;border-bottom:1px solid ${theme.primary}15;">
    <div style="max-width:800px;margin:0 auto;">
      <h1 style="font-size:clamp(2.2rem,5vw,3.8rem);font-weight:800;color:${theme.text};margin:0 0 20px;line-height:1.15;letter-spacing:-0.02em;">${escapeHtml(section.heading || businessName)}</h1>
      ${section.subheading ? `<p style="font-size:clamp(1.1rem,2.5vw,1.4rem);color:${theme.textLight};margin:0 0 36px;line-height:1.6;max-width:600px;margin-left:auto;margin-right:auto;">${escapeHtml(section.subheading)}</p>` : ''}
      ${section.ctaText ? `<a href="${escapeHtml(section.ctaLink || '#contact')}" style="display:inline-block;background:${theme.primary};color:#fff;padding:16px 36px;border-radius:8px;text-decoration:none;font-weight:700;font-size:1.1rem;letter-spacing:0.01em;transition:background 0.2s;">${escapeHtml(section.ctaText)}</a>` : ''}
    </div>
  </section>`;
}

function renderAboutSection(section: WebsiteSection, theme: Theme): string {
  return `
  <section id="about" style="padding:80px 24px;background:${theme.bg};">
    <div style="max-width:800px;margin:0 auto;">
      <h2 style="font-size:2rem;font-weight:700;color:${theme.text};margin:0 0 12px;text-align:center;">${escapeHtml(section.heading || 'About Us')}</h2>
      <div style="width:60px;height:4px;background:${theme.primary};border-radius:2px;margin:0 auto 32px;"></div>
      ${section.content ? `<p style="font-size:1.1rem;line-height:1.8;color:${theme.textLight};text-align:center;">${escapeHtml(section.content)}</p>` : ''}
    </div>
  </section>`;
}

function renderServicesSection(section: WebsiteSection, theme: Theme): string {
  const items = section.items || [];
  return `
  <section id="services" style="padding:80px 24px;background:${theme.bg === '#09090b' ? '#18181b' : theme.primary + '06'};">
    <div style="max-width:1100px;margin:0 auto;">
      <h2 style="font-size:2rem;font-weight:700;color:${theme.text};margin:0 0 12px;text-align:center;">${escapeHtml(section.heading || 'Our Services')}</h2>
      <div style="width:60px;height:4px;background:${theme.primary};border-radius:2px;margin:0 auto 48px;"></div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:28px;">
        ${items.map((item: SectionItem) => `
        <div style="background:${theme.bg};border-radius:12px;padding:32px 28px;border:1px solid ${theme.primary}18;box-shadow:0 2px 12px ${theme.primary}08;">
          <div style="font-size:2rem;margin-bottom:16px;">${renderIcon(item.icon)}</div>
          <h3 style="font-size:1.2rem;font-weight:700;color:${theme.text};margin:0 0 10px;">${escapeHtml(item.title)}</h3>
          ${item.description ? `<p style="color:${theme.textLight};line-height:1.7;margin:0;font-size:0.95rem;">${escapeHtml(item.description)}</p>` : ''}
        </div>`).join('')}
      </div>
    </div>
  </section>`;
}

function renderFeaturesSection(section: WebsiteSection, theme: Theme): string {
  const items = section.items || [];
  return `
  <section id="features" style="padding:80px 24px;background:${theme.bg};">
    <div style="max-width:1100px;margin:0 auto;">
      <h2 style="font-size:2rem;font-weight:700;color:${theme.text};margin:0 0 12px;text-align:center;">${escapeHtml(section.heading || 'Features')}</h2>
      ${section.subheading ? `<p style="text-align:center;color:${theme.textLight};margin:0 0 48px;">${escapeHtml(section.subheading)}</p>` : '<div style="height:48px;"></div>'}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:24px;">
        ${items.map((item: SectionItem) => `
        <div style="display:flex;gap:16px;align-items:flex-start;padding:20px;">
          <div style="width:36px;height:36px;background:${theme.primary}15;border-radius:8px;display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:1.1rem;">${renderIcon(item.icon)}</div>
          <div>
            <h3 style="font-size:1rem;font-weight:700;color:${theme.text};margin:0 0 6px;">${escapeHtml(item.title)}</h3>
            ${item.description ? `<p style="color:${theme.textLight};font-size:0.9rem;margin:0;line-height:1.6;">${escapeHtml(item.description)}</p>` : ''}
          </div>
        </div>`).join('')}
      </div>
    </div>
  </section>`;
}

function renderPricingSection(section: WebsiteSection, theme: Theme): string {
  const items = section.items || [];
  return `
  <section id="pricing" style="padding:80px 24px;background:${theme.bg === '#09090b' ? '#18181b' : theme.primary + '06'};">
    <div style="max-width:1100px;margin:0 auto;">
      <h2 style="font-size:2rem;font-weight:700;color:${theme.text};margin:0 0 12px;text-align:center;">${escapeHtml(section.heading || 'Pricing')}</h2>
      ${section.subheading ? `<p style="text-align:center;color:${theme.textLight};margin:0 0 48px;">${escapeHtml(section.subheading)}</p>` : '<div style="height:48px;"></div>'}
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:28px;align-items:stretch;">
        ${items.map((item: SectionItem, i: number) => `
        <div style="background:${i === 1 ? theme.primary : theme.bg};border-radius:16px;padding:36px 28px;border:2px solid ${i === 1 ? theme.primary : theme.primary + '25'};text-align:center;${i === 1 ? 'transform:scale(1.02);box-shadow:0 8px 32px ' + theme.primary + '30;' : ''}">
          <h3 style="font-size:1.2rem;font-weight:700;color:${i === 1 ? '#fff' : theme.text};margin:0 0 8px;">${escapeHtml(item.title)}</h3>
          ${item.price ? `<div style="font-size:2.4rem;font-weight:800;color:${i === 1 ? '#fff' : theme.primary};margin:16px 0;">${escapeHtml(item.price)}</div>` : ''}
          ${item.description ? `<p style="color:${i === 1 ? 'rgba(255,255,255,0.85)' : theme.textLight};font-size:0.9rem;line-height:1.7;margin:0 0 24px;">${escapeHtml(item.description)}</p>` : ''}
          ${section.ctaText ? `<a href="${escapeHtml(section.ctaLink || '#contact')}" style="display:inline-block;background:${i === 1 ? '#fff' : theme.primary};color:${i === 1 ? theme.primary : '#fff'};padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:700;font-size:0.95rem;">${escapeHtml(section.ctaText)}</a>` : ''}
        </div>`).join('')}
      </div>
    </div>
  </section>`;
}

function renderTestimonialsSection(section: WebsiteSection, theme: Theme): string {
  const items = section.items || [];
  return `
  <section id="testimonials" style="padding:80px 24px;background:${theme.bg};">
    <div style="max-width:1100px;margin:0 auto;">
      <h2 style="font-size:2rem;font-weight:700;color:${theme.text};margin:0 0 48px;text-align:center;">${escapeHtml(section.heading || 'What Our Clients Say')}</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:28px;">
        ${items.map((item: SectionItem) => `
        <div style="background:${theme.bg === '#09090b' ? '#18181b' : theme.primary + '06'};border-radius:12px;padding:28px;border:1px solid ${theme.primary}15;">
          <p style="color:${theme.text};font-size:1rem;line-height:1.7;margin:0 0 20px;font-style:italic;">"${escapeHtml(item.description || '')}"</p>
          <div style="display:flex;align-items:center;gap:12px;">
            <div style="width:40px;height:40px;background:${theme.primary};border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;font-size:1.1rem;">${item.title.charAt(0)}</div>
            <strong style="color:${theme.text};font-size:0.95rem;">${escapeHtml(item.title)}</strong>
          </div>
        </div>`).join('')}
      </div>
    </div>
  </section>`;
}

function renderPortfolioSection(section: WebsiteSection, theme: Theme): string {
  const items = section.items || [];
  return `
  <section id="portfolio" style="padding:80px 24px;background:${theme.bg === '#09090b' ? '#18181b' : theme.primary + '06'};">
    <div style="max-width:1100px;margin:0 auto;">
      <h2 style="font-size:2rem;font-weight:700;color:${theme.text};margin:0 0 48px;text-align:center;">${escapeHtml(section.heading || 'Our Work')}</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:24px;">
        ${items.map((item: SectionItem) => `
        <div style="background:${theme.bg};border-radius:12px;overflow:hidden;border:1px solid ${theme.primary}18;transition:transform 0.2s;">
          <div style="height:180px;background:linear-gradient(135deg,${theme.primary}20,${theme.primary}40);display:flex;align-items:center;justify-content:center;font-size:3rem;">${renderIcon(item.icon)}</div>
          <div style="padding:20px;">
            <h3 style="font-size:1.1rem;font-weight:700;color:${theme.text};margin:0 0 8px;">${escapeHtml(item.title)}</h3>
            ${item.description ? `<p style="color:${theme.textLight};font-size:0.9rem;margin:0;line-height:1.6;">${escapeHtml(item.description)}</p>` : ''}
          </div>
        </div>`).join('')}
      </div>
    </div>
  </section>`;
}

function renderFaqSection(section: WebsiteSection, theme: Theme): string {
  const items = section.items || [];
  return `
  <section id="faq" style="padding:80px 24px;background:${theme.bg};">
    <div style="max-width:760px;margin:0 auto;">
      <h2 style="font-size:2rem;font-weight:700;color:${theme.text};margin:0 0 48px;text-align:center;">${escapeHtml(section.heading || 'Frequently Asked Questions')}</h2>
      <div style="display:flex;flex-direction:column;gap:16px;">
        ${items.map((item: SectionItem) => `
        <div style="border:1px solid ${theme.primary}20;border-radius:10px;overflow:hidden;">
          <div style="padding:20px 24px;background:${theme.bg === '#09090b' ? '#18181b' : theme.primary + '05'};">
            <strong style="color:${theme.text};font-size:1rem;">${escapeHtml(item.title)}</strong>
          </div>
          ${item.description ? `<div style="padding:16px 24px;border-top:1px solid ${theme.primary}10;"><p style="color:${theme.textLight};margin:0;line-height:1.7;font-size:0.95rem;">${escapeHtml(item.description)}</p></div>` : ''}
        </div>`).join('')}
      </div>
    </div>
  </section>`;
}

function renderTeamSection(section: WebsiteSection, theme: Theme): string {
  const items = section.items || [];
  return `
  <section id="team" style="padding:80px 24px;background:${theme.bg === '#09090b' ? '#18181b' : theme.primary + '06'};">
    <div style="max-width:1100px;margin:0 auto;">
      <h2 style="font-size:2rem;font-weight:700;color:${theme.text};margin:0 0 48px;text-align:center;">${escapeHtml(section.heading || 'Our Team')}</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:28px;text-align:center;">
        ${items.map((item: SectionItem) => `
        <div style="background:${theme.bg};border-radius:12px;padding:28px 20px;">
          <div style="width:72px;height:72px;background:linear-gradient(135deg,${theme.primary},${theme.accent});border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;font-size:1.8rem;font-weight:700;margin:0 auto 16px;">${item.title.charAt(0)}</div>
          <h3 style="font-size:1rem;font-weight:700;color:${theme.text};margin:0 0 6px;">${escapeHtml(item.title)}</h3>
          ${item.description ? `<p style="color:${theme.textLight};font-size:0.9rem;margin:0;">${escapeHtml(item.description)}</p>` : ''}
        </div>`).join('')}
      </div>
    </div>
  </section>`;
}

function renderCtaSection(section: WebsiteSection, theme: Theme): string {
  return `
  <section id="cta" style="padding:80px 24px;background:${theme.primary};text-align:center;">
    <div style="max-width:700px;margin:0 auto;">
      <h2 style="font-size:2rem;font-weight:700;color:#fff;margin:0 0 16px;">${escapeHtml(section.heading || 'Ready to get started?')}</h2>
      ${section.content ? `<p style="color:rgba(255,255,255,0.85);font-size:1.1rem;margin:0 0 36px;line-height:1.6;">${escapeHtml(section.content)}</p>` : ''}
      ${section.ctaText ? `<a href="${escapeHtml(section.ctaLink || '#contact')}" style="display:inline-block;background:#fff;color:${theme.primary};padding:16px 40px;border-radius:8px;text-decoration:none;font-weight:700;font-size:1.1rem;">${escapeHtml(section.ctaText)}</a>` : ''}
    </div>
  </section>`;
}

function renderContactSection(section: WebsiteSection, theme: Theme, data: WebsiteData): string {
  const c = data.contact || {};
  const s = data.social || {};
  return `
  <section id="contact" style="padding:80px 24px;background:${theme.bg};">
    <div style="max-width:700px;margin:0 auto;text-align:center;">
      <h2 style="font-size:2rem;font-weight:700;color:${theme.text};margin:0 0 12px;">${escapeHtml(section.heading || 'Get in Touch')}</h2>
      <div style="width:60px;height:4px;background:${theme.primary};border-radius:2px;margin:0 auto 40px;"></div>
      ${section.content ? `<p style="color:${theme.textLight};font-size:1.05rem;margin:0 0 40px;line-height:1.7;">${escapeHtml(section.content)}</p>` : ''}
      <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:20px;margin-bottom:32px;">
        ${c.email ? `<a href="mailto:${escapeHtml(c.email)}" style="display:flex;align-items:center;gap:8px;color:${theme.text};text-decoration:none;font-size:1rem;"><span style="color:${theme.primary};">✉</span> ${escapeHtml(c.email)}</a>` : ''}
        ${c.phone ? `<a href="tel:${escapeHtml(c.phone)}" style="display:flex;align-items:center;gap:8px;color:${theme.text};text-decoration:none;font-size:1rem;"><span style="color:${theme.primary};">📞</span> ${escapeHtml(c.phone)}</a>` : ''}
        ${c.address ? `<span style="display:flex;align-items:center;gap:8px;color:${theme.text};font-size:1rem;"><span style="color:${theme.primary};">📍</span> ${escapeHtml(c.address)}${c.city ? ', ' + escapeHtml(c.city) : ''}</span>` : ''}
      </div>
      ${Object.keys(s).length ? `<div style="display:flex;justify-content:center;gap:16px;">
        ${s.linkedin ? `<a href="${escapeHtml(s.linkedin)}" style="color:${theme.primary};text-decoration:none;font-weight:600;font-size:0.95rem;">LinkedIn</a>` : ''}
        ${s.twitter ? `<a href="${escapeHtml(s.twitter)}" style="color:${theme.primary};text-decoration:none;font-weight:600;font-size:0.95rem;">Twitter / X</a>` : ''}
        ${s.instagram ? `<a href="${escapeHtml(s.instagram)}" style="color:${theme.primary};text-decoration:none;font-weight:600;font-size:0.95rem;">Instagram</a>` : ''}
        ${s.facebook ? `<a href="${escapeHtml(s.facebook)}" style="color:${theme.primary};text-decoration:none;font-weight:600;font-size:0.95rem;">Facebook</a>` : ''}
        ${s.github ? `<a href="${escapeHtml(s.github)}" style="color:${theme.primary};text-decoration:none;font-weight:600;font-size:0.95rem;">GitHub</a>` : ''}
      </div>` : ''}
    </div>
  </section>`;
}

function renderSection(section: WebsiteSection, theme: Theme, data: WebsiteData): string {
  switch (section.type) {
    case 'hero': return renderHeroSection(section, theme, data.businessName);
    case 'about': return renderAboutSection(section, theme);
    case 'services': return renderServicesSection(section, theme);
    case 'features': return renderFeaturesSection(section, theme);
    case 'pricing': return renderPricingSection(section, theme);
    case 'testimonials': return renderTestimonialsSection(section, theme);
    case 'portfolio': return renderPortfolioSection(section, theme);
    case 'faq': return renderFaqSection(section, theme);
    case 'team': return renderTeamSection(section, theme);
    case 'cta': return renderCtaSection(section, theme);
    case 'contact': return renderContactSection(section, theme, data);
    default: return '';
  }
}

function renderNav(data: WebsiteData, theme: Theme): string {
  const navItems = data.sections
    .filter(s => s.type !== 'hero' && s.type !== 'cta')
    .map(s => `<a href="#${s.type}" style="color:${theme.textLight};text-decoration:none;font-size:0.95rem;font-weight:500;transition:color 0.2s;" onmouseover="this.style.color='${theme.primary}'" onmouseout="this.style.color='${theme.textLight}'">${escapeHtml(s.heading || s.type.charAt(0).toUpperCase() + s.type.slice(1))}</a>`)
    .join('');

  const hasContact = data.sections.some(s => s.type === 'contact');
  return `
  <nav style="position:sticky;top:0;z-index:100;background:${theme.bg === '#09090b' ? 'rgba(9,9,11,0.95)' : 'rgba(255,255,255,0.95)'};backdrop-filter:blur(8px);border-bottom:1px solid ${theme.primary}12;padding:0 24px;">
    <div style="max-width:1100px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;height:64px;">
      <a href="#hero" style="text-decoration:none;font-weight:800;font-size:1.2rem;color:${theme.text};">${escapeHtml(data.businessName)}</a>
      <div style="display:flex;align-items:center;gap:28px;">
        ${navItems}
        ${!hasContact && data.contact?.email ? `<a href="mailto:${escapeHtml(data.contact.email)}" style="background:${theme.primary};color:#fff;padding:8px 20px;border-radius:6px;text-decoration:none;font-weight:600;font-size:0.9rem;">Contact</a>` : ''}
      </div>
    </div>
  </nav>`;
}

function renderFooter(data: WebsiteData, theme: Theme): string {
  return `
  <footer style="background:${theme.text};padding:40px 24px;text-align:center;">
    <p style="color:${theme.bg};opacity:0.6;margin:0;font-size:0.9rem;">© ${new Date().getFullYear()} ${escapeHtml(data.businessName)}. All rights reserved.</p>
    ${data.contact?.email ? `<p style="margin:8px 0 0;"><a href="mailto:${escapeHtml(data.contact.email)}" style="color:${theme.bg};opacity:0.7;text-decoration:none;font-size:0.9rem;">${escapeHtml(data.contact.email)}</a></p>` : ''}
  </footer>`;
}

export function generateWebsiteHtml(data: WebsiteData, watermark = false): string {
  const theme = getTheme(data.theme);
  const sectionsHtml = data.sections.map(s => renderSection(s, theme, data)).join('\n');

  const googleFontsMap: Record<string, string> = {
    "'Inter', sans-serif": 'Inter:wght@400;500;600;700;800',
    "'Poppins', sans-serif": 'Poppins:wght@400;600;700;800',
    "'Playfair Display', serif": 'Playfair+Display:wght@400;700;800',
    "'Space Grotesk', sans-serif": 'Space+Grotesk:wght@400;500;600;700',
    "'Lora', serif": 'Lora:wght@400;600;700',
    "'DM Sans', sans-serif": 'DM+Sans:wght@400;500;600;700',
  };
  const googleFont = googleFontsMap[theme.fontFamily] || 'Inter:wght@400;500;600;700;800';

  const watermarkStyle = watermark ? `
    body::after {
      content: 'PREVIEW';
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(-35deg);
      font-size: 120px;
      font-weight: 900;
      color: rgba(0,0,0,0.04);
      pointer-events: none;
      z-index: 9999;
      letter-spacing: 0.2em;
      white-space: nowrap;
    }` : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(data.businessName)}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=${googleFont}&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after { box-sizing: border-box; }
    html { scroll-behavior: smooth; }
    body {
      margin: 0;
      font-family: ${theme.fontFamily};
      background: ${theme.bg};
      color: ${theme.text};
      -webkit-font-smoothing: antialiased;
    }
    img { max-width: 100%; height: auto; }
    @media (max-width: 640px) {
      nav div { gap: 16px; }
      nav div a:not(:last-child) { display: none; }
    }
    ${watermarkStyle}
  </style>
</head>
<body>
  ${renderNav(data, theme)}
  ${sectionsHtml}
  ${renderFooter(data, theme)}
</body>
</html>`;
}
