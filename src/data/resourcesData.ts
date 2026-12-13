export type ResourceCategory =
  | 'hsc-english'
  | 'hsc-ict'
  | 'school-english'
  | 'school-math';

export interface LectureNoteSection {
  heading: string;
  points: string[];
}

export interface LectureResource {
  id: string;
  title: string;
  subtitle: string;
  category: ResourceCategory;
  categoryLabel: string;
  classLevel: string;
  chapterTag: string;
  pagesLabel: string;
  updatedLabel: string;
  fileName: string;
  summary: string;
  sections: LectureNoteSection[];
  examTip: string;
}

export const RESOURCE_CATEGORY_TABS: {
  key: 'all' | ResourceCategory;
  label: string;
}[] = [
  { key: 'all', label: 'সকল শিট' },
  { key: 'hsc-english', label: 'HSC English' },
  { key: 'hsc-ict', label: 'HSC ICT' },
  { key: 'school-english', label: 'School English' },
  { key: 'school-math', label: 'School Math' },
];

export const LECTURE_RESOURCES: LectureResource[] = [
  {
    id: 'hsc-eng-verbs',
    title: 'Right Form of Verbs & Tense Mastery',
    subtitle: 'HSC English 2nd Paper — বোর্ড পরীক্ষার শীর্ষ ২০টি নিয়ম ও উদাহরণ',
    category: 'hsc-english',
    categoryLabel: 'HSC English',
    classLevel: 'HSC 1st & 2nd Year',
    chapterTag: 'Grammar Sheet 01',
    pagesLabel: '১২ পৃষ্ঠা',
    updatedLabel: 'জানুয়ারী ২০২৭',
    fileName: 'HSC_English_Right_Form_of_Verbs_Sheet.pdf',
    summary:
      'HSC ইংরেজি ২য় পত্রে পূর্ণ নম্বর নিশ্চিত করতে Modal Auxiliaries, Conditional Sentences, Subject-Verb Agreement ও Passive Voice-এর নির্ভরযোগ্য হ্যান্ডনোট।',
    sections: [
      {
        heading: 'গুরুত্বপূর্ণ নিয়মাবলি (Core Rules)',
        points: [
          'It is high time / It is time + Subject থাকলে পরবর্তী Verb সর্বদা Past Indefinite (V2) হয়।',
          'With a view to, look forward to, addicted to, get used to-এর পর Verb + ing বসে।',
          'No sooner had ... than, Scarcely had ... when, Hardly had ... before ব্যবহারে প্রথম অংশ V3 এবং দ্বিতীয় অংশ V2 হয়।',
          'As if / As though-এর প্রথম অংশ Present হলে পরের অংশ Past Indefinite (be verb হলে were) হয়।',
        ],
      },
      {
        heading: 'বোর্ড কমন উদাহরণ (Board Practice)',
        points: [
          'It is high time we (change) our bad habits. -> changed',
          'He talks as if he (know) everything. -> knew',
          'I look forward to (hear) from you soon. -> hearing',
        ],
      },
    ],
    examTip:
      'প্যাসেজে উত্তর লেখার আগে পুরো অনুচ্ছেদটির কাল (Present না Past) নির্ণয় করে নিন; এতে ৬০% ভুল কমে যায়।',
  },
  {
    id: 'hsc-eng-narration',
    title: 'Narration & Sentence Connectors Guide',
    subtitle: 'HSC English 2nd Paper — Passage Narration ও লিংকার ব্যবহারের শর্টকাট',
    category: 'hsc-english',
    categoryLabel: 'HSC English',
    classLevel: 'HSC 1st & 2nd Year',
    chapterTag: 'Grammar Sheet 02',
    pagesLabel: '১০ পৃষ্ঠা',
    updatedLabel: 'জানুয়ারী ২০২৭',
    fileName: 'HSC_English_Narration_Connectors_Sheet.pdf',
    summary:
      'Passage Narration-এ বক্তা ও শ্রোতা চিহ্নিতকরণ, Sir/Yes/No রূপান্তর এবং Sentence Connectors-এ কারণ, ফলাফল ও বৈপরীত্য প্রকাশের সহজ তালিকা।',
    sections: [
      {
        heading: 'Passage Narration রূপান্তর সূত্র',
        points: [
          'Yes থাকলে replied in the affirmative এবং No থাকলে replied in the negative + that ব্যবহার করুন।',
          'বাক্যে Sir / Madam থাকলে respectfully বা addressing as Sir/Madam লিখুন।',
          'একই বক্তার পরপর দুটি Assertive বাক্য হলে added that / also said that দিয়ে যুক্ত করুন।',
        ],
      },
      {
        heading: 'গুরুত্বপূর্ণ Sentence Connectors',
        points: [
          'কারণ বোঝাতে: Because, Since, As, Due to, Owing to।',
          'বৈপরীত্য বোঝাতে: However, Nevertheless, On the contrary, Though, Although।',
          'ফলাফল বোঝাতে: Therefore, Consequently, As a result, Thus।',
        ],
      },
    ],
    examTip:
      'Passage Narration-এ pronoun পরিবর্তন করার সময় প্রতিটি pronoun-এর পাশে ব্র্যাকেটে বক্তা বা শ্রোতার নামের আদ্যক্ষর লিখলে স্পষ্টতা থাকে।',
  },
  {
    id: 'hsc-ict-ch3',
    title: 'সংখ্যা পদ্ধতি ও ডিজিটাল ডিভাইস (অধ্যায় ৩)',
    subtitle: 'HSC ICT — রূপান্তর, ২-এর পরিপূরক, বুলিয়ান অ্যালজেবরা ও লজিক গেইট',
    category: 'hsc-ict',
    categoryLabel: 'HSC ICT',
    classLevel: 'HSC 1st & 2nd Year',
    chapterTag: 'ICT Chapter 03',
    pagesLabel: '১৬ পৃষ্ঠা',
    updatedLabel: 'জানুয়ারী ২০২৭',
    fileName: 'HSC_ICT_Chapter3_Number_System_Logic_Gates.pdf',
    summary:
      'Binary, Octal, Decimal, Hexadecimal পারস্পরিক রূপান্তর, 2’s Complement পদ্ধতিতে বিয়োগ, De Morgan-এর উপপাদ্য ও সার্বজনীন গেইট বাস্তবায়নের পূর্ণাঙ্গ লেকচার শিট।',
    sections: [
      {
        heading: 'সংখ্যা পদ্ধতি ও ২-এর পরিপূরক (Number System)',
        points: [
          'ভিত্তি (Base): Binary = ২, Octal = ৮, Decimal = ১০, Hexadecimal = ১৬।',
          '৩ বিট বাইনারি = ১ অক্টাল অঙ্ক (4-2-1 কোড); ৪ বিট বাইনারি = ১ হেক্সাডেসিমেল অঙ্ক (8-4-2-1 কোড)।',
          '২-এর পরিপূরক = ১-এর পরিপূরক + ১। ঋণাত্মক সংখ্যা উপস্থাপন ও যোগের মাধ্যমে বিয়োগের জন্য ব্যবহৃত হয়।',
        ],
      },
      {
        heading: 'ডিজিটাল ডিভাইস ও সার্বজনীন গেইট',
        points: [
          'সার্বজনীন গেইট (Universal Gates): NAND এবং NOR গেইট দিয়ে মৌলিক ও যেকোনো যৌগিক গেইট তৈরি করা যায়।',
          'ডি-মরগ্যানের উপপাদ্য: (A + B)\' = A\' · B\' এবং (A · B)\' = A\' + B\'।',
          'Half Adder-এ ২টি ইনপুট (A, B) থেকে Sum (A ⊕ B) ও Carry (A · B) পাওয়া যায়।',
        ],
      },
    ],
    examTip:
      'সৃজনশীল (CQ) প্রশ্নে ২-এর পরিপূরকের যোগ করার পর সাইন বিট (৮ম বিট) ১ হলে ফলাফল ঋণাত্মক হবে এবং পুনরায় ২-এর পরিপূরক করে প্রকৃত মান বের করতে হবে।',
  },
  {
    id: 'hsc-ict-ch4',
    title: 'ওয়েব ডিজাইন পরিচিতি ও HTML (অধ্যায় ৪)',
    subtitle: 'HSC ICT — HTML ট্যাগ, টেবিল, হাইপারলিংক ও ইমেজ সংযোজন গাইড',
    category: 'hsc-ict',
    categoryLabel: 'HSC ICT',
    classLevel: 'HSC 1st & 2nd Year',
    chapterTag: 'ICT Chapter 04',
    pagesLabel: '১৪ পৃষ্ঠা',
    updatedLabel: 'জানুয়ারী ২০২৭',
    fileName: 'HSC_ICT_Chapter4_HTML_Web_Design_Sheet.pdf',
    summary:
      'বোর্ড পরীক্ষার সৃজনশীল প্রশ্নে আসা HTML টেবিল (rowspan, colspan), ফরম্যাটিং ট্যাগ, অর্ডারড/আনঅর্ডারড লিস্ট এবং হাইপারলিংক কোডের রেডি রেফারেন্স শিট।',
    sections: [
      {
        heading: 'প্রয়োজনীয় HTML ট্যাগসমূহ',
        points: [
          'হাইপারলিংক: <a href="https://example.com">Link Text</a> (href অ্যাট্রিবিউট আবশ্যক)।',
          'ইমেজ সংযোজন: <img src="photo.jpg" alt="Description" width="200" height="150"> (Empty tag)।',
          'টেবিল মার্জ: অনুভূমিক ঘর একত্র করতে colspan এবং উল্লম্ব ঘর একত্র করতে rowspan ব্যবহৃত হয়।',
        ],
      },
      {
        heading: 'লিস্ট ও ফরম্যাটিং ট্যাগ',
        points: [
          'Ordered List (<ol type="A" start="3">), Unordered List (<ul type="square">)।',
          'Superscript: a<sup>2</sup> + b<sup>2</sup> এবং Subscript: H<sub>2</sub>O।',
        ],
      },
    ],
    examTip:
      'HTML টেবিল প্রশ্নে প্রতিটি <tr> শুরু করার আগে মোট কলাম সংখ্যা গুনে নিলে colspan ও rowspan নির্ভুল হয়।',
  },
  {
    id: 'hsc-ict-ch5',
    title: 'প্রোগ্রামিং ভাষা সি (C Programming — অধ্যায় ৫)',
    subtitle: 'HSC ICT — অ্যালগরিদম, ফ্লোচার্ট, লুপ (for/while) ও সি প্রোগ্রাম',
    category: 'hsc-ict',
    categoryLabel: 'HSC ICT',
    classLevel: 'HSC 2nd Year',
    chapterTag: 'ICT Chapter 05',
    pagesLabel: '১৮ পৃষ্ঠা',
    updatedLabel: 'জানুয়ারী ২০২৭',
    fileName: 'HSC_ICT_Chapter5_C_Programming_Sheet.pdf',
    summary:
      'তিনটি সংখ্যার মধ্যে বৃহত্তম সংখ্যা নির্ণয়, লিপ ইয়ার যাচাই, ১ থেকে N পর্যন্ত ধারার যোগফল এবং ফ্যাক্টরিয়াল নির্ণয়ের অ্যালগরিদম, ফ্লোচার্ট ও সি কোড।',
    sections: [
      {
        heading: 'সি প্রোগ্রামের মৌলিক কাঠামো',
        points: [
          'ইনপুট/আউটপুট হেডার ফাইল: #include <stdio.h>, গাণিতিক কাজের জন্য #include <math.h>।',
          'ফরম্যাট স্পেসিফায়ার: int (%d), float (%f), double (%lf), char (%c)।',
          'scanf()-এ চলকের আগে & (address operator) বসানো বাধ্যতামূলক, তবে printf()-এ বসে না।',
        ],
      },
      {
        heading: 'গুরুত্বপূর্ণ লুপ প্রোগ্রাম (Board Common)',
        points: [
          'ধারা: 1 + 2 + 3 + ... + N -> for(i = 1; i <= n; i++) sum = sum + i;',
          'জোড় সংখ্যার ধারা: 2 + 4 + 6 + ... + N -> for(i = 2; i <= n; i = i + 2)',
          'শর্ত যাচাই (Even/Odd): if(n % 2 == 0) printf("Even"); else printf("Odd");',
        ],
      },
    ],
    examTip:
      'ফ্লোচার্ট আঁকার সময় শুরুর/শেষের ওভাল, ইনপুট/আউটপুটের সামান্তরিক, প্রক্রিয়াকরণের আয়তক্ষেত্র ও সিদ্ধান্তের রম্বস প্রতীক সঠিকভাবে ব্যবহার করুন।',
  },
  {
    id: 'school-eng-grammar',
    title: 'Tense, Voice Change & Transformation',
    subtitle: 'Class 6–10 English — ১২টি Tense-এর গঠন ও Active-Passive রূপান্তর',
    category: 'school-english',
    categoryLabel: 'School English',
    classLevel: 'Class 6–10',
    chapterTag: 'Grammar Foundation',
    pagesLabel: '১২ পৃষ্ঠা',
    updatedLabel: 'জানুয়ারী ২০২৭',
    fileName: 'School_English_Tense_Voice_Transformation_Sheet.pdf',
    summary:
      '৬ষ্ঠ থেকে ১০ম শ্রেণির শিক্ষার্থীদের ইংরেজি ভিত্তি মজবুত করার জন্য ১২টি Tense-এর বাংলা চেনার উপায়, Voice Change এবং Assertive-Interrogative রূপান্তর তালিকা।',
    sections: [
      {
        heading: 'Tense-এর সহজ কাঠামো',
        points: [
          'Present Indefinite: Sub + V1 (3rd person singular হলে s/es) + Obj।',
          'Present Continuous: Sub + am/is/are + (Verb + ing) + Obj।',
          'Present Perfect: Sub + have/has + V3 + Obj।',
          'Past Indefinite: Sub + V2 + Obj।',
        ],
      },
      {
        heading: 'Voice Change (Active to Passive)',
        points: [
          'Active-এর Object -> Passive-এর Subject হয়; মূল Verb সর্বদা V3 হয়।',
          'Present Indefinite-এ am/is/are + V3 এবং Past Indefinite-এ was/were + V3 বসে।',
          'Modal Verb (can, could, may, should, must) থাকলে Modal + be + V3 হয়।',
        ],
      },
    ],
    examTip:
      'প্রতিদিন অন্তত ১০টি ক্রিয়ার Present, Past ও Past Participle রূপ (V1-V2-V3) অনুশীলন করলে Tense ও Voice সহজ হয়ে যায়।',
  },
  {
    id: 'school-eng-writing',
    title: 'Paragraph, Dialogue & Completing Story Formats',
    subtitle: 'Class 8–10 English — পরীক্ষায় মানসম্মত Writing Part লেখার কৌশল',
    category: 'school-english',
    categoryLabel: 'School English',
    classLevel: 'Class 8–10',
    chapterTag: 'Writing Skill Sheet',
    pagesLabel: '১০ পৃষ্ঠা',
    updatedLabel: 'জানুয়ারী ২০২৭',
    fileName: 'School_English_Writing_Formats_Sheet.pdf',
    summary:
      'JSC/SSC ও বার্ষিক পরীক্ষায় Paragraph, Formal Letter/Application, Dialogue এবং Completing Story আকর্ষণীয় কাঠামোতে লেখার প্রমিত ফরম্যাট ও শব্দভাণ্ডার।',
    sections: [
      {
        heading: 'Paragraph লেখার আদর্শ কাঠামো',
        points: [
          'Topic Sentence: প্রথম ১–২ লাইনে বিষয়টির মূল সংজ্ঞা বা গুরুত্ব তুলে ধরুন।',
          'Supporting Details: মাঝের অংশে কারণ, প্রভাব বা উদাহরণ সহজ ভাষায় লিখুন।',
          'Concluding Sentence: শেষ লাইনে সমাধান বা ইতিবাচক উপসংহার দিন (সম্পূর্ণ লেখা একটি অনুচ্ছেদে)।',
        ],
      },
      {
        heading: 'Formal Application বিন্যাস',
        points: [
          'Date -> The Headmaster -> School Name -> Subject -> Sir -> Body -> Yours obediently।',
          'Subject যেন এক লাইনে সুস্পষ্ট ও সংক্ষিপ্ত হয়।',
        ],
      },
    ],
    examTip:
      'Paragraph কখনো একাধিক প্যারায় ভাগ করবেন না; একটি সুসংগঠিত অনুচ্ছেদে লিখলেই পূর্ণ নম্বর পাওয়া যায়।',
  },
  {
    id: 'school-math-formula',
    title: 'বীজগণিত সূত্র ও জ্যামিতি উপপাদ্য সারসংক্ষেপ',
    subtitle: 'Class 6–10 Mathematics — বর্গ, ঘন, উৎপাদক ও ত্রিভুজ/বৃত্তের মূল সূত্রাবলি',
    category: 'school-math',
    categoryLabel: 'School Math',
    classLevel: 'Class 6–10',
    chapterTag: 'Math Formula Sheet',
    pagesLabel: '১৪ পৃষ্ঠা',
    updatedLabel: 'জানুয়ারী ২০২৭',
    fileName: 'School_Math_Algebra_Geometry_Formula_Sheet.pdf',
    summary:
      '৬ষ্ঠ থেকে ১০ম শ্রেণির সাধারণ গণিতের প্রয়োজনীয় বীজগাণিতিক সূত্র, মান নির্ণয় অনুসিদ্ধান্ত, পরিমিতি ও জ্যামিতির মৌলিক উপপাদ্যের একত্রিত রিভিশন শিট।',
    sections: [
      {
        heading: 'বীজগাণিতিক সূত্র ও অনুসিদ্ধান্ত',
        points: [
          '(a + b)² = a² + 2ab + b²  |  অনুসিদ্ধান্ত: (a - b)² + 4ab',
          'a² - b² = (a + b)(a - b)',
          'a³ + b³ = (a + b)³ - 3ab(a + b) = (a + b)(a² - ab + b²)',
          '4ab = (a + b)² - (a - b)²',
        ],
      },
      {
        heading: 'জ্যামিতি ও পরিমিতি মৌলিক তথ্য',
        points: [
          'ত্রিভুজের তিন কোণের সমষ্টি ১৮০° (২ সমকোণ); সমবাহু ত্রিভুজের প্রতিটি কোণ ৬০°।',
          'পিথাগোরাসের উপপাদ্য: (অতিভুজ)² = (লম্ব)² + (ভূমি)²।',
          'বৃত্তের ক্ষেত্রফল = πr² এবং পরিধি = 2πr (যেখানে π ≈ ৩.১৪১৬)।',
        ],
      },
    ],
    examTip:
      'মান নির্ণয়ের অঙ্কে প্রথমে কী দেওয়া আছে এবং কী প্রমাণ করতে হবে তা আলাদা করে লিখলে সঠিক অনুসিদ্ধান্ত বেছে নেওয়া সহজ হয়।',
  },
];
