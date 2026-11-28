export type Instructor = {
  id: string;
  name: string;
  role: string;
  bio: string;
  focus: string[];
};

export type FieldPlan = {
  levels: number;
  lessons: number;
  words: number;
  weeks: number;
  outcome: string;
  steps: string[];
};

export type Field = {
  id: string;
  name: string;
  tagline: string;
  blurb: string;
  pack?: string;
  nextUp?: boolean;
  samples: string[];
  instructors: Instructor[];
  plan: FieldPlan;
};

export const fields: Field[] = [
  {
    id: 'football',
    name: 'Football English',
    tagline: 'Talk the game in English.',
    blurb: 'Match-day words, positions, and how a result is described. The pack that is already built.',
    pack: 'Built · 24 words live',
    samples: ['pass', 'goal', 'match'],
    instructors: [
      {
        id: 'football-1',
        name: 'Mariam H.',
        role: 'Football English · levels 1 and 2',
        bio: 'Works with youth players on the words they need for a trial, a coach and a scout.',
        focus: ['Match day', 'Positions', 'Trial talk'],
      },
      {
        id: 'football-2',
        name: 'Omar S.',
        role: 'Football English · level 3',
        bio: 'Takes the reading-the-game level: possession, pressing and how teams talk about shape.',
        focus: ['Tactics words', 'Post-match', 'Reading the game'],
      },
    ],
    plan: {
      levels: 3,
      lessons: 6,
      words: 24,
      weeks: 4,
      outcome: 'Describe a match, your own game and your position in English.',
      steps: [
        'Start at level 1: the match itself, four words a lesson.',
        'Write one sentence with each word. Nothing is graded.',
        'Finish a level, then move to positions and tactics.',
        'Ask your instructor a question at the end of any lesson.',
      ],
    },
  },
  {
    id: 'medicine',
    name: 'Medical English',
    tagline: 'Say it clearly to a patient.',
    blurb: 'Consultation phrases, body systems and patient notes, for students and junior doctors.',
    samples: ['history', 'symptom', 'referral'],
    instructors: [
      {
        id: 'medicine-1',
        name: 'Nour A.',
        role: 'Medical English · consultations',
        bio: 'Focuses on the first two minutes of a consultation: greeting, history and explaining next steps.',
        focus: ['History taking', 'Explaining', 'Consent'],
      },
      {
        id: 'medicine-2',
        name: 'Youssef K.',
        role: 'Medical English · notes and handover',
        bio: 'Covers written English: patient notes, referrals and a clean handover at shift change.',
        focus: ['Notes', 'Referrals', 'Handover'],
      },
    ],
    plan: {
      levels: 4,
      lessons: 8,
      words: 32,
      weeks: 6,
      outcome: 'Take a history, explain a plan and write a short note in English.',
      steps: [
        'Level 1: the body and the first questions.',
        'Level 2: explaining a diagnosis in plain words.',
        'Level 3: notes, referrals and handover.',
        'Level 4: a full consultation, start to finish.',
      ],
    },
  },
  {
    id: 'engineering',
    name: 'Engineering English',
    tagline: 'Specs, drawings and safety.',
    blurb: 'Tolerances, drawings, safety briefings and site handovers, for engineers and technicians.',
    samples: ['tolerance', 'drawing', 'briefing'],
    instructors: [
      {
        id: 'engineering-1',
        name: 'Hassan M.',
        role: 'Engineering English · site',
        bio: 'Site language: briefings, instructions and asking for a check without losing time.',
        focus: ['Safety briefing', 'Instructions', 'Handover'],
      },
      {
        id: 'engineering-2',
        name: 'Salma R.',
        role: 'Engineering English · drawings',
        bio: 'Drawings and specs: dimensions, tolerances and the words that stop a mistake.',
        focus: ['Drawings', 'Tolerances', 'Reports'],
      },
    ],
    plan: {
      levels: 4,
      lessons: 8,
      words: 32,
      weeks: 6,
      outcome: 'Read a drawing, run a short briefing and write a clear report.',
      steps: [
        'Level 1: numbers, units and dimensions.',
        'Level 2: drawings and tolerances.',
        'Level 3: briefings and instructions.',
        'Level 4: reports and handover.',
      ],
    },
  },
  {
    id: 'tech',
    name: 'Tech English',
    tagline: 'Standups, tickets and reviews.',
    blurb: 'For developers and support teams: explain a bug, write a ticket, survive a code review.',
    samples: ['blocker', 'ticket', 'deploy'],
    instructors: [
      {
        id: 'tech-1',
        name: 'Kareem T.',
        role: 'Tech English · standups',
        bio: 'The daily standup: what you did, what is blocked, and how to ask for help fast.',
        focus: ['Standups', 'Blockers', 'Estimates'],
      },
      {
        id: 'tech-2',
        name: 'Dina F.',
        role: 'Tech English · written',
        bio: 'Tickets, pull requests and review comments that are clear without sounding rude.',
        focus: ['Tickets', 'Reviews', 'Docs'],
      },
    ],
    plan: {
      levels: 4,
      lessons: 8,
      words: 32,
      weeks: 6,
      outcome: 'Run a standup update, write a ticket and answer a review in English.',
      steps: [
        'Level 1: the standup, three sentences.',
        'Level 2: bugs and blockers.',
        'Level 3: tickets and pull requests.',
        'Level 4: interviews and technical explanations.',
      ],
    },
  },
  {
    id: 'tourism',
    name: 'Tourism English',
    tagline: 'Guests, bookings and problems.',
    blurb: 'Front desk, bookings and complaints, for anyone working with visitors.',
    samples: ['check-in', 'request', 'complaint'],
    instructors: [
      {
        id: 'tourism-1',
        name: 'Rana B.',
        role: 'Tourism English · front desk',
        bio: 'Check-in, requests and the polite phrases that keep a guest calm.',
        focus: ['Check-in', 'Requests', 'Directions'],
      },
      {
        id: 'tourism-2',
        name: 'Tarek N.',
        role: 'Tourism English · complaints',
        bio: 'Complaints and fixes: apologising, offering an option and closing the conversation well.',
        focus: ['Complaints', 'Offers', 'Follow-up'],
      },
    ],
    plan: {
      levels: 3,
      lessons: 6,
      words: 24,
      weeks: 4,
      outcome: 'Handle a check-in, a request and a complaint in English.',
      steps: [
        'Level 1: greetings and check-in.',
        'Level 2: requests, directions and local tips.',
        'Level 3: complaints and follow-up.',
      ],
    },
  },
  {
    id: 'general',
    name: 'General English',
    tagline: 'Zero to C1, no field.',
    blurb: 'The core track for anyone who wants English itself: everyday English from A1 up to C1.',
    nextUp: true,
    samples: ['hello', 'name', 'time'],
    instructors: [
      {
        id: 'general-1',
        name: 'Aya M.',
        role: 'General English · A1 to A2',
        bio: 'Starts from zero: introductions, numbers, time, and the first short conversations.',
        focus: ['A1 basics', 'Everyday', 'Speaking'],
      },
      {
        id: 'general-2',
        name: 'Mostafa E.',
        role: 'General English · B1 to C1',
        bio: 'Takes learners from everyday English to work English: emails, meetings and argument.',
        focus: ['B1 to C1', 'Writing', 'Meetings'],
      },
    ],
    plan: {
      levels: 5,
      lessons: 10,
      words: 40,
      weeks: 12,
      outcome: 'Move from your first sentence to reading and arguing in English at C1.',
      steps: [
        'A1: introduce yourself and handle daily situations.',
        'A2: past, future and short conversations.',
        'B1: work English — emails and meetings.',
        'B2 and C1: argument, nuance and long texts.',
      ],
    },
  },
];

export function fieldById(id: string | undefined) {
  return fields.find((field) => field.id === id);
}
