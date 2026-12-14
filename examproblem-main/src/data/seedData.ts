import type {
  Member,
  SkillCategory,
  SkillOffer,
  SkillSwapState,
  TimeSlot,
} from '@/types';

export const SKILL_CATEGORIES: SkillCategory[] = [
  'Programming',
  'Web Development',
  'Artificial Intelligence',
  'Graphic Design',
  'UI/UX Design',
  'Video Editing',
  'Photography',
  'Public Speaking',
  'Communication',
  'Mathematics',
  'Languages',
  'Music',
  'Business',
];

export const ROLL_NUMBER = '[YOUR ROLL NUMBER]';

export function createDemoMembers(): Member[] {
  return [
    {
      id: 'm-aditya',
      name: 'Aditya Sharma',
      avatar: 'AS',
      role: 'Full-Stack & Python Mentor',
      bio: 'CS undergrad building distributed web apps and teaching Python fundamentals, clean APIs, and React architecture.',
      skills: ['Python', 'Web Development', 'Artificial Intelligence', 'Mathematics'],
      startingCredits: 10,
      balance: 10,
    },
    {
      id: 'm-rahul',
      name: 'Rahul Verma',
      avatar: 'RV',
      role: 'Visual & Brand Designer',
      bio: 'Visual designer focused on typography, brand systems, motion graphics, and short-form video storytelling.',
      skills: ['Graphic Design', 'Video Editing', 'Business'],
      startingCredits: 10,
      balance: 10,
    },
    {
      id: 'm-priya',
      name: 'Priya Singh',
      avatar: 'PS',
      role: 'Product Designer & Photographer',
      bio: 'UI/UX researcher and portrait photographer helping peers craft intuitive interfaces and crisp visual narratives.',
      skills: ['UI/UX Design', 'Photography', 'Music'],
      startingCredits: 10,
      balance: 10,
    },
    {
      id: 'm-arjun',
      name: 'Arjun Mehta',
      avatar: 'AM',
      role: 'Debate Lead & Strategist',
      bio: 'Varsity debater and campus founder mentoring students on confident speaking, pitch decks, and persuasion.',
      skills: ['Public Speaking', 'Communication', 'Languages', 'Business'],
      startingCredits: 10,
      balance: 10,
    },
  ];
}

function addHours(base: Date, hours: number): Date {
  return new Date(base.getTime() + hours * 60 * 60 * 1000);
}

function buildSlotsForOffer(
  offerId: string,
  duration: 30 | 60,
  dayOffsetsHours: number[],
  now: Date
): TimeSlot[] {
  return dayOffsetsHours.map((offsetHrs, idx) => {
    const start = addHours(now, offsetHrs);
    start.setMinutes(0, 0, 0);
    // Ensure strictly in the future
    if (start.getTime() <= now.getTime()) {
      start.setTime(now.getTime() + (idx + 2) * 60 * 60 * 1000);
    }
    const end = new Date(start.getTime() + duration * 60 * 1000);
    return {
      id: `slot-${offerId}-${idx + 1}`,
      offerId,
      startTime: start.toISOString(),
      endTime: end.toISOString(),
      isBooked: false,
      bookingId: null,
    };
  });
}

