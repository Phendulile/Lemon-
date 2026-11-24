/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const AGENCY_CONTACT = {
  company: 'Lemon Marketing',
  email: 'info@lemon-marketing.de',
  phone: '+49 170 123 4567',
  location: 'Cologne / Frankfurt · Germany',
  website: 'https://www.lemon-marketing.de',
  officeHours: [
    { days: 'Mon - Fri', hours: '8:00 - 17:00' },
    { days: 'Saturday', hours: 'By Appointment' },
    { days: 'Sunday', hours: 'Closed' },
  ],
} as const;

export const IMPRINT_LEGAL = {
  company: 'Lemon Marketing',
  representative: 'Marcel Sandweg',
  email: 'info@lemon-marketing.de',
  phone: '+49 170 123 4567',
  location: 'Cologne / Frankfurt · Germany',
  website: 'https://www.lemon-marketing.de',
} as const;
