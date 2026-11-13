/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ContactProfile {
  name: string;
  role: string;
  company: string;
  email: string;
  phone: string;
  website: string;
  linkedin: string;
  location: string;
  tagline: string;
}

export const MARCEL_PROFILE: ContactProfile = {
  name: 'Marcel Sandweg',
  role: 'Managing Director',
  company: 'Lemon Marketing',
  email: 'marcel@lemon-marketing.de',
  phone: '+49 170 123 4567',
  website: 'https://www.lemon-marketing.de',
  linkedin: 'https://www.linkedin.com/company/lemon-marketing',
  location: 'Cologne / Frankfurt · Germany',
  tagline: 'Boutique Digital Growth & Technology Agency — Digital growth. Made simple.',
};

export function generateVCard(profile: ContactProfile = MARCEL_PROFILE): void {
  const vCardData = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:Sandweg;Marcel;;;`,
    `FN:${profile.name}`,
    `ORG:${profile.company}`,
    `TITLE:${profile.role}`,
    `EMAIL;type=INTERNET;type=WORK;type=pref:${profile.email}`,
    `TEL;type=WORK;type=VOICE;type=pref:${profile.phone.replace(/\s+/g, '')}`,
    `URL:${profile.website}`,
    `ADR;type=WORK:;;Boutique Studio;Frankfurt / Cologne;;;Germany`,
    `NOTE:Boutique Digital Growth & Technology Agency — Websites, SEO & GEO, AI Integration, Digital Systems`,
    'END:VCARD',
  ].join('\r\n');

  const blob = new Blob([vCardData], { type: 'text/vcard;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', 'Marcel_Sandweg_Lemon_Marketing.vcf');
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
