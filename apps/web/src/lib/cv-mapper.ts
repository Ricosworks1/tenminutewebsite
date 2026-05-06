import { CVData, CoverLetterData, ThemeName } from '@tenminutecv/cv-engine';

export function toCVData(raw: Record<string, unknown>, themeName: ThemeName): CVData {
  const exp = (raw.experience as Record<string, unknown>[] | undefined) ?? [];
  const edu = (raw.education as Record<string, unknown>[] | undefined) ?? [];
  const langs = (raw.languages as unknown[] | undefined) ?? [];
  const skills = (raw.skills as string[] | undefined) ?? [];

  return {
    personal: {
      fullName: String(raw.name ?? ''),
      title: String(raw.title ?? ''),
      location: raw.location ? [String(raw.location)] : [],
      email: String(raw.email ?? ''),
      phone: raw.phone ? String(raw.phone) : undefined,
    },
    summary: String(raw.summary ?? ''),
    summaryBullets: skills,
    experience: exp.map(e => ({
      company: String(e.company ?? ''),
      location: String(e.location ?? ''),
      role: String(e.role ?? ''),
      startDate: String(e.start ?? e.startDate ?? ''),
      endDate: String(e.end ?? e.endDate ?? 'Present'),
      bullets: (e.bullets as string[] | undefined) ?? [],
    })),
    education: edu.map(e => ({
      institution: String(e.institution ?? ''),
      location: String(e.location ?? ''),
      degree: String(e.degree ?? ''),
      startDate: String(e.startDate ?? ''),
      endDate: String(e.year ?? e.endDate ?? ''),
      bullets: [],
    })),
    languages: langs.map(l =>
      typeof l === 'string'
        ? { language: l, level: 'Professional' as const }
        : {
            language: String((l as Record<string, unknown>).language ?? l),
            level: ((l as Record<string, unknown>).level ?? 'Professional') as 'Native' | 'Professional' | 'Basic',
          }
    ),
    theme: themeName,
  };
}

export function toCoverLetterData(raw: Record<string, unknown>, cvRaw: Record<string, unknown>, themeName: ThemeName): CoverLetterData {
  return {
    personal: {
      fullName: String(cvRaw.name ?? ''),
      title: String(cvRaw.title ?? ''),
      location: cvRaw.location ? [String(cvRaw.location)] : [],
      email: String(cvRaw.email ?? ''),
      phone: cvRaw.phone ? String(cvRaw.phone) : undefined,
    },
    recipientName: String(raw.recipientName ?? ''),
    companyName: raw.targetCompany ? String(raw.targetCompany) : undefined,
    jobTitle: String(raw.targetRole ?? ''),
    jobDescription: '',
    paragraphs: (raw.highlights as string[] | undefined) ?? [],
    theme: themeName,
  };
}
