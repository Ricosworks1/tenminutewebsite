export interface PersonalInfo {
  fullName: string;
  title: string;
  location: string[];
  email: string;
  phone?: string;
  whatsapp?: string;
  telegram?: string;
  linkedin?: string;
  github?: string;
  twitter?: string;
  website?: string;
  quote?: string;
}

export interface Experience {
  company: string;
  companyDescription?: string;
  location: string;
  role: string;
  startDate: string;
  endDate: string;
  bullets: string[];
}

export interface Education {
  institution: string;
  location: string;
  degree: string;
  startDate: string;
  endDate: string;
  bullets: string[];
}

export interface Reference {
  name: string;
  title: string;
  company: string;
  phone?: string;
  email?: string;
}

export interface Language {
  language: string;
  level: 'Native' | 'Professional' | 'Basic';
}

export interface CVData {
  personal: PersonalInfo;
  summary: string;
  summaryBullets: string[];
  experience: Experience[];
  education: Education[];
  extracurricular?: string;
  languages: Language[];
  certifications?: string[];
  references?: Reference[];
  theme: ThemeName;
}

export interface CoverLetterData {
  personal: PersonalInfo;
  recipientName: string;
  recipientTitle?: string;
  companyName?: string;
  jobTitle: string;
  jobDescription: string;
  paragraphs: string[];
  references?: Reference[];
  theme: ThemeName;
}

export type ThemeName = 'classic' | 'navy' | 'emerald' | 'slate' | 'warm' | 'midnight';

export interface Theme {
  name: ThemeName;
  label: string;
  accent: string;
  accentLight: string;
  text: string;
}

export interface GeneratedDocument {
  html: string;
  pdf: Buffer;
  watermarked: boolean;
}
