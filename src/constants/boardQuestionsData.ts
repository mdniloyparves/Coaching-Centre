import type {
  BoardExamItem,
  BoardPaperSubject,
  EducationBoard,
  ExamLevel,
} from '../types/coaching';

export const EDUCATION_BOARDS: EducationBoard[] = [
  'Dhaka',
  'Rajshahi',
  'Cumilla',
  'Jashore',
  'Chattogram',
  'Barishal',
  'Sylhet',
  'Dinajpur',
  'Mymensingh',
];

export const BOARD_EXAM_YEARS: number[] = [2026, 2025, 2024, 2023, 2022];

export const BOARD_SUBJECTS: BoardPaperSubject[] = [
  {
    id: 'ssc-eng-1',
    level: 'SSC',
    name: 'English 1st Paper',
    bengaliName: 'এসএসসি ইংরেজি ১ম পত্র',
    subjectCode: '107',
    tagline: 'Seen Passage, Unseen Passage, Summary & Writing Part',
  },
  {
    id: 'ssc-eng-2',
    level: 'SSC',
    name: 'English 2nd Paper',
    bengaliName: 'এসএসসি ইংরেজি ২য় পত্র',
    subjectCode: '108',
    tagline: 'Grammar (Gap Filling, Narration, Transformation) & Composition',
  },
  {
    id: 'ssc-math',
    level: 'SSC',
    name: 'Math',
    bengaliName: 'এসএসসি গণিত',
    subjectCode: '109',
    tagline: 'Algebra, Geometry, Trigonometry, Mensuration & Statistics',
  },
  {
    id: 'ssc-science',
    level: 'SSC',
    name: 'General Science',
    bengaliName: 'এসএসসি সাধারণ বিজ্ঞান',
    subjectCode: '127',
    tagline: 'Nutrition, Force, Light, Acids-Bases & Everyday Science',
  },
  {
    id: 'hsc-eng-1',
    level: 'HSC',
    name: 'English 1st Paper',
    bengaliName: 'এইচএসসি ইংরেজি ১ম পত্র',
    subjectCode: '107',
    tagline: 'Reading Comprehension, Flow Chart, Cloze Test & Theme Writing',
  },
  {
    id: 'hsc-eng-2',
    level: 'HSC',
    name: 'English 2nd Paper',
    bengaliName: 'এইচএসসি ইংরেজি ২য় পত্র',
    subjectCode: '108',
    tagline: 'Preposition, Modifiers, Connectors, Narration & Formal Letter',
  },
  {
    id: 'hsc-ict',
    level: 'HSC',
    name: 'ICT',
    bengaliName: 'এইচএসসি তথ্য ও যোগাযোগ প্রযুক্তি',
    subjectCode: '275',
    tagline: 'Number System, Logic Gates, HTML, C Programming & SQL Database',
  },
];

export function getSubjectsByLevel(level: ExamLevel): BoardPaperSubject[] {
  return BOARD_SUBJECTS.filter((subject) => subject.level === level);
}

export function findBoardSubjectById(subjectId: string): BoardPaperSubject | undefined {
  return BOARD_SUBJECTS.find((subject) => subject.id === subjectId);
}

export function hasBoardQuestionAvailable(item: BoardExamItem): boolean {
  return Boolean(
    item.questionPdfDataUrl ||
      item.questionText?.trim() ||
      item.questionLink?.trim() ||
      (item.questionSections && item.questionSections.length > 0)
  );
}

export function hasBoardSolutionAvailable(item: BoardExamItem): boolean {
  return Boolean(
    item.solutionPdfDataUrl ||
      item.solutionText?.trim() ||
      item.solutionLink?.trim() ||
      (item.solutionSections && item.solutionSections.length > 0)
  );
}

