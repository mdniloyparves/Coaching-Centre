import type { ResourceCategory } from './resourcesData';

export type QuizSubject = 'english' | 'ict' | 'combo';

export interface RecommendedSheetRef {
  resourceId: string;
  title: string;
  chapterTag: string;
  category: ResourceCategory;
}

export interface QuizQuestion {
  id: string;
  subject: 'english' | 'ict';
  subjectLabel: string;
  topic: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  recommendedSheet: RecommendedSheetRef;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'eng-q1',
    subject: 'english',
    subjectLabel: 'HSC English 2nd Paper',
    topic: 'Right Form of Verbs',
    question: 'It is high time we ___ our study habits for the upcoming board exam.',
    options: ['change', 'changed', 'are changing', 'will change'],
    correctIndex: 1,
    explanation:
      '"It is high time + Subject" থাকলে পরবর্তী Verb সর্বদা Past Indefinite (V2) হয়, তাই সঠিক উত্তর changed।',
    recommendedSheet: {
      resourceId: 'hsc-eng-verbs',
      title: 'Right Form of Verbs & Tense Mastery',
      chapterTag: 'Grammar Sheet 01',
      category: 'hsc-english',
    },
  },
  {
    id: 'eng-q2',
    subject: 'english',
    subjectLabel: 'HSC English 2nd Paper',
    topic: 'Preposition & Verb + ing',
    question: 'I look forward to ___ from you after the model test result.',
    options: ['hear', 'heard', 'hearing', 'be heard'],
    correctIndex: 2,
    explanation:
      'look forward to, with a view to, addicted to-এর পর Verb-এর সাথে -ing (Gerund) যুক্ত হয়, তাই hearing সঠিক।',
    recommendedSheet: {
      resourceId: 'hsc-eng-verbs',
      title: 'Right Form of Verbs & Tense Mastery',
      chapterTag: 'Grammar Sheet 01',
      category: 'hsc-english',
    },
  },
  {
    id: 'eng-q3',
    subject: 'english',
    subjectLabel: 'HSC English 2nd Paper',
    topic: 'Passage Narration',
    question: 'Direct speech-এ "Yes, Sir" থাকলে Indirect speech-এ কোনটি সঠিক রূপান্তর?',
    options: [
      'said yes politely',
      'replied respectfully in the affirmative',
      'asked if sir agreed',
      'told yes to sir',
    ],
    correctIndex: 1,
    explanation:
      'Passage Narration-এ "Sir" থাকলে respectfully এবং "Yes" থাকলে replied in the affirmative ব্যবহৃত হয়।',
    recommendedSheet: {
      resourceId: 'hsc-eng-narration',
      title: 'Narration & Sentence Connectors Guide',
      chapterTag: 'Grammar Sheet 02',
      category: 'hsc-english',
    },
  },
  {
    id: 'eng-q4',
    subject: 'english',
    subjectLabel: 'HSC English 2nd Paper',
    topic: 'Sentence Connectors',
    question: 'He worked very hard; ___, he achieved GPA-5 in the HSC examination.',
    options: ['nevertheless', 'on the contrary', 'consequently', 'although'],
    correctIndex: 2,
    explanation:
      'কোনো কাজের ফলাফল বোঝাতে consequently / therefore / as a result ব্যবহৃত হয়।',
    recommendedSheet: {
      resourceId: 'hsc-eng-narration',
      title: 'Narration & Sentence Connectors Guide',
      chapterTag: 'Grammar Sheet 02',
      category: 'hsc-english',
    },
  },
  {
    id: 'eng-q5',
    subject: 'english',
    subjectLabel: 'School & HSC Grammar',
    topic: 'Voice Change',
    question: 'Passive voice of "Students should follow the lecture sheet":',
    options: [
      'The lecture sheet should followed by students.',
      'The lecture sheet should be followed by students.',
      'The lecture sheet is following by students.',
      'The lecture sheet was follow by students.',
    ],
    correctIndex: 1,
    explanation:
      'Modal auxiliary (should) যুক্ত Active বাক্যকে Passive করতে হলে Modal + be + V3 বসে।',
    recommendedSheet: {
      resourceId: 'school-eng-grammar',
      title: 'Tense, Voice Change & Transformation',
      chapterTag: 'Grammar Foundation',
      category: 'school-english',
    },
  },
  {
    id: 'ict-q1',
    subject: 'ict',
    subjectLabel: 'HSC ICT (অধ্যায় ৩)',
    topic: 'Number System',
    question: 'হেক্সাডেসিমেল সংখ্যা পদ্ধতিতে (F)₁₆-এর সমতুল্য দশমিক (Decimal) মান কত?',
    options: ['১৪', '১৫', '১৬', '১৭'],
    correctIndex: 1,
    explanation:
      'Hexadecimal পদ্ধতিতে A=10, B=11, C=12, D=13, E=14 এবং F=15। তাই (F)₁₆ = (15)₁₀।',
    recommendedSheet: {
      resourceId: 'hsc-ict-ch3',
      title: 'সংখ্যা পদ্ধতি ও ডিজিটাল ডিভাইস (অধ্যায় ৩)',
      chapterTag: 'ICT Chapter 03',
      category: 'hsc-ict',
    },
  },
  {
    id: 'ict-q2',
    subject: 'ict',
    subjectLabel: 'HSC ICT (অধ্যায় ৩)',
    topic: 'Logic Gates',
    question: 'নিচের কোন দুটি গেইটকে সার্বজনীন গেইট (Universal Gate) বলা হয়?',
    options: ['AND ও OR', 'XOR ও XNOR', 'NAND ও NOR', 'NOT ও AND'],
    correctIndex: 2,
    explanation:
      'NAND এবং NOR গেইট দিয়ে মৌলিক ও যেকোনো যৌগিক লজিক গেইট তৈরি করা যায় বলে এদের সার্বজনীন গেইট বলে।',
    recommendedSheet: {
      resourceId: 'hsc-ict-ch3',
      title: 'সংখ্যা পদ্ধতি ও ডিজিটাল ডিভাইস (অধ্যায় ৩)',
      chapterTag: 'ICT Chapter 03',
      category: 'hsc-ict',
    },
  },
  {
    id: 'ict-q3',
    subject: 'ict',
    subjectLabel: 'HSC ICT (অধ্যায় ৪)',
    topic: 'HTML Tags',
    question: 'HTML টেবিলে একাধিক অনুভূমিক কলাম (Horizontal cells) একত্র করতে কোন অ্যাট্রিবিউট ব্যবহৃত হয়?',
    options: ['rowspan', 'colspan', 'cellmerge', 'spanwidth'],
    correctIndex: 1,
    explanation:
      'একাধিক কলাম (অনুভূমিক ঘর) একত্র করতে colspan এবং একাধিক সারি (উল্লম্ব ঘর) একত্র করতে rowspan ব্যবহৃত হয়।',
    recommendedSheet: {
      resourceId: 'hsc-ict-ch4',
      title: 'ওয়েব ডিজাইন পরিচিতি ও HTML (অধ্যায় ৪)',
      chapterTag: 'ICT Chapter 04',
      category: 'hsc-ict',
    },
  },
  {
    id: 'ict-q4',
    subject: 'ict',
    subjectLabel: 'HSC ICT (অধ্যায় ৪)',
    topic: 'HTML Hyperlink',
    question: 'HTML-এ হাইপারলিংক তৈরি করতে <a> ট্যাগের সাথে কোন অ্যাট্রিবিউটটি বাধ্যতামূলক?',
    options: ['src', 'link', 'href', 'url'],
    correctIndex: 2,
    explanation:
      'অ্যাঙ্কর ট্যাগ <a>-এর গন্তব্য ঠিকানা নির্ধারণের জন্য href অ্যাট্রিবিউট ব্যবহৃত হয়।',
    recommendedSheet: {
      resourceId: 'hsc-ict-ch4',
      title: 'ওয়েব ডিজাইন পরিচিতি ও HTML (অধ্যায় ৪)',
      chapterTag: 'ICT Chapter 04',
      category: 'hsc-ict',
    },
  },
  {
    id: 'ict-q5',
    subject: 'ict',
    subjectLabel: 'HSC ICT (অধ্যায় ৫)',
    topic: 'C Programming',
    question: 'সি প্রোগ্রামে float ডেটা টাইপের মান ইনপুট বা আউটপুট নিতে কোন ফরম্যাট স্পেসিফায়ার ব্যবহৃত হয়?',
    options: ['%d', '%c', '%f', '%s'],
    correctIndex: 2,
    explanation:
      'সি প্রোগ্রামে integer-এর জন্য %d, character-এর জন্য %c এবং floating point সংখ্যার জন্য %f ব্যবহৃত হয়।',
    recommendedSheet: {
      resourceId: 'hsc-ict-ch5',
      title: 'প্রোগ্রামিং ভাষা সি (C Programming — অধ্যায় ৫)',
      chapterTag: 'ICT Chapter 05',
      category: 'hsc-ict',
    },
  },
];
