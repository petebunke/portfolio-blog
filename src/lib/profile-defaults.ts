// The résumé content shown until a "Résumé" document is published in Sanity.
// It's also what that document is pre-filled with when you first open it in
// the Studio, so you don't have to type it in again.

import type { Profile } from './types';

export const defaultProfile: Profile = {
  workExperience: [
    {
      company: 'Macnica Americas',
      role: 'Web Development and Digital Marketing Specialist',
      dates: 'January 2025 - June 2026',
    },
    {
      company: 'Intel Corporation',
      role: 'Technical Platform Professional',
      dates: 'August 2019 - November 2024',
    },
    { company: 'Diem', role: 'Digital Art Director', dates: 'October 2018 - April 2019' },
    {
      company: 'Portland State University',
      role: 'Web Development Specialist',
      dates: 'June 2017 - October 2018',
    },
    {
      company: 'Cestusline, Inc.',
      role: 'Web Production Manager',
      dates: 'April 2017 - June 2017',
    },
    { company: 'FuneralNet', role: 'Digital Art Director', dates: 'June 2014 - February 2017' },
    { company: 'ActivePrime', role: 'Web Designer/Developer', dates: 'April 2014 - June 2014' },
    { company: 'People Power Company', role: 'UI Designer', dates: 'February 2014 - April 2014' },
    {
      company: 'Webstract Marketing',
      role: 'Front End SEO Specialist',
      dates: 'December 2013 - February 2014',
    },
  ],
  education: {
    degree: "Bachelor's of Science (B.S.) - Web Design + Interactive Media",
    schools: [
      'The Art Institute - Inland Empire - San Bernardino, CA (2011-2013)',
      'The Art Institute - Los Angeles - Santa Monica, CA (2009-2011)',
    ],
    honors:
      "3.5 GPA, Dean's Honor Roll, Best of Quarter (Digital Identity Branding, Intro to Video)",
  },
  objective:
    'Elegant and AI-enhanced UX/UI, visual design, & development for any hiring manager in search of a versatile creative lead with management experience.',
  strengths: [
    'Self-starter, ambitious, highly adaptive to change',
    'Goal-oriented, possesses strong leadership skills',
    'Organized and efficient, skilled multitasker',
    'Articulate, personable and diplomatic',
    'Bilingual (Spanish)',
  ],
  resume: null,
};
