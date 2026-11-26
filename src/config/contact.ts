/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const AGENCY_CONTACT = {
  company: 'Lemon Marketing',
  email: 'info@lemon-marketing.de',
  phone: '+49 179 1618283',
  location: 'Wittstocker Str. 19, 10553 Berlin, Deutschland',
  website: 'https://www.lemon-marketing.de',
  officeHours: [
    { days: 'Mon - Fri', hours: '8:00 - 17:00' },
    { days: 'Saturday', hours: 'By Appointment' },
    { days: 'Sunday', hours: 'Closed' },
  ],
} as const;

export const IMPRINT_LEGAL = {
  company: 'Lemon Marketing UG (haftungsbeschränkt)',
  street: 'Wittstocker Str. 19',
  postalCity: '10553 Berlin',
  country: 'Deutschland',
  representative: 'Marcel Sandweg',
  email: 'info@lemon-marketing.de',
  phone: '+49 179 1618283',
  registerCourt: 'Amtsgericht Berlin-Charlottenburg',
  registerNumber: 'HRB 275148',
  vatId: 'DE455020409',
  jurisdiction: 'Berlin, soweit gesetzlich zulässig.',
} as const;