export const DEFAULT_BOARD_EXAMS: BoardExamItem[] = [
  // SSC English 1st Paper (107)
  {
    id: 'ssc-eng-1-dhaka-2026',
    level: 'SSC',
    subjectId: 'ssc-eng-1',
    subjectName: 'English 1st Paper',
    subjectCode: '107',
    board: 'Dhaka',
    year: 2026,
    examTitle: 'SSC Examination 2026 — Dhaka Board',
    marksAndTime: 'Full Marks: 100 · Time: 3 Hours',
    updatedAtLabel: '১৪ ডিসেম্বর ২০২৬',
    questionSections: [
      {
        heading: 'Part A: Reading Test (50 Marks)',
        items: [
          '1. Read the passage on "21 February — International Mother Language Day" and answer the MCQ (1×7 = 7) & Short Questions (2×5 = 10).',
          '2. Read the text on "Pahela Boishakh" and complete the gap-filling without clues (1×5 = 5).',
          '3. Information Transfer Table on the life & achievements of Zainul Abedin (1×5 = 5) and Summary Writing (10 Marks).',
          '4. Matching Table phrases (1×5 = 5) and Rearranging 8 jumbled sentences on Sheikh Saadi (8 Marks).',
        ],
      },
      {
        heading: 'Part B: Writing Test (50 Marks)',
        items: [
          '8. Write a Paragraph on "A Book Fair You Visited" (10 Marks).',
          '9. Complete the Story: "Once there lived a woodcutter in a village..." (10 Marks).',
          '10. Describe the Pie Chart showing percentages of SSC students’ favorite co-curricular activities (10 Marks).',
          '11. Write an Email to your friend describing your preparation for the upcoming SSC Examination (10 Marks) & Dialogue on "Importance of Learning English" (10 Marks).',
        ],
      },
    ],
    // Solution intentionally omitted for 2026 Dhaka to demonstrate "Solution Coming Soon"
  },
  {
    id: 'ssc-eng-1-jashore-2025',
    level: 'SSC',
    subjectId: 'ssc-eng-1',
    subjectName: 'English 1st Paper',
    subjectCode: '107',
    board: 'Jashore',
    year: 2025,
    examTitle: 'SSC Examination 2025 — Jashore Board',
    marksAndTime: 'Full Marks: 100 · Time: 3 Hours',
    updatedAtLabel: '১২ নভেম্বর ২০২৫',
    questionSections: [
      {
        heading: 'Part A: Reading Comprehension',
        items: [
          'Seen Passage: "Heritage — The Shat Gambuj Mosque" (MCQ 7 Marks + Open-ended Questions 10 Marks).',
          'Gap Filling without clues: "Renewable Energy & Climate Resilience" (5 Marks).',
          'Unseen Passage: Biography of Begum Rokeya — Information Transfer (5 Marks) & Summary (10 Marks).',
        ],
      },
      {
        heading: 'Part B: Guided Writing',
        items: [
          'Paragraph: "Tree Plantation" (10 Marks).',
          'Completing Story: "Unity is Strength — An Old Farmer and His Four Quarrelsome Sons" (10 Marks).',
          'Graph Description: "Internet Users Growth in Bangladesh (2018–2024)" (10 Marks).',
        ],
      },
    ],
    solutionSections: [
      {
        heading: 'Solved Answers — Reading Test',
        items: [
          'Q1 (MCQ): (a) iv. World Heritage Site; (b) ii. Khan Jahan Ali; (c) iii. 60 pillars; (d) i. 77 domes; (e) iii. Bagerhat.',
          'Q3 (Without Clues): (a) blessing; (b) dependent; (c) fossil; (d) solar; (e) sustainable.',
          'Q5 (Summary Key Points): Begum Rokeya pioneered women’s education in Bengal, founded Sakhawat Memorial Girls’ School, and advocated equal rights through her writings.',
        ],
      },
      {
        heading: 'Model Writing Outline',
        items: [
          'Graph Description Structure: Introduction (topic & period) → Peak & lowest year comparison → Steady upward trend (25% to 74%) → Concluding remark.',
          'Story Moral Tip: End clearly with a relevant proverb ("United we stand, divided we fall") and keep tense consistent in Past Simple.',
        ],
      },
    ],
  },
  {
    id: 'ssc-eng-1-rajshahi-2024',
    level: 'SSC',
    subjectId: 'ssc-eng-1',
    subjectName: 'English 1st Paper',
    subjectCode: '107',
    board: 'Rajshahi',
    year: 2024,
    examTitle: 'SSC Examination 2024 — Rajshahi Board',
    marksAndTime: 'Full Marks: 100 · Time: 3 Hours',
    updatedAtLabel: '০৮ মে ২০২৪',
    questionSections: [
      {
        heading: 'Part A: Reading Test',
        items: [
          'Seen Passage: "May Day & Workers’ Rights" — MCQ & 5 Analytical Questions.',
          'Rearranging Sentences: "Robert Bruce & the Spider" (8 sentences).',
        ],
      },
      {
        heading: 'Part B: Writing Test',
        items: [
          'Paragraph: "Traffic Jam in Bangladesh" & Dialogue: "Benefits of Early Rising".',
        ],
      },
    ],
    solutionSections: [
      {
        heading: 'Board Solution Highlights',
        items: [
          'Rearrange Sequence: (d) → (b) → (f) → (a) → (h) → (c) → (g) → (e).',
          'Key Vocabulary Answers: commemorate = observe solemnly; strike = protest stoppage; solidarity = unity among workers.',
        ],
      },
    ],
  },

  // SSC English 2nd Paper (108)
  {
    id: 'ssc-eng-2-cumilla-2025',
    level: 'SSC',
    subjectId: 'ssc-eng-2',
    subjectName: 'English 2nd Paper',
    subjectCode: '108',
    board: 'Cumilla',
    year: 2025,
    examTitle: 'SSC Examination 2025 — Cumilla Board',
    marksAndTime: 'Full Marks: 100 · Time: 3 Hours',
    updatedAtLabel: '২০ নভেম্বর ২০২৫',
    questionSections: [
      {
        heading: 'Part A: Grammar (60 Marks)',
        items: [
          '1. Gap Filling with Clues (0.5×10 = 5 Marks) — Topic: Value of Time.',
          '4. Right Form of Verbs (0.5×10 = 5 Marks) — Topic: Discipline in Student Life.',
          '5. Changing Narrative Style (5 Marks): Direct to Indirect Speech.',
          '6. Changing Sentences (1×10 = 10 Marks): Affirmative, Negative, Passive, Complex & Degree.',
          '7. Completing Sentences (1×5 = 5 Marks) & 9. Tag Questions (1×5 = 5 Marks).',
        ],
      },
      {
        heading: 'Part B: Composition (40 Marks)',
        items: [
          '12. CV with Cover Letter for the post of "Computer Operator".',
          '13. Formal Application to the Headmaster for "Setting Up a Multimedia Classroom".',
          '14. Composition on "Wonders of Modern Science" (12 Marks).',
        ],
      },
    ],
    solutionSections: [
      {
        heading: 'Grammar Complete Solutions',
        items: [
          'Right Form of Verbs: (a) is called; (b) ensures; (c) cannot prosper; (d) following; (e) leads; (f) should cultivate; (g) obeys; (h) is respected; (i) makes; (j) neglected.',
          'Tag Questions: (a) Let’s help the flood-affected people, shall we? (b) Nobody trusts a liar, do they? (c) Every mother loves her child, don’t they? (d) Nothing is impossible, is it? (e) Don’t waste your time, will you?',
          'Narration Solution: Rashed asked his friend why he looked so sad. His friend replied that he had lost his pen and added that it was a gift from his father.',
        ],
      },
    ],
  },
  {
    id: 'ssc-eng-2-jashore-2026',
    level: 'SSC',
    subjectId: 'ssc-eng-2',
    subjectName: 'English 2nd Paper',
    subjectCode: '108',
    board: 'Jashore',
    year: 2026,
    examTitle: 'SSC Examination 2026 — Jashore Board',
    marksAndTime: 'Full Marks: 100 · Time: 3 Hours',
    updatedAtLabel: '১৫ ডিসেম্বর ২০২৬',
    questionSections: [
      {
        heading: 'Part A: Grammar (60 Marks)',
        items: [
          'Prepositions & Articles Gap Filling: "Patriotism & Civic Responsibility".',
          'Suffix & Prefix Exercise: "Honesty is the Best Policy" (10 Gaps).',
          'Sentence Connectors & Punctuation Marks (Passage Editing).',
        ],
      },
    ],
    solutionSections: [
      {
        heading: 'Answer Key (Prepositions, Suffix/Prefix & Connectors)',
        items: [
          'Suffix/Prefix: (a) honesty; (b) truthfulness; (c) dishonest; (d) impossible; (e) respected; (f) sincerity; (g) successful; (h) corruption; (i) harmful; (j) dutiful.',
          'Connectors: (a) However; (b) Moreover; (c) As a result; (d) Therefore; (e) Finally.',
        ],
      },
    ],
  },

  // SSC Math (109)
  {
    id: 'ssc-math-jashore-2025',
    level: 'SSC',
    subjectId: 'ssc-math',
    subjectName: 'Math',
    subjectCode: '109',
    board: 'Jashore',
    year: 2025,
    examTitle: 'SSC Examination 2025 — Jashore Board',
    marksAndTime: 'CQ: 70 + MCQ: 30 · Time: 3 Hours',
    updatedAtLabel: '২২ নভেম্বর ২০২৫',
    questionSections: [
      {
        heading: 'Creative Questions (CQ) Highlights',
        items: [
          'Algebra Q1: Given f(x) = (3x + 1)/(3x - 1) and x + 1/x = √3, prove x⁶ + 1/x⁶ = -2 and solve f(x²) relation.',
          'Geometry Q4: Prove that the angle subtended by an arc at the centre of a circle is double the angle subtended by it at any point on the remaining part.',
          'Trigonometry Q7: Given tanθ + secθ = x, prove sinθ = (x² - 1)/(x² + 1) and find height of a tower at 30° and 60° elevation.',
          'Statistics Q10: Find Mean, Median & Mode from the grouped frequency table (Class interval 31–40 up to 81–90).',
        ],
      },
    ],
    solutionSections: [
      {
        heading: 'Step-by-Step Worked Solutions',
        items: [
          'Q1 Answer: x + 1/x = √3 ⇒ x³ + 1/x³ = (√3)³ - 3√3 = 0 ⇒ (x³ + 1/x³)² - 2 = 0² - 2 = -2 (Proved).',
          'Q7 Answer: secθ - tanθ = 1/x ⇒ Adding gives 2secθ = x + 1/x; Subtracting gives 2tanθ = x - 1/x ⇒ sinθ = tanθ/secθ = (x² - 1)/(x² + 1).',
          'Q10 Statistics Answer: Assumed mean step-deviation gives Mean = 61.4, Median Class = (51–60) → 58.75, Mode = 63.33.',
        ],
      },
    ],
  },
  {
    id: 'ssc-math-chattogram-2023',
    level: 'SSC',
    subjectId: 'ssc-math',
    subjectName: 'Math',
    subjectCode: '109',
    board: 'Chattogram',
    year: 2023,
    examTitle: 'SSC Examination 2023 — Chattogram Board',
    marksAndTime: 'CQ: 70 + MCQ: 30 · Time: 3 Hours',
    updatedAtLabel: '১৮ জুন ২০২৩',
    questionSections: [
      {
        heading: 'Algebra, Mensuration & Set Functions',
        items: [
          'Set Theory Q2: A = {x ∈ N : x² > 15 and x³ < 225}, B = {x ∈ N : x is prime and x ≤ 7}. Determine P(A ∩ B).',
          'Mensuration Q8: Length of a rectangular garden is twice its breadth; area is 512 sq.m. Find cost of fencing around it.',
        ],
      },
    ],
    solutionSections: [
      {
        heading: 'Exact Numerical Answers',
        items: [
          'Q2: A = {4, 5, 6}, B = {2, 3, 5, 7} ⇒ A ∩ B = {5} ⇒ P(A ∩ B) = {∅, {5}} (2 elements).',
          'Q8: Breadth = 16m, Length = 32m, Perimeter = 96m.',
        ],
      },
    ],
  },

  // SSC General Science (127)
  {
    id: 'ssc-science-dhaka-2025',
    level: 'SSC',
    subjectId: 'ssc-science',
    subjectName: 'General Science',
    subjectCode: '127',
    board: 'Dhaka',
    year: 2025,
    examTitle: 'SSC Examination 2025 — Dhaka Board',
    marksAndTime: 'CQ: 70 + MCQ: 30 · Time: 3 Hours',
    updatedAtLabel: '০১ ডিসেম্বর ২০২৫',
    questionSections: [
      {
        heading: 'Creative Questions (General Science)',
        items: [
          '1. Balanced Diet & Nutrition: Calculate BMI of a student (weight 60 kg, height 1.65 m) and explain deficiency diseases of Vitamin A & D.',
          '2. Light & Optics: Draw the ray diagram for a convex lens when an object is placed between F and 2F, and calculate lens power for f = +25 cm.',
          '3. Acid, Base & Salt: Explain neutralization reactions in stomach acidity and soil pH balancing for agriculture.',
        ],
      },
    ],
    solutionSections: [
      {
        heading: 'Board Solution Highlights',
        items: [
          '1. BMI = 60 / (1.65)² = 22.04 kg/m² (Normal healthy weight range: 18.5–24.9).',
          '2. Lens Power P = 1 / f(m) = 1 / 0.25 = +4 D (Diopter). Real, inverted, and magnified image formed beyond 2F.',
          '3. Antacids contain weak bases like Mg(OH)₂ or Al(OH)₃ which neutralize excess HCl in the stomach.',
        ],
      },
    ],
  },
  {
    id: 'ssc-science-jashore-2024',
    level: 'SSC',
    subjectId: 'ssc-science',
    subjectName: 'General Science',
    subjectCode: '127',
    board: 'Jashore',
    year: 2024,
    examTitle: 'SSC Examination 2024 — Jashore Board',
    marksAndTime: 'CQ: 70 + MCQ: 30 · Time: 3 Hours',
    updatedAtLabel: '১৮ জুন ২০২৪',
    questionSections: [
      {
        heading: 'Force, Electricity & Polymer Chemistry',
        items: [
          '1. State Newton’s Three Laws of Motion and compute force required to accelerate a 10 kg mass at 3 m/s².',
          '2. Calculate monthly electricity bill of two 60W fans running 8 hours/day for 30 days at 7 BDT/unit.',
        ],
      },
    ],
    solutionSections: [
      {
        heading: 'Solved Calculations',
        items: [
          '1. F = ma = 10 × 3 = 30 Newtons.',
          '2. Energy = (2 × 60 × 8 × 30) / 1000 = 28.8 kWh (Units). Total Cost = 28.8 × 7 = 201.60 BDT.',
        ],
      },
    ],
  },

  // HSC English 1st Paper (107)
  {
    id: 'hsc-eng-1-dhaka-2025',
    level: 'HSC',
    subjectId: 'hsc-eng-1',
    subjectName: 'English 1st Paper',
    subjectCode: '107',
    board: 'Dhaka',
    year: 2025,
    examTitle: 'HSC Examination 2025 — Dhaka Board',
    marksAndTime: 'Full Marks: 100 · Time: 3 Hours',
    updatedAtLabel: '১০ ডিসেম্বর ২০২৫',
    questionSections: [
      {
        heading: 'Part A: Reading Test (60 Marks)',
        items: [
          '1. Passage: "Nelson Mandela, from Apartheid Fighter to President" — MCQ (0.5×10 = 5) & Short Answer Questions (3×5 = 15).',
          '2. Flow Chart: Showing the qualities and milestones of Bangabandhu’s Historic 7 March Speech (1×5 = 5 Marks).',
          '3. Summary Writing on "Adolescence & Challenges in Bangladesh" (10 Marks).',
          '4. Cloze Test with Clues (0.5×10 = 5) & Without Clues (1×10 = 10) + Rearranging 10 sentences on Dr. Muhammad Yunus / Kazi Nazrul Islam (10 Marks).',
        ],
      },
      {
        heading: 'Part B: Guided Writing (40 Marks)',
        items: [
          '7. Graph/Chart Analysis: "Literacy Rate in Bangladesh (2000–2024)" (15 Marks).',
          '8. Completing Story: "A Greedy Farmer / Failures are the Pillars of Success" (15 Marks).',
          '9. Informal Letter: Advising your younger brother on "Importance of Reading Newspaper" (10 Marks).',
        ],
      },
    ],
    solutionSections: [
      {
        heading: 'Solved Answers & Flow Chart Boxes',
        items: [
          'Flow Chart (Box 1 given: "Delivered on 7 March 1971") → 2. Addressed over a million people → 3. Inspiring call for freedom → 4. Declared non-cooperation → 5. Guided the Liberation War → 6. Recognized by UNESCO.',
          'Cloze Test Key: (a) indispensable; (b) progress; (c) illuminates; (d) ignorance; (e) enriches; (f) awareness; (g) empowered; (h) society; (i) development; (j) sustainable.',
        ],
      },
    ],
  },
  {
    id: 'hsc-eng-1-mymensingh-2026',
    level: 'HSC',
    subjectId: 'hsc-eng-1',
    subjectName: 'English 1st Paper',
    subjectCode: '107',
    board: 'Mymensingh',
    year: 2026,
    examTitle: 'HSC Examination 2026 — Mymensingh Board',
    marksAndTime: 'Full Marks: 100 · Time: 3 Hours',
    updatedAtLabel: '১৪ ডিসেম্বর ২০২৬',
    questionSections: [
      {
        heading: 'Part A & B Overview',
        items: [
          'Seen Passage: "Dream — Dreams in Literature & Psychology" (Langston Hughes & D.H. Lawrence).',
          'Flow Chart on "Ecotourism Benefits & Risks in St. Martin’s Island".',
          'Appreciation of Poem / Theme Writing: "Hold fast to dreams..." (8 Lines).',
        ],
      },
    ],
    // Solution omitted to demonstrate "Solution Coming Soon"
  },

  // HSC English 2nd Paper (108)
  {
    id: 'hsc-eng-2-jashore-2025',
    level: 'HSC',
    subjectId: 'hsc-eng-2',
    subjectName: 'English 2nd Paper',
    subjectCode: '108',
    board: 'Jashore',
    year: 2025,
    examTitle: 'HSC Examination 2025 — Jashore Board',
    marksAndTime: 'Full Marks: 100 · Time: 3 Hours',
    updatedAtLabel: '০২ ডিসেম্বর ২০২৫',
    questionSections: [
      {
        heading: 'Part A: Grammar (60 Marks)',
        items: [
          '1. Prepositions (0.5×10 = 5): "A good student is never indifferent (a) ___ his studies..."',
          '2. Special Uses of Words/Phrases (0.5×10 = 5): what’s...like, would rather, had better, as soon as, let alone.',
          '3. Completing Sentences (1×10 = 10): Zero/1st/2nd/3rd Conditionals, lest, it is high time.',
          '6. Modifiers (0.5×10 = 5): Pre-modify with adjective, post-modify with infinitive, appositive & participle.',
          '7. Connectors (0.5×14 = 7) & 8. Synonym / Antonym (0.5×14 = 7).',
        ],
      },
      {
        heading: 'Part B: Composition (40 Marks)',
        items: [
          '10. Formal Application to the Principal for "Establishing an English Language Club" (10 Marks).',
          '11. Paragraph (Listing / Comparison): "Causes and Effects of Price Hike" (15 Marks).',
          '12. Essay / Paragraph (Cause & Effect): "Climate Change & Bangladesh" (15 Marks).',
        ],
      },
    ],
    solutionSections: [
      {
        heading: 'Board Grammar Answer Key',
        items: [
          'Prepositions: (a) to; (b) in; (c) of; (d) from; (e) on; (f) with; (g) for; (h) by; (i) after; (j) about.',
          'Modifiers: (a) essential / vital; (b) to lead a healthy life; (c) our; (d) polluted; (e) living in cities; (f) seriously.',
          'Pronoun Referencing Tips: Always replace ambiguous pronouns ("it", "they", "this") with exact singular/plural noun antecedents.',
        ],
      },
    ],
  },
  {
    id: 'hsc-eng-2-sylhet-2024',
    level: 'HSC',
    subjectId: 'hsc-eng-2',
    subjectName: 'English 2nd Paper',
    subjectCode: '108',
    board: 'Sylhet',
    year: 2024,
    examTitle: 'HSC Examination 2024 — Sylhet Board',
    marksAndTime: 'Full Marks: 100 · Time: 3 Hours',
    updatedAtLabel: '১৫ জুলাই ২০২৪',
    questionSections: [
      {
        heading: 'Grammar Core Items',
        items: [
          'Narration Conversion (7 Marks), Right Form of Verbs (7 Marks), Sentence Connectors (7 Marks), Punctuation Correction.',
        ],
      },
    ],
    solutionSections: [
      {
        heading: 'Verified Board Solutions',
        items: [
          'Right Form of Verbs: (a) is considered; (b) helps; (c) broadened; (d) can acquire; (e) enriches; (f) should develop; (g) reading.',
        ],
      },
    ],
  },

  // HSC ICT (275)
  {
    id: 'hsc-ict-dhaka-2025',
    level: 'HSC',
    subjectId: 'hsc-ict',
    subjectName: 'ICT',
    subjectCode: '275',
    board: 'Dhaka',
    year: 2025,
    examTitle: 'HSC Examination 2025 — Dhaka Board',
    marksAndTime: 'CQ: 50 + MCQ: 25 + Practical: 25',
    updatedAtLabel: '০৯ ডিসেম্বর ২০২৫',
    questionSections: [
      {
        heading: 'Creative Questions (Chapters 1 to 6)',
        items: [
          'Ch-3 (Number System & Digital Devices) Q3: Convert (75.625)₁₀ and (3AF)₁₆ into Binary; design the truth table & simplified logic circuit for F = ĀB + AB̄ + AB using NAND gates only.',
          'Ch-4 (HTML Web Design) Q4: Write HTML code to render a 3×3 Student Result Table with rowspan/colspan, cell border="1", and a hyperlink to "notice.html".',
          'Ch-5 (C Programming) Q5: Draw a flowchart and write a C program using a `for` loop to compute the sum of series 1 + 2 + 3 + ... + N.',
          'Ch-6 (Database & SQL) Q6: Create a Student table SQL schema (Roll PK, Name, Batch, GPA) and write a query to display students with GPA >= 4.50 sorted descending.',
        ],
      },
    ],
    solutionSections: [
      {
        heading: 'Complete Board Solutions (ICT 275)',
        items: [
          'Q3 Number System: (75.625)₁₀ = (1001011.101)₂; (3AF)₁₆ = (0011 1010 1111)₂. Boolean simplification: F = ĀB + A(B̄ + B) = ĀB + A = A + B (OR Gate) ⇒ NAND implementation: (Ā · B̄)̄.',
          'Q4 HTML Snippet: <table border="1"><tr><th>Roll</th><th colspan="2">Marks</th></tr>...</table>.',
          'Q5 C Program: int i, n, sum=0; scanf("%d",&n); for(i=1;i<=n;i++){ sum+=i; } printf("Sum=%d", sum);',
          'Q6 SQL Query: SELECT Roll, Name, GPA FROM Student WHERE GPA >= 4.50 ORDER BY GPA DESC;',
        ],
      },
    ],
  },
  {
    id: 'hsc-ict-jashore-2026',
    level: 'HSC',
    subjectId: 'hsc-ict',
    subjectName: 'ICT',
    subjectCode: '275',
    board: 'Jashore',
    year: 2026,
    examTitle: 'HSC Examination 2026 — Jashore Board',
    marksAndTime: 'CQ: 50 + MCQ: 25 + Practical: 25',
    updatedAtLabel: '১৫ ডিসেম্বর ২০২৬',
    questionSections: [
      {
        heading: 'Creative Questions (Digital Logic, HTML & C)',
        items: [
          'Ch-1 & 2 (Networking & Cloud): Compare Optical Fiber vs Twisted Pair Cable & Star vs Mesh Topology.',
          'Ch-3 (2’s Complement): Subtract (29)₁₀ from (18)₁₀ using 8-bit 2’s complement addition.',
          'Ch-5 (C Decision Making): Write a C program to find the largest among three numbers using if-else.',
        ],
      },
    ],
    solutionSections: [
      {
        heading: 'Step-by-Step ICT Solutions',
        items: [
          '2’s Complement: +18 = 00010010; +29 = 00011101 ⇒ -29 (2’s comp) = 11100011. Sum = 11110101 (Sign bit 1 = Negative ⇒ -(00001011)₂ = -11).',
          'C Program Tip: Ensure `#include <stdio.h>` and check `if (a>=b && a>=c) ... else if (b>=a && b>=c) ... else ...`.',
        ],
      },
    ],
  },
  {
    id: 'hsc-ict-barishal-2023',
    level: 'HSC',
    subjectId: 'hsc-ict',
    subjectName: 'ICT',
    subjectCode: '275',
    board: 'Barishal',
    year: 2023,
    examTitle: 'HSC Examination 2023 — Barishal Board',
    marksAndTime: 'CQ: 50 + MCQ: 25',
    updatedAtLabel: '২০ আগস্ট ২০২৩',
    questionSections: [
      {
        heading: 'Logic Gates & SQL Highlights',
        items: [
          'Design a Half Adder using basic gates & compare Primary Key vs Foreign Key with examples.',
        ],
      },
    ],
    solutionSections: [
      {
        heading: 'Half Adder & Database Solution',
        items: [
          'Half Adder Equations: Sum (S) = A ⊕ B (XOR Gate), Carry (C) = A · B (AND Gate).',
          'Primary Key uniquely identifies each row without NULL; Foreign Key links to a Primary Key in another table for referential integrity.',
        ],
      },
    ],
  },
  {
    id: 'hsc-ict-dinajpur-2022',
    level: 'HSC',
    subjectId: 'hsc-ict',
    subjectName: 'ICT',
    subjectCode: '275',
    board: 'Dinajpur',
    year: 2022,
    examTitle: 'HSC Examination 2022 — Dinajpur Board',
    marksAndTime: 'CQ: 50 + MCQ: 25',
    updatedAtLabel: '১৫ নভেম্বর ২০২২',
    questionSections: [
      {
        heading: 'Communication Systems & C Loops',
        items: [
          'Explain Bluetooth vs WiMAX coverage; write a C program using `while` loop to print even numbers from 2 to 50.',
        ],
      },
    ],
    solutionSections: [
      {
        heading: 'Answer Key',
        items: [
          'Bluetooth covers PAN (~10m); WiMAX covers MAN (~50 km).',
          'While loop: int i=2; while(i<=50){ printf("%d ", i); i+=2; }',
        ],
      },
    ],
  },
];
