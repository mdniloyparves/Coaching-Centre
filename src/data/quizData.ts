import type { ResourceCategory } from './resourcesData';

export type QuizSubject = 'english' | 'ict' | 'combo';

export interface RecommendedSheetRef {
  resourceId: string;
  title: string;
  category: ResourceCategory;
  chapterTag: string;
}

export interface QuizQuestion {
  id: string;
  subject: Exclude<QuizSubject, 'combo'>;
  subjectLabel: string;
  topic: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  recommendedSheet: RecommendedSheetRef;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'eng-1',
    subject: 'english',
    subjectLabel: 'English',
    topic: 'Subject-Verb Agreement',
    question: 'Neither the teacher nor the students ___ present yesterday.',
    options: ['was', 'were', 'is', 'has been'],
    correctIndex: 1,
    explanation:
      'Neither...nor দ্বারা যুক্ত হলে নিকটতম Subject (the students - plural) এবং অতীত নির্দেশক yesterday অনুযায়ী were ব্যবহৃত হয়।',
    recommendedSheet: {
      resourceId: 'hsc-eng-verbs',
      title: 'Right Form of Verbs & Tense Mastery',
      category: 'hsc-english',
      chapterTag: 'Grammar Sheet 01',
    },
  },
  {
    id: 'eng-2',
    subject: 'english',
    subjectLabel: 'English',
    topic: 'Appropriate Preposition',
    question: 'He is proficient ___ English grammar and ICT.',
    options: ['at', 'on', 'in', 'with'],
    correctIndex: 2,
    explanation:
      '"দক্ষ" অর্থে Proficient-এর পর সর্বদা Appropriate Preposition হিসেবে in ব্যবহৃত হয় (proficient in)।',
    recommendedSheet: {
      resourceId: 'school-eng-grammar',
      title: 'Tense, Voice Change & Transformation',
      category: 'school-english',
      chapterTag: 'Grammar Foundation',
    },
  },
  {
    id: 'eng-3',
    subject: 'english',
    subjectLabel: 'English',
    topic: 'Tag Question',
    question: "Let's start our preparation seriously, ___?",
    options: ['will you', 'shall we', 'are we', 'don’t we'],
    correctIndex: 1,
    explanation:
      "কোনো Imperative Sentence যদি Let's বা Let us দিয়ে শুরু হয়, তবে তার Tag Question হিসেবে shall we বসে।",
    recommendedSheet: {
      resourceId: 'school-eng-grammar',
      title: 'Tense, Voice Change & Transformation',
      category: 'school-english',
      chapterTag: 'Grammar Foundation',
    },
  },
  {
    id: 'eng-4',
    subject: 'english',
    subjectLabel: 'English',
    topic: 'Conditional Sentence',
    question: 'If she had practiced the model tests, she ___ GPA-5.',
    options: ['would get', 'will get', 'would have got', 'had got'],
    correctIndex: 2,
    explanation:
      'এটি 3rd Conditional: If-clause এ had + V3 থাকলে Main Clause এ would have + V3 (would have got) বসে।',
    recommendedSheet: {
      resourceId: 'hsc-eng-narration',
      title: 'Narration & Sentence Connectors Guide',
      category: 'hsc-english',
      chapterTag: 'Grammar Sheet 02',
    },
  },
  {
    id: 'eng-5',
    subject: 'english',
    subjectLabel: 'English',
    topic: 'Right Form of Verbs',
    question: 'It is high time we ___ our English writing skills.',
    options: ['improve', 'improved', 'improving', 'have improved'],
    correctIndex: 1,
    explanation:
      'It is time বা It is high time-এর পর Subject থাকলে Verb-এর Past Indefinite form (V2 = improved) ব্যবহৃত হয়।',
    recommendedSheet: {
      resourceId: 'hsc-eng-verbs',
      title: 'Right Form of Verbs & Tense Mastery',
      category: 'hsc-english',
      chapterTag: 'Grammar Sheet 01',
    },
  },
  {
    id: 'ict-1',
    subject: 'ict',
    subjectLabel: 'ICT',
    topic: 'অধ্যায় ৩ · সংখ্যা পদ্ধতি',
    question: 'দশমিক সংখ্যা (২৫)₁₀-এর সঠিক বাইনারি মান কত?',
    options: ['11001', '10101', '11100', '10011'],
    correctIndex: 0,
    explanation:
      '২৫ = ১৬ + ৮ + ০ + ০ + ১ অর্থাৎ (11001)₂। ২ দিয়ে ধারাবাহিকভাবে ভাগ করে নিচ থেকে ওপরে ভাগশেষ সাজালেও 11001 পাওয়া যায়।',
    recommendedSheet: {
      resourceId: 'hsc-ict-ch3',
      title: 'সংখ্যা পদ্ধতি ও ডিজিটাল ডিভাইস (অধ্যায় ৩)',
      category: 'hsc-ict',
      chapterTag: 'ICT Chapter 03',
    },
  },
  {
    id: 'ict-2',
    subject: 'ict',
    subjectLabel: 'ICT',
    topic: 'অধ্যায় ৩ · ডিজিটাল ডিভাইস',
    question: 'নিচের কোন গেটগুলোকে সার্বজনীন গেট (Universal Gate) বলা হয়?',
    options: ['AND ও OR', 'XOR ও XNOR', 'NAND ও NOR', 'NOT ও AND'],
    correctIndex: 2,
    explanation:
      'NAND ও NOR গেট দিয়ে যেকোনো মৌলিক গেট (AND, OR, NOT) ও লজিক সার্কিট তৈরি করা যায় বলে এদের সার্বজনীন গেট বলা হয়।',
    recommendedSheet: {
      resourceId: 'hsc-ict-ch3',
      title: 'সংখ্যা পদ্ধতি ও ডিজিটাল ডিভাইস (অধ্যায় ৩)',
      category: 'hsc-ict',
      chapterTag: 'ICT Chapter 03',
    },
  },
  {
    id: 'ict-3',
    subject: 'ict',
    subjectLabel: 'ICT',
    topic: 'অধ্যায় ৪ · HTML ও ওয়েব ডিজাইন',
    question: 'HTML-এ একটি ওয়েবপেজে হাইপারলিংক যুক্ত করতে কোন ট্যাগ ব্যবহৃত হয়?',
    options: ['<link>', '<a>', '<href>', '<url>'],
    correctIndex: 1,
    explanation:
      'ওয়েবপেজে হাইপারলিংক তৈরি করতে Anchor ট্যাগ <a> এবং তার href অ্যাট্রিবিউট ব্যবহার করা হয়।',
    recommendedSheet: {
      resourceId: 'hsc-ict-ch4',
      title: 'ওয়েব ডিজাইন পরিচিতি ও HTML (অধ্যায় ৪)',
      category: 'hsc-ict',
      chapterTag: 'ICT Chapter 04',
    },
  },
  {
    id: 'ict-4',
    subject: 'ict',
    subjectLabel: 'ICT',
    topic: 'অধ্যায় ৩ · হেক্সাডেসিমেল',
    question: 'হেক্সাডেসিমেল সংখ্যা পদ্ধতিতে "F" প্রতীকের দশমিক মান কত?',
    options: ['১৪', '১৫', '১৬', '১০'],
    correctIndex: 1,
    explanation:
      'হেক্সাডেসিমেল পদ্ধতিতে A=১০, B=১১, C=১২, D=১৩, E=১৪ এবং F=১৫ নির্দেশ করে।',
    recommendedSheet: {
      resourceId: 'hsc-ict-ch3',
      title: 'সংখ্যা পদ্ধতি ও ডিজিটাল ডিভাইস (অধ্যায় ৩)',
      category: 'hsc-ict',
      chapterTag: 'ICT Chapter 03',
    },
  },
  {
    id: 'ict-5',
    subject: 'ict',
    subjectLabel: 'ICT',
    topic: 'অধ্যায় ৫ · C প্রোগ্রামিং',
    question: 'C প্রোগ্রামিংয়ে পূর্ণসংখ্যা (int) ইনপুট নেওয়ার সঠিক ফরম্যাট স্পেসিফায়ার কোনটি?',
    options: ['%f', '%c', '%d', '%s'],
    correctIndex: 2,
    explanation:
      'C প্রোগ্রামিং ভাষায় integer ডেটা টাইপের জন্য %d, float-এর জন্য %f এবং character-এর জন্য %c ব্যবহৃত হয়।',
    recommendedSheet: {
      resourceId: 'hsc-ict-ch5',
      title: 'প্রোগ্রামিং ভাষা সি (C Programming — অধ্যায় ৫)',
      category: 'hsc-ict',
      chapterTag: 'ICT Chapter 05',
    },
  },
];