export function createSeedState(now: Date = new Date()): SkillSwapState {
  const members = createDemoMembers();
  const createdAt = now.toISOString();

  const rawOffers: Array<
    Omit<SkillOffer, 'averageRating' | 'reviewCount' | 'createdAt'> & {
      slotOffsets: number[];
    }
  > = [
    {
      id: 'offer-python-101',
      title: 'Python Zero-to-Automation Workshop',
      description:
        'Master Python data structures, list comprehensions, and build a real CLI automation script from scratch in one focused session.',
      mentorId: 'm-aditya',
      category: 'Programming',
      difficulty: 'Beginner',
      duration: 60,
      creditCost: 3,
      baseRatingSum: 48,
      baseReviewCount: 10,
      slotOffsets: [4, 26, 52, 98],
    },
    {
      id: 'offer-react-ts',
      title: 'Modern React & TypeScript State Patterns',
      description:
        'Learn clean component composition, custom hooks, and predictable state management with TypeScript and Zustand.',
      mentorId: 'm-aditya',
      category: 'Web Development',
      difficulty: 'Intermediate',
      duration: 60,
      creditCost: 4,
      baseRatingSum: 44,
      baseReviewCount: 9,
      slotOffsets: [8, 30, 74, 120],
    },
    {
      id: 'offer-ai-prompts',
      title: 'Applied LLM Engineering & RAG Basics',
      description:
        'Understand embeddings, structured outputs, and prompt evaluation loops to ship reliable AI-powered student projects.',
      mentorId: 'm-aditya',
      category: 'Artificial Intelligence',
      difficulty: 'Advanced',
      duration: 60,
      creditCost: 5,
      baseRatingSum: 29,
      baseReviewCount: 6,
      slotOffsets: [12, 48, 84],
    },
    {
      id: 'offer-brand-design',
      title: 'Minimalist Brand Identity & Typography',
      description:
        'Design cohesive color systems, font pairings, and modern startup logos in Figma without relying on generic templates.',
      mentorId: 'm-rahul',
      category: 'Graphic Design',
      difficulty: 'Beginner',
      duration: 60,
      creditCost: 3,
      baseRatingSum: 39,
      baseReviewCount: 8,
      slotOffsets: [5, 28, 60, 110],
    },
    {
      id: 'offer-video-editing',
      title: 'Fast-Paced Storytelling & Video Cuts',
      description:
        'Learn J-cuts, pacing, color grading fundamentals, and audio ducking to make hackathon demos and reels look cinematic.',
      mentorId: 'm-rahul',
      category: 'Video Editing',
      difficulty: 'Intermediate',
      duration: 30,
      creditCost: 2,
      baseRatingSum: 23,
      baseReviewCount: 5,
      slotOffsets: [6, 34, 78],
    },
    {
      id: 'offer-figma-ui',
      title: 'UI/UX Design Systems & Auto-Layout',
      description:
        'Build responsive component libraries, spacing tokens, and interactive prototypes in Figma that engineers love to implement.',
      mentorId: 'm-priya',
      category: 'UI/UX Design',
      difficulty: 'Intermediate',
      duration: 60,
      creditCost: 3,
      baseRatingSum: 53,
      baseReviewCount: 11,
      slotOffsets: [7, 29, 64, 130],
    },
    {
      id: 'offer-photo-light',
      title: 'Natural Light Portrait Photography',
      description:
        'Master framing, golden-hour lighting, and quick Lightroom edits using just a mirrorless camera or modern smartphone.',
      mentorId: 'm-priya',
      category: 'Photography',
      difficulty: 'Beginner',
      duration: 30,
      creditCost: 2,
      baseRatingSum: 28,
      baseReviewCount: 6,
      slotOffsets: [10, 40, 88],
    },
    {
      id: 'offer-public-speaking',
      title: 'Stage Presence & High-Impact Speaking',
      description:
        'Overcome stage fright, structure memorable openings, and command attention during class presentations and demo days.',
      mentorId: 'm-arjun',
      category: 'Public Speaking',
      difficulty: 'Beginner',
      duration: 60,
      creditCost: 3,
      baseRatingSum: 47,
      baseReviewCount: 10,
      slotOffsets: [3, 25, 55, 102],
    },
    {
      id: 'offer-interview-comm',
      title: 'Technical & Behavioral Communication Lab',
      description:
        'Practice concise STAR storytelling, thinking aloud clearly, and handling tough follow-up questions with confidence.',
      mentorId: 'm-arjun',
      category: 'Communication',
      difficulty: 'Intermediate',
      duration: 30,
      creditCost: 2,
      baseRatingSum: 34,
      baseReviewCount: 7,
      slotOffsets: [9, 36, 72, 118],
    },
    {
      id: 'offer-linear-algebra',
      title: 'Visual Linear Algebra for ML',
      description:
        'Build geometric intuition for vectors, eigenvalues, and matrix transformations behind neural networks and graphics.',
      mentorId: 'm-aditya',
      category: 'Mathematics',
      difficulty: 'Intermediate',
      duration: 60,
      creditCost: 3,
      baseRatingSum: 24,
      baseReviewCount: 5,
      slotOffsets: [16, 44, 92],
    },
    {
      id: 'offer-spanish-conv',
      title: 'Conversational Spanish Kickstart',
      description:
        'Skip rote memorization and practice real-world travel, campus, and everyday dialogues with instant pronunciation feedback.',
      mentorId: 'm-arjun',
      category: 'Languages',
      difficulty: 'Beginner',
      duration: 30,
      creditCost: 1,
      baseRatingSum: 19,
      baseReviewCount: 4,
      slotOffsets: [11, 38, 82, 140],
    },
    {
      id: 'offer-acoustic-guitar',
      title: 'Fingerstyle Guitar & Chord Voicings',
      description:
        'Learn smooth chord transitions, rhythm patterns, and your first complete fingerstyle arrangement in 30 minutes.',
      mentorId: 'm-priya',
      category: 'Music',
      difficulty: 'Beginner',
      duration: 30,
      creditCost: 2,
      baseRatingSum: 18,
      baseReviewCount: 4,
      slotOffsets: [14, 50, 96],
    },
    {
      id: 'offer-pitch-deck',
      title: 'Startup Pitch Decks & Unit Economics',
      description:
        'Craft a sharp 10-slide investor narrative, validate problem-solution fit, and model realistic student startup metrics.',
      mentorId: 'm-rahul',
      category: 'Business',
      difficulty: 'Advanced',
      duration: 60,
      creditCost: 4,
      baseRatingSum: 33,
      baseReviewCount: 7,
      slotOffsets: [18, 54, 106],
    },
    {
      id: 'offer-rust-systems',
      title: 'Memory-Safe Systems in Rust',
      description:
        'Demystify ownership, borrowing, and lifetimes through practical mini-exercises for C/C++ and Python developers.',
      mentorId: 'm-aditya',
      category: 'Programming',
      difficulty: 'Advanced',
      duration: 60,
      creditCost: 5,
      baseRatingSum: 20,
      baseReviewCount: 4,
      slotOffsets: [20, 68, 124],
    },
  ];

  const offers: SkillOffer[] = [];
  const slots: TimeSlot[] = [];

  for (const raw of rawOffers) {
    const { slotOffsets, ...rest } = raw;
    offers.push({
      ...rest,
      averageRating: Number((raw.baseRatingSum / raw.baseReviewCount).toFixed(1)),
      reviewCount: raw.baseReviewCount,
      createdAt,
    });
    slots.push(...buildSlotsForOffer(raw.id, raw.duration, slotOffsets, now));
  }

  return {
    version: 1,
    currentMemberId: 'm-aditya',
    nextBookingSeq: 1,
    nextTxSeq: 1,
    members,
    offers,
    slots,
    bookings: [],
    transactions: [],
    reserveLedger: [],
    ratings: [],
    notifications: [
      {
        id: 'notif-welcome-1',
        memberId: 'm-aditya',
        title: 'Welcome to SkillSwap',
        message: 'You have 10 starting time credits. Explore the marketplace or publish a skill offer.',
        type: 'info',
        read: false,
        createdAt,
      },
    ],
  };
}
