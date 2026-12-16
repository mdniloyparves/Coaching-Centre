import type {
  ModelTestLevel,
  ModelTestSubject,
  OnlineModelTestExam,
} from '../types/coaching';

export const MODEL_TEST_LEVELS: ModelTestLevel[] = ['SSC', 'HSC'];

export const MODEL_TEST_SUBJECTS: ModelTestSubject[] = [
  'English',
  'Math',
  'General Science',
  'ICT',
];

export const DEFAULT_ONLINE_MODEL_TESTS: OnlineModelTestExam[] = [
  {
    id: 'mt-ssc-english-1',
    title: 'SSC English 2nd Paper: Grammar & Tense Model Test 01',
    level: 'SSC',
    subject: 'English',
    durationMinutes: 5,
    createdAtLabel: '১২ ডিসেম্বর ২০২৬',
    questions: [
      {
        id: 'ssc-eng-q1',
        question: 'No sooner had he reached the station ___ the train left.',
        options: ['when', 'than', 'then', 'before'],
        correctIndex: 1,
        explanation:
          'Correlative conjunction "No sooner ... than" ব্যবহৃত হয়; "Hardly / Scarcely ... when" বসে।',
      },
      {
        id: 'ssc-eng-q2',
        question: 'Neither Rina nor her friends ___ present at the seminar yesterday.',
        options: ['was', 'is', 'were', 'has been'],
        correctIndex: 2,
        explanation:
          '"Neither ... nor" দ্বারা দুটি subject যুক্ত হলে verb নিকটবর্তী subject ("her friends" - plural) অনুযায়ী plural ("were") হয়।',
      },
      {
        id: 'ssc-eng-q3',
        question: 'He is senior ___ me by three years.',
        options: ['than', 'from', 'to', 'with'],
        correctIndex: 2,
        explanation:
          'Latin comparative adjectives (senior, junior, superior, inferior, prior)-এর পর তুলনায় "than" না বসে "to" বসে।',
      },
      {
        id: 'ssc-eng-q4',
        question: 'Let us help the poor, ___?',
        options: ['will we', 'shall we', 'do we', "don't we"],
        correctIndex: 1,
        explanation:
          'Imperative sentence "Let us / Let\'s" দিয়ে শুরু হলে Tag Question সর্বদা "shall we?" হয়।',
      },
      {
        id: 'ssc-eng-q5',
        question: 'If she studied harder, she ___ GPA 5.00 easily.',
        options: ['will get', 'would get', 'would have got', 'gets'],
        correctIndex: 1,
        explanation:
          '2nd Conditional: If + Past Indefinite হলে Main Clause-এ Subject + would/could + V1 বসে।',
      },
    ],
  },
  {
    id: 'mt-ssc-math-1',
    title: 'SSC General Math: Trigonometry & Algebra Model Test 01',
    level: 'SSC',
    subject: 'Math',
    durationMinutes: 6,
    createdAtLabel: '১২ ডিসেম্বর ২০২৬',
    questions: [
      {
        id: 'ssc-math-q1',
        question: 'যদি x + 1/x = 4 হয়, তবে x² + 1/x² এর মান কত?',
        options: ['12', '14', '16', '18'],
        correctIndex: 1,
        explanation:
          'x² + 1/x² = (x + 1/x)² - 2 = 4² - 2 = 16 - 2 = 14।',
      },
      {
        id: 'ssc-math-q2',
        question: 'tan θ = 3/4 হলে, sin θ এর মান কত? (যেখানে θ সূক্ষ্মকোণ)',
        options: ['3/5', '4/5', '5/3', '4/3'],
        correctIndex: 0,
        explanation:
          'লম্ব = 3, ভূমি = 4 হলে অতিভুজ = √(3² + 4²) = 5। সুতরাং sin θ = লম্ব/অতিভুজ = 3/5।',
      },
      {
        id: 'ssc-math-q3',
        question: 'log₂(32) এর মান কত?',
        options: ['3', '4', '5', '6'],
        correctIndex: 2,
        explanation:
          '32 = 2⁵। তাই log₂(2⁵) = 5 × log₂(2) = 5 × 1 = 5।',
      },
      {
        id: 'ssc-math-q4',
        question: 'কোনো বৃত্তের ব্যাসার্ধ r হলে, পরিধি ও ব্যাসের অনুপাত কত?',
        options: ['2π : 1', 'π : 1', 'π : 2', '1 : π'],
        correctIndex: 1,
        explanation:
          'বৃত্তের পরিধি = 2πr এবং ব্যাস = 2r। অনুপাত = (2πr)/(2r) = π : 1।',
      },
      {
        id: 'ssc-math-q5',
        question: '১ থেকে ১০ পর্যন্ত মৌলিক সংখ্যাগুলোর গড় কত?',
        options: ['4.0', '4.25', '4.5', '5.0'],
        correctIndex: 1,
        explanation:
          '১ থেকে ১০ পর্যন্ত মৌলিক সংখ্যা ৪টি: ২, ৩, ৫, ৭। যোগফল = ১৭; গড় = ১৭ / ৪ = ৪.২৫।',
      },
    ],
  },
  {
    id: 'mt-ssc-science-1',
    title: 'SSC General Science: Force, Light & Nutrition Model Test',
    level: 'SSC',
    subject: 'General Science',
    durationMinutes: 5,
    createdAtLabel: '১৩ ডিসেম্বর ২০২৬',
    questions: [
      {
        id: 'ssc-sci-q1',
        question: 'SI পদ্ধতিতে বলের (Force) একক কী?',
        options: ['Joule (জুল)', 'Watt (ওয়াট)', 'Newton (নিউটন)', 'Pascal (প্যাসকেল)'],
        correctIndex: 2,
        explanation:
          'বলের SI একক নিউটন (N), যা 1 kg·m/s² এর সমান। জুল কাজের এবং প্যাসকেল চাপের একক।',
      },
      {
        id: 'ssc-sci-q2',
        question: 'কোন ভিটামিনের অভাবে রাতকানা (Night Blindness) রোগ হয়?',
        options: ['Vitamin A', 'Vitamin B₁', 'Vitamin C', 'Vitamin D'],
        correctIndex: 0,
        explanation:
          'ভিটামিন এ (Retinol)-এর অভাবে চোখের রড কোষ ঠিকমতো কাজ করে না, ফলে রাতকানা রোগ হয়।',
      },
      {
        id: 'ssc-sci-q3',
        question: 'শূন্য মাধ্যমে আলোর বেগ সেকেন্ডে প্রায় কত?',
        options: ['3 × 10⁶ m/s', '3 × 10⁸ m/s', '3 × 10⁵ m/s', '3 × 10¹⁰ m/s'],
        correctIndex: 1,
        explanation:
          'শূন্য মাধ্যমে আলোর বেগ c ≈ 3 × 10⁸ মিটার/সেকেন্ড (অর্থাৎ প্রতি সেকেন্ডে প্রায় ৩ লক্ষ কিলোমিটার)।',
      },
      {
        id: 'ssc-sci-q4',
        question: 'মানবদেহের স্বাভাবিক রক্তচাপ (Blood Pressure) কত?',
        options: ['100/60 mmHg', '120/80 mmHg', '140/90 mmHg', '150/100 mmHg'],
        correctIndex: 1,
        explanation:
          'স্বাভাবিক সিস্টোলিক রক্তচাপ ১২০ mmHg এবং ডায়াস্টোলিক রক্তচাপ ৮০ mmHg।',
      },
      {
        id: 'ssc-sci-q5',
        question: 'পানির রাসায়নিক সংকেত ও pH মান যথাক্রমে কত (বিশুদ্ধ পানির ক্ষেত্রে)?',
        options: ['H₂O এবং 5', 'H₂O₂ এবং 7', 'H₂O এবং 7', 'HO₂ এবং 9'],
        correctIndex: 2,
        explanation:
          'বিশুদ্ধ পানি নিরপেক্ষ পদার্থ, এর রাসায়নিক সংকেত H₂O এবং ২৫°C তাপমাত্রায় pH মান ৭।',
      },
    ],
  },
  {
    id: 'mt-ssc-ict-1',
    title: 'SSC ICT: Digital Systems, Internet & Spreadsheet Model Test',
    level: 'SSC',
    subject: 'ICT',
    durationMinutes: 5,
    createdAtLabel: '১৩ ডিসেম্বর ২০২৬',
    questions: [
      {
        id: 'ssc-ict-q1',
        question: 'Microsoft Excel-এ কোনো সূত্র (Formula) কোন চিহ্ন দিয়ে শুরু হয়?',
        options: ['+', '=', '#', '@'],
        correctIndex: 1,
        explanation:
          'Spreadsheet সফটওয়্যারে প্রতিটি ফর্মুলা বা ফাংশন অবশ্যই সমান (=) চিহ্ন দিয়ে শুরু করতে হয়।',
      },
      {
        id: 'ssc-ict-q2',
        question: 'কম্পিউটারের অস্থায়ী মেমোরি (Volatile Memory) কোনটি?',
        options: ['ROM', 'Hard Disk', 'RAM', 'Pen Drive'],
        correctIndex: 2,
        explanation:
          'RAM (Random Access Memory)-এ বিদ্যুৎ চলে গেলে সংরক্ষিত ডেটা মুছে যায়, তাই এটি অস্থায়ী মেমোরি।',
      },
      {
        id: 'ssc-ict-q3',
        question: 'ই-মেইল অ্যাড্রেসে Username ও Domain Name-কে পৃথক করে কোন চিহ্ন?',
        options: ['&', '$', '@', '/'],
        correctIndex: 2,
        explanation:
          'একটি আদর্শ ই-মেইল ঠিকানার গঠন হলো username@domain.com — এখানে @ চিহ্ন দুটি অংশ আলাদা করে।',
      },
      {
        id: 'ssc-ict-q4',
        question: 'কোনটি একটি ওয়েব ব্রাউজার (Web Browser) নয়?',
        options: ['Google Chrome', 'Mozilla Firefox', 'Microsoft Word', 'Safari'],
        correctIndex: 2,
        explanation:
          'Microsoft Word একটি Word Processing সফটওয়্যার; বাকি তিনটি ওয়েব ব্রাউজার।',
      },
      {
        id: 'ssc-ict-q5',
        question: '১ বাইট (Byte) সমান কত বিট (Bit)?',
        options: ['4 bits', '8 bits', '16 bits', '32 bits'],
        correctIndex: 1,
        explanation:
          '৮টি বিট মিলে ১ বাইট গঠিত হয় (1 Byte = 8 Bits)।',
      },
    ],
  },
  {
    id: 'mt-hsc-english-1',
    title: 'HSC English: Modifiers, Prepositions & Connectors Model Test',
    level: 'HSC',
    subject: 'English',
    durationMinutes: 6,
    createdAtLabel: '১৪ ডিসেম্বর ২০২৬',
    questions: [
      {
        id: 'hsc-eng-q1',
        question: 'Hardly had we stepped out ___ it began to rain heavily.',
        options: ['than', 'when', 'after', 'that'],
        correctIndex: 1,
        explanation:
          '"Hardly / Scarcely + had + S + V3 ... when + S + V2" গঠন অনুসরণ করে।',
      },
      {
        id: 'hsc-eng-q2',
        question: 'The committee consists ___ twelve experienced members.',
        options: ['in', 'with', 'of', 'by'],
        correctIndex: 2,
        explanation:
          '"Consist of" অর্থ গঠিত হওয়া (composed of), আর "consist in" অর্থ নিহিত থাকা।',
      },
      {
        id: 'hsc-eng-q3',
        question: 'It is high time we ___ our bad habits.',
        options: ['change', 'changed', 'will change', 'have changed'],
        correctIndex: 1,
        explanation:
          '"It is high time + Subject + V2 (Past Indefinite)" বসে — এখানে সঠিক উত্তর "changed"।',
      },
      {
        id: 'hsc-eng-q4',
        question: 'Wait here until I ___ back.',
        options: ['come', 'came', 'will come', 'had come'],
        correctIndex: 0,
        explanation:
          '"Until / Unless" যুক্ত clause-এ কখনো ভবিষ্যৎকালের will/shall বসে না; Present Indefinite ("come") বসে।',
      },
      {
        id: 'hsc-eng-q5',
        question: 'He is addicted ___ playing online games late at night.',
        options: ['with', 'for', 'to', 'in'],
        correctIndex: 2,
        explanation:
          'Appropriate Preposition: "addicted to + noun/gerund (V1+ing)" ব্যবহৃত হয়।',
      },
    ],
  },
  {
    id: 'mt-hsc-math-1',
    title: 'HSC Higher Math: Matrices, Differentiation & Vectors Model Test',
    level: 'HSC',
    subject: 'Math',
    durationMinutes: 6,
    createdAtLabel: '১৪ ডিসেম্বর ২০২৬',
    questions: [
      {
        id: 'hsc-math-q1',
        question: 'd/dx (ln(2x)) এর মান কত?',
        options: ['2/x', '1/x', '1/(2x)', '2 ln(x)'],
        correctIndex: 1,
        explanation:
          'Chain Rule অনুযায়ী d/dx [ln(2x)] = (1 / 2x) × d/dx(2x) = (1 / 2x) × 2 = 1/x।',
      },
      {
        id: 'hsc-math-q2',
        question: 'দুটি ভেক্টর A ও B পরস্পর লম্ব হলে তাদের ডট গুণন (A · B) কত হবে?',
        options: ['1', '-1', '0', 'AB'],
        correctIndex: 2,
        explanation:
          'A · B = |A||B| cos(90°) = 0। তাই দুটি ভেক্টর লম্ব হলে ডট গুণফল শূন্য হয়।',
      },
      {
        id: 'hsc-math-q3',
        question: 'যদি A একটি 2×3 ম্যাট্রিক্স এবং B একটি 3×4 ম্যাট্রিক্স হয়, তবে AB এর ক্রম (Order) কত?',
        options: ['3×3', '2×4', '4×2', 'গুণনযোগ্য নয়'],
        correctIndex: 1,
        explanation:
          '(m×n) এবং (n×p) ক্রমের দুটি ম্যাট্রিক্সের গুণফল AB-এর ক্রম হয় m×p = 2×4।',
      },
      {
        id: 'hsc-math-q4',
        question: 'y = 3x + 5 সরলরেখার ঢাল (Slope) কত?',
        options: ['5', '3', '-3', '3/5'],
        correctIndex: 1,
        explanation:
          'y = mx + c সমীকরণে m হলো ঢাল। এখানে m = 3।',
      },
      {
        id: 'hsc-math-q5',
        question: '∫ e^(2x) dx এর মান নিচের কোনটি?',
        options: ['2e^(2x) + C', '(1/2)e^(2x) + C', 'e^(2x) + C', 'e^x + C'],
        correctIndex: 1,
        explanation:
          '∫ e^(ax) dx = (1/a)e^(ax) + C সূত্রানুসারে ∫ e^(2x) dx = (1/2)e^(2x) + C।',
      },
    ],
  },
  {
    id: 'mt-hsc-science-1',
    title: 'HSC Science Core: Physics, Chemistry & Biology Model Test',
    level: 'HSC',
    subject: 'General Science',
    durationMinutes: 5,
    createdAtLabel: '১৪ ডিসেম্বর ২০২৬',
    questions: [
      {
        id: 'hsc-sci-q1',
        question: 'একটি বস্তুর ভরবেগ (Momentum) দ্বিগুণ করলে এর গতিশক্তি (Kinetic Energy) কতগুণ হবে?',
        options: ['২ গুণ', '৩ গুণ', '৪ গুণ', 'অর্ধেক'],
        correctIndex: 2,
        explanation:
          'গতিশক্তি E = p² / (2m)। ভরবেগ p দ্বিগুণ (2p) হলে গতিশক্তি (2p)²/(2m) = ৪ গুণ হয়।',
      },
      {
        id: 'hsc-sci-q2',
        question: 'নিচের কোন মৌলটির তড়িৎ ঋণাত্মকতা (Electronegativity) সর্বাধিক?',
        options: ['Oxygen (O)', 'Chlorine (Cl)', 'Fluorine (F)', 'Nitrogen (N)'],
        correctIndex: 2,
        explanation:
          'পর্যায় সারণিতে ফ্লোরিন (F)-এর তড়িৎ ঋণাত্মকতা সর্বাধিক (প্রায় ৩.৯৮ Pauling স্কেলে)।',
      },
      {
        id: 'hsc-sci-q3',
        question: 'কোষের কোন অঙ্গাণুকে "পাওয়ার হাউস" (Powerhouse of Cell) বলা হয়?',
        options: ['Ribosome', 'Golgi Body', 'Mitochondria', 'Lysosome'],
        correctIndex: 2,
        explanation:
          'মাইটোকন্ড্রিয়ায় সবাত শ্বসনের মাধ্যমে ATP আকারে কোষের প্রয়োজনীয় শক্তি উৎপন্ন হয়।',
      },
      {
        id: 'hsc-sci-q4',
        question: 'রোধের (Resistance) SI একক কী?',
        options: ['Ampere', 'Volt', 'Ohm (Ω)', 'Coulomb'],
        correctIndex: 2,
        explanation:
          'তড়িৎ রোধের SI একক ওহম (Ω), যা ভোল্ট/অ্যাম্পিয়ার এর সমান।',
      },
      {
        id: 'hsc-sci-q5',
        question: 'আদর্শ গ্যাস সমীকরণ কোনটি?',
        options: ['PV = nRT', 'P = V/nT', 'PV = RT/n', 'V = nP/RT'],
        correctIndex: 0,
        explanation:
          'বয়েল, চার্লস ও অ্যাভোগাড্রোর সূত্র সমন্বয় করে আদর্শ গ্যাস সমীকরণ PV = nRT পাওয়া যায়।',
      },
    ],
  },
  {
    id: 'mt-hsc-ict-1',
    title: 'HSC ICT: Number Systems, Logic Gates & HTML Model Test 01',
    level: 'HSC',
    subject: 'ICT',
    durationMinutes: 6,
    createdAtLabel: '১৫ ডিসেম্বর ২০২৬',
    questions: [
      {
        id: 'hsc-ict-q1',
        question: 'বাইনারি সংখ্যা (10110)₂ এর দশমিক (Decimal) মান কত?',
        options: ['20', '22', '24', '26'],
        correctIndex: 1,
        explanation:
          '(10110)₂ = 1×2⁴ + 0×2³ + 1×2² + 1×2¹ + 0×2⁰ = 16 + 0 + 4 + 2 + 0 = 22।',
      },
      {
        id: 'hsc-ict-q2',
        question: 'নিচের কোন গেটটি একটি সর্বজনীন গেট (Universal Gate)?',
        options: ['AND', 'OR', 'NAND', 'XOR'],
        correctIndex: 2,
        explanation:
          'NAND এবং NOR গেট দুটিকে Universal Gate বলা হয়, কারণ এদের দিয়ে সকল মৌলিক গেট বাস্তবায়ন করা যায়।',
      },
      {
        id: 'hsc-ict-q3',
        question: 'HTML-এ হাইপারলিংক (Hyperlink) তৈরি করার জন্য কোন ট্যাগ ও অ্যাট্রিবিউট ব্যবহৃত হয়?',
        options: [
          '<link src="...">',
          '<a href="...">',
          '<img href="...">',
          '<url link="...">',
        ],
        correctIndex: 1,
        explanation:
          'HTML-এ লিংক তৈরি করতে anchor ট্যাগ <a> এবং গন্তব্য উল্লেখ করতে href অ্যাট্রিবিউট ব্যবহৃত হয়।',
      },
      {
        id: 'hsc-ict-q4',
        question: 'হেক্সাডেসিমেল সংখ্যা পদ্ধতিতে (F)₁₆ এর পরের সংখ্যাটি কত?',
        options: ['10', '16', 'G', 'A0'],
        correctIndex: 0,
        explanation:
          'হেক্সাডেসিমেল ভিত্তি ১৬ (0–9, A–F)। F মানে ১৫, তাই ১৫ + ১ = ১৬ যা হেক্সাডেসিমেলে (10)₁₆ হিসেবে লেখা হয়।',
      },
      {
        id: 'hsc-ict-q5',
        question: 'ডেটাবেজের প্রতিটি রেকর্ডের স্বতন্ত্র শনাক্তকারী ফিল্ডকে কী বলা হয়?',
        options: ['Foreign Key', 'Primary Key', 'Composite Key', 'Candidate Index'],
        correctIndex: 1,
        explanation:
          'Primary Key প্রতিটি রেকর্ডকে ইউনিকভাবে (Uniquely) শনাক্ত করে এবং এতে NULL মান থাকতে পারে না।',
      },
      {
        id: 'hsc-ict-q6',
        question: 'কোন লজিক গেটের আউটপুট 1 হয় কেবল তখনই যখন এর সকল ইনপুট 1 হয়?',
        options: ['OR Gate', 'NAND Gate', 'AND Gate', 'NOR Gate'],
        correctIndex: 2,
        explanation:
          'AND গেট যৌক্তিক গুণের (Y = A·B) কাজ করে; সব ইনপুট 1 হলে তবেই আউটপুট 1 হয়।',
      },
    ],
  },
];
