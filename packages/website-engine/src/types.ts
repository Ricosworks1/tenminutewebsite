export type ThemeName = 'minimal' | 'bold' | 'elegant' | 'tech' | 'warm' | 'dark';

export interface WebsiteData {
  businessName: string;
  tagline?: string;
  description: string;
  websiteType: 'landing' | 'portfolio' | 'business' | 'restaurant' | 'ecommerce' | 'blog' | 'personal';
  sections: WebsiteSection[];
  contact?: ContactInfo;
  social?: SocialLinks;
  theme: ThemeName;
}

export interface WebsiteSection {
  type: 'hero' | 'about' | 'services' | 'portfolio' | 'testimonials' | 'pricing' | 'team' | 'gallery' | 'faq' | 'contact' | 'cta' | 'features';
  heading?: string;
  subheading?: string;
  content?: string;
  items?: SectionItem[];
  ctaText?: string;
  ctaLink?: string;
}

export interface SectionItem {
  title: string;
  description?: string;
  icon?: string;
  price?: string;
  imageUrl?: string;
  link?: string;
}

export interface ContactInfo {
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  country?: string;
  whatsapp?: string;
}

export interface SocialLinks {
  linkedin?: string;
  twitter?: string;
  instagram?: string;
  facebook?: string;
  github?: string;
  youtube?: string;
}

export interface Theme {
  name: ThemeName;
  label: string;
  primary: string;
  primaryDark: string;
  accent: string;
  bg: string;
  text: string;
  textLight: string;
  fontFamily: string;
}

export interface GenerateWebsiteOptions {
  websiteData: WebsiteData;
  watermark?: boolean;
}
