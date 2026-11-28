// Content of the industrial training report. Both the PDF and the Word file are built from this file.
// Inline marks: **bold**, *italic*, `code`.
//
// Student and training details used on the cover, certificate, declaration and acknowledgement.

export const META = {
  student: 'Ashwani Kushwaha',
  roll: '235UCS039',
  degree: 'Bachelor of Technology',
  branch: 'Computer Science & Engineering',
  school: 'School of Information & Communication Technology',
  session: '2026–27',
  guide: 'Er. Harsh Baliyan',
  guideDesig: 'Assistant Professor',
  startDate: '18 October 2026',
  endDate: '28 November 2026',
  programme: 'Winter Training: AI & Full-Stack Web Development',
  certificateId: 'GARA-TC-2026-P6GAWH',
  certificateDate: '28 November 2026',
  company: 'GARA INNOVATION Pvt. Ltd.',
  companyCity: 'Noida',
  companyAddress: 'Barola, Noida, Gautam Buddh Nagar, Uttar Pradesh – 201304',
  university: 'Gautam Buddha University',
  universityAddress: 'Greater Noida, Gautam Buddh Nagar, Uttar Pradesh – 201312',
  titleMain: 'CareerHub',
  titleSub: 'An Intelligent Professional Identity Framework for Form Autofill',
  runningHead: 'CareerHub · Industrial Training Report',
};

const M = META;
const fullTitle = `${M.titleMain}: ${M.titleSub}`;

export const FRONT = {
  certificate: [
    `This is to certify that the industrial training report entitled **“${fullTitle}”**, submitted by **${M.student}** (Roll No. ${M.roll}) in partial fulfilment of the requirements for the award of the degree of ${M.degree} in ${M.branch} at ${M.university}, Greater Noida, is a record of the industrial training work carried out at **${M.company}, ${M.companyCity}**, from ${M.startDate} to ${M.endDate}, under my supervision.`,
    `The work presented in this report is original to the best of my knowledge and has not been submitted elsewhere for the award of any other degree or diploma. The training was completed satisfactorily, and the report is approved for submission.`,
  ],
  declaration: [
    `I, **${M.student}**, Roll No. ${M.roll}, a student of ${M.degree} (${M.branch}) at ${M.university}, Greater Noida, hereby declare that the industrial training report entitled **“${fullTitle}”** is a record of my own work carried out at **${M.company}, ${M.companyCity}**, from ${M.startDate} to ${M.endDate}, under the guidance of **${M.guide}**, ${M.guideDesig}, ${M.school}.`,
    `I further declare that the content of this report has not been submitted, in part or in full, to any other university or institute for the award of any degree or diploma. Wherever I have used the work or ideas of others, I have given proper credit in the references.`,
  ],
  acknowledgement: [
    `This training gave me the chance to build a real product from the first line of code to a working system, and many people helped me along the way.`,
    `First, I am thankful to **${M.company}, ${M.companyCity}**, for giving me the opportunity to complete my industrial training with them. I sincerely thank my mentor and the team at the company for trusting me with a complete project, for patiently reviewing my code, and for teaching me to ask “how can this fail?” before asking “does it work?”.`,
    `I express my deep gratitude to my faculty supervisor, **${M.guide}**, ${M.guideDesig}, ${M.school}, ${M.university}, for regular guidance, honest feedback on my progress, and help in shaping this report.`,
    `I am also grateful to the Head of Department and the Dean of the ${M.school} for encouraging students to take up industrial training and for the support provided by the university.`,
    `I thank the faculty and staff of ${M.university} for the knowledge that made this work possible, and my friends who tried the extension on their own job applications and told me plainly what was not working. Finally, I thank my family for their constant support and patience throughout the training period.`,
  ],
  abstract: [
    `Students and job seekers type the same details again and again on every job portal: name, phone number, college, CGPA, skills, LinkedIn link and resume. One student may apply on more than ten platforms in a single placement season, and every portal asks the same questions in a different way. Browser autofill helps only on websites that follow the HTML autocomplete standard, and most job application forms do not.`,
    `During my industrial training at ${M.company}, I designed and developed **CareerHub**, a platform where a candidate keeps one structured professional profile and fills job application forms through a Chrome extension. The system has four parts: a Next.js web application with a profile dashboard and an admin console; a Manifest V3 browser extension that scans a form and fills it; a field-understanding service that decides what each form field is asking for; and a separate Dataset Collector that turns real forms into labelled training data. The field-understanding service uses a compact transformer model (MiniLM size, 8-bit ONNX, about 23 MB) behind a confidence gate, with a fallback engine built on rules, keyword matching and TF-IDF similarity. Every filled field is marked so the candidate can check it before submitting, and sensitive fields such as passwords, OTPs and card numbers are never touched.`,
    `On a benchmark of 50 form fields from Greenhouse, Workday, Lever, LinkedIn, Indeed and generic forms, the semantic engine mapped 49 fields correctly (98%) in about 0.04 ms per field. The first AI model, trained on labels made by keyword rules, was not confident enough to pass the safety gate, which led me to rebuild the data pipeline around human-verified labels. The training taught me full-stack development, browser extension programming, applied machine learning and secure system design.`,
  ],
  keywords: 'autofill, browser extension, job application, professional profile, field classification, MiniLM, ONNX, Next.js',
};

// ---------------------------------------------------------------------------
// Body pages. Each page is one printed page; a chapter always starts on a new page.

export const BODY = [
  // ===================== CHAPTER 1 =====================
  { chapter: 'Introduction', blocks: [
    ['h1', 1, 'Introduction'],
    ['h2', '1.1', 'Background'],
    ['p', 'Applying for jobs and internships has moved almost completely online. A final-year student today applies through LinkedIn, Naukri, Internshala, Wellfound, company career pages and even hackathon portals. Each of these sites asks for nearly the same information: full name, mobile number, e-mail, college, degree, CGPA, year of passing, skills, projects, current and expected salary, notice period, LinkedIn and GitHub links, and a resume.'],
    ['p', 'The trouble is that every portal asks these questions differently. One form says “Mobile No.”, another says “Contact Number (with country code)”, and a third shows a country-code dropdown followed by a ten-digit box. Many company career pages run on applicant tracking systems (ATS) such as Greenhouse, Lever and Workday, which add their own custom dropdowns, iframes and shadow DOM elements.'],
    ['h2', '1.2', 'Problem Statement'],
    ['p', 'Browsers already offer autofill, but it works well only when a website marks its inputs with the standard HTML `autocomplete` attribute [1]. Job forms rarely do this, because most of their questions are about education and career rather than shipping addresses. Simple rule-based extensions fill the common fields and silently fail on the rest. A field filled wrongly is even worse than an empty one, because the candidate may not notice the mistake before submitting.'],
    ['p', 'In simple words, the problem is: **given what a web page says about a form field, decide which part of the candidate’s profile it is asking for, or decide to leave it alone.** Figure 1.1 compares the current way of applying with the approach followed in this project.'],
    ['fig', { id: '1.1', src: 'fig1-1.svg', width: 90, caption: 'Applying for jobs without and with CareerHub' }],
  ]},
  { chapter: 'Introduction', blocks: [
    ['p', 'As the figure shows, today the same effort is repeated for every portal. A student who applies on ten platforms spends many hours in a single placement season just re-typing the same data, and every round of typing is another chance for a spelling mistake or an outdated phone number.'],
    ['h2', '1.3', 'Objectives'],
    ['p', 'The main objectives of the training project were:'],
    ['ol', [
      'To build one structured professional profile that a candidate fills only once and keeps up to date.',
      'To develop a Chrome extension that reads job application forms and fills them from this profile in one click.',
      'To understand form fields by meaning, so that “Mobile No.” and “Contact Number” are both recognised as a phone number.',
      'To keep the candidate in control by filling a field only when the system is confident, and by marking every filled field for review.',
      'To protect personal data through secure sessions, hashed credentials and strict rules on which fields may be filled.',
      'To build a clean, human-verified dataset of real form fields for training better AI models.',
    ]],
    ['h2', '1.4', 'Scope of the Project'],
    ['p', 'The project covers a web application for managing the profile and resumes, an admin console, a browser extension that works on seven job boards (Greenhouse, Lever, Workday, LinkedIn, Indeed, Internshala and Naukri) and on any other site after a click, a field-prediction service, and a tool for building the training dataset. The extension never submits a form on the candidate’s behalf. Mobile apps and browsers other than Chrome are outside the scope of this training and are listed as future work.'],
    ['p', 'The rest of this report is organised as follows. Chapter 2 introduces GARA INNOVATION and the training plan. Chapter 3 reviews existing solutions and research. Chapter 4 lists the tools and technologies used. Chapter 5 explains the system design, Chapter 6 the implementation, and Chapter 7 the testing and results. Chapter 8 describes what I learned, and Chapter 9 concludes the report with future scope.'],
  ]},

  // ===================== CHAPTER 2 =====================
  { chapter: 'About the Company and Training', blocks: [
    ['h1', 2, 'About the Company and Training'],
    ['h2', '2.1', 'Company Profile'],
    ['logo-p', { src: 'gara-logo.png', text: `**${M.company}** is a technology company based in Noida, Uttar Pradesh. It builds digital products for businesses: custom software, websites and web portals, e-commerce and CRM platforms, and AI tools such as support chatbots, mostly with Next.js, React, TypeScript and PostgreSQL. The company is registered under the Government of India’s Udyam (MSME) scheme, with computer programming and web portals as its main activities, and its team follows code reviews, automated builds and a strong focus on security.` }],
    ['table', { id: '2.1', caption: 'Company at a glance', widths: [28, 72], head: null, rows: [
      ['**Name**', M.company],
      ['**Location**', M.companyAddress],
      ['**Field of work**', 'Software development, web portals, e-commerce and CRM platforms, AI tools'],
      ['**Technology stack**', 'Next.js, React, TypeScript, PostgreSQL, Prisma, Tailwind CSS'],
      ['**Programme**', M.programme],
      ['**Training period**', `${M.startDate} to ${M.endDate}`],
    ]}],
    ['h2', '2.2', 'My Role and Training Schedule'],
    ['p', 'I was responsible for the CareerHub project from start to finish: planning, database design, the web application, the extension, the AI model, testing and documentation. Regular reviews with my mentor helped me set priorities. The training was carried out in six phases (Table 2.2).'],
    ['table', { id: '2.2', caption: 'Phase-wise training plan', widths: [27, 52, 21], head: ['Phase', 'Work done', 'Outcome'], rows: [
      ['1. Study and planning', 'Studied the problem, existing tools and research papers', 'Project plan'],
      ['2. Profile platform', 'Web app, login, profile and resume modules, database', 'Dashboard and API'],
      ['3. Browser extension', 'Form scanning, value filling, confidence marks', 'Working extension'],
      ['4. Field intelligence', 'Semantic engine, ONNX classifier, prediction API', 'Hybrid predictions'],
      ['5. Dataset Collector', 'Tool to capture and label real form fields safely', 'Clean data pipeline'],
      ['6. Security and testing', 'Admin console, security review, benchmark, CI, docs', 'Tested release'],
    ]}],
  ]},

  // ===================== CHAPTER 3 =====================
  { chapter: 'Literature Review', blocks: [
    ['h1', 3, 'Literature Review and Existing Systems'],
    ['p', 'Before writing any code, I spent the first part of the training studying how this problem is solved today, both in products and in research. This chapter summarises what I found.'],
    ['h2', '3.1', 'Existing Autofill Tools'],
    ['p', '**Browser autofill.** Chrome, Edge and Safari save details such as name, address and card numbers and offer them in matching fields. They depend on the `autocomplete` attribute of the HTML standard, with tokens such as `given-name` and `postal-code` [1]. When a site uses these tokens, autofill works very well. Job portals rarely use them for fields such as CGPA, notice period or expected CTC, so browser autofill covers only a small part of a typical application.'],
    ['p', '**Rule-based extensions.** Several extensions fill forms with keyword lists and regular expressions: if the label contains “phone”, fill the phone number. This is fast and handles common labels, but it breaks on unusual wording, on custom dropdowns built with libraries such as React-Select, and on fields inside iframes or shadow DOM. These tools also give no hint of how sure they are about a value.'],
    ['p', '**Portal profiles and resume parsers.** LinkedIn, Naukri and many ATS platforms let a candidate upload a resume and pre-fill their own forms. This helps only inside that one platform. The data cannot be carried to another portal, and parsed values often need manual correction.'],
    ['h2', '3.2', 'Research on Form Understanding'],
    ['p', 'Automatic form filling was first studied for crawling the “hidden web”: HiWE matched form labels to a table of values [2], and Google’s deep-web crawler chose input values at web scale [3]. Later, transformer models [4] such as BERT [5] made it possible to understand short pieces of text very well. MiniLM [6] compresses such a model to a fraction of its size while keeping most of its accuracy, which makes it practical on an ordinary CPU. Sentence embedding models [7] showed that two texts with different words but the same meaning can be matched, which is exactly what is needed to see that “Mobile No.” and “Contact Number” ask for the same thing.'],
    ['p', 'Research on data quality turned out to be just as important. Weak-supervision work such as Snorkel [9] shows that labels produced by rules contain noise that must be handled carefully, and studies of neural networks show that their confidence scores are often poorly calibrated [10].'],
  ]},
  { chapter: 'Literature Review', blocks: [
    ['h2', '3.3', 'Comparison of Existing Solutions'],
    ['p', 'Table 3.1 compares the common approaches with the approach taken in CareerHub.'],
    ['table', { id: '3.1', caption: 'Comparison of existing solutions with CareerHub', widths: [31, 16, 17, 17, 19], center: true, head: ['Feature', 'Browser autofill', 'Rule-based extensions', 'Portal resume parsers', 'CareerHub'], rows: [
      ['Works across many portals', 'Partly', 'Yes', 'No', '**Yes**'],
      ['Understands education and career fields', 'No', 'Partly', 'Yes', '**Yes**'],
      ['Handles a new wording of an old question', 'No', 'No', 'Partly', '**Yes**'],
      ['Shows confidence for each field', 'No', 'No', 'No', '**Yes**'],
      ['Handles iframes and shadow DOM', 'Partly', 'Rarely', 'Not needed', '**Yes**'],
      ['One profile synced across devices', 'Browser only', 'Local only', 'No', '**Yes**'],
      ['Marks filled fields for review', 'No', 'Varies', 'Yes', '**Yes**'],
    ]}],
    ['h2', '3.4', 'Research Gap'],
    ['p', 'From this study, three gaps became clear:'],
    ['ul', [
      '**No shared profile.** Every portal keeps its own copy of the candidate’s data, and nothing connects them.',
      '**No understanding of meaning.** Existing tools match words, not meaning, so a new wording of an old question is missed.',
      '**No safe way to say “I am not sure”.** Tools either fill a field or skip it, with no confidence score and no review step.',
    ]],
    ['p', 'CareerHub was designed to close these three gaps together: one professional profile, understanding of form fields by meaning, and confidence-based filling with the candidate in control.'],
    ['note', '**Key idea of the project:** a wrong value is worse than an empty field. So the system is allowed to say “I am not sure” and leave a field for the candidate, instead of guessing.'],
  ]},

  // ===================== CHAPTER 4 =====================
  { chapter: 'Tools and Technologies', blocks: [
    ['h1', 4, 'Tools and Technologies'],
    ['p', 'CareerHub is written in TypeScript from end to end. Using one language for the browser, the extension and the server meant the same validation rules and data types could be shared everywhere, which removed a whole class of bugs.'],
    ['table', { id: '4.1', caption: 'Technologies used in the project', widths: [19, 43, 38], head: ['Area', 'Technology', 'Why it was used'], rows: [
      ['Frontend', 'Next.js 16, React 19, Tailwind CSS', 'Fast, server-rendered, responsive UI'],
      ['Backend', 'Next.js API routes on Node.js', 'REST API next to the UI'],
      ['Database', 'PostgreSQL (Neon cloud), Prisma ORM', 'Relational data, type-safe queries'],
      ['Validation', 'Zod', 'Same checks in browser and server'],
      ['Extension', 'Chrome Manifest V3, React, Vite', 'Popup, content script, worker'],
      ['AI model', 'MiniLM, Transformers.js, ONNX Runtime', 'Fast field classification on CPU'],
      ['Classical NLP', 'Rules, keywords, TF-IDF', 'Fallback with no training data'],
      ['Security', 'JWT (HS256), bcrypt, SHA-256', 'Sessions and hashing'],
      ['DevOps', 'Turborepo, pnpm, Docker, CI', 'Shared code, repeatable builds'],
      ['Training', 'Python, PyTorch, Hugging Face', 'Fine-tuning and ONNX export'],
    ]}],
    ['h2', '4.1', 'Project Structure'],
    ['p', 'The code is organised as a monorepo (Figure 4.1). Two applications and nine shared packages live in one repository and are built together with Turborepo.'],
    ['fig', { id: '4.1', src: 'fig4-1.svg', width: 100, caption: 'Monorepo structure of CareerHub' }],
  ]},

  // ===================== CHAPTER 5 =====================
  { chapter: 'System Design', blocks: [
    ['h1', 5, 'System Design'],
    ['h2', '5.1', 'System Architecture'],
    ['p', 'Figure 5.1 shows the overall architecture. It has four layers, with a separate model pipeline on the right that runs offline.'],
    ['fig', { id: '5.1', src: 'fig5-1.svg', width: 100, caption: 'System architecture of CareerHub' }],
    ['ul', [
      '**Client:** the candidate builds the profile in the web dashboard and uses the Chrome extension to fill forms on job portals.',
      '**Server:** Next.js API routes handle login, profile and resume data, administration, field prediction and the public API, with 78 API operations in total.',
      '**Intelligence:** the AI classifier and the semantic engine decide what each field means, using an ontology of 63 profile attributes.',
      '**Data:** all data is stored in PostgreSQL through Prisma, in 24 tables.',
      '**Model pipeline:** the Dataset Collector produces labelled data that is used to train the classifier. Only the final ONNX file is copied into CareerHub.',
    ]],
  ]},
  { chapter: 'System Design', blocks: [
    ['h2', '5.2', 'Working of the Autofill'],
    ['p', 'Figure 5.2 shows what happens from the moment a candidate opens a job form until the form is submitted. The connectors A and B join the two columns of the flowchart.'],
    ['fig', { id: '5.2', src: 'fig5-2.svg', width: 100, caption: 'Flowchart of the autofill process' }],
    ['p', 'The left column prepares the work: the extension loads the profile, finds every field on the page and skips sensitive ones at once. The right column handles one field at a time. Each field gets a confidence score between 0 and 1, and the score decides one of three actions: fill and mark as done, fill and ask the candidate to check, or leave the field empty.'],
    ['p', 'Two design choices are worth noting. First, the extension **never submits** a form; the candidate always does. Second, a field is filled only when the confidence is high enough. Otherwise it is left empty, because a wrong value is worse than an empty one.'],
  ]},
  { chapter: 'System Design', blocks: [
    ['h2', '5.3', 'Database Design'],
    ['p', 'The database has 24 tables. Figure 5.3 shows the main ones and how they are related. Every user has exactly one profile, and the profile holds the repeating sections (experience, education, projects and skills) as separate tables. Sessions, API keys, resumes and audit logs belong to the user.'],
    ['fig', { id: '5.3', src: 'fig5-3.svg', width: 96, caption: 'Entity-relationship diagram of the main tables' }],
    ['table', { id: '5.1', caption: 'Other tables in the database', widths: [22, 43, 35], head: ['Group', 'Tables', 'Purpose'], rows: [
      ['Profile', 'Certification, Award, Language', 'More profile sections'],
      ['Account', 'AccountSettings, Subscription, Notification, PasswordResetToken', 'Settings, plans, alerts, password reset'],
      ['Developer access', 'OauthClient, OauthAuthorizationCode, OauthConsent', 'Let other apps read a profile with permission'],
      ['Research', 'FormDatasetEntry, AutofillSession, ExperimentRun, ProfileVariant', 'Dataset, autofill statistics, experiments, resume variants'],
    ]}],
  ]},

  // ===================== CHAPTER 6 =====================
  { chapter: 'Implementation', blocks: [
    ['h1', 6, 'Implementation'],
    ['h2', '6.1', 'Web Application'],
    ['p', 'The web application is the home of the candidate’s profile. After signing up, the candidate fills the profile once, in clear sections:'],
    ['ul', [
      '**Personal and contact details:** name, phone, address, date of birth, nationality, and links such as LinkedIn, GitHub and portfolio.',
      '**Career details:** experience, education, projects, skills, certifications, awards and languages.',
      '**Job preferences:** current and expected salary, notice period, preferred location and work authorisation.',
      '**Resumes:** several resume versions for different target roles, with one marked as the default.',
    ]],
    ['p', 'The dashboard shows how complete the profile is, and the settings page handles password change, account deletion and notification preferences. Figure 6.1 shows two screens of the application.'],
    ['figpair', { id: '6.1', caption: 'Screens of the CareerHub web application', items: [
      { src: 'shot-home.png', sub: '(a) Landing page' },
      { src: 'shot-register.png', sub: '(b) Registration page' },
    ]}],
    ['h2', '6.2', 'Admin Console'],
    ['p', 'Administrators have a separate console at `/admin`. It offers an overview of users and activity, user management (search, filters, role change, suspension, password-reset link and CSV export), audit logs, active sessions and API keys, announcements and system health. Every admin action is written to the audit log, and no admin can act on their own account.'],
  ]},
  { chapter: 'Implementation', blocks: [
    ['h2', '6.3', 'Browser Extension'],
    ['p', 'The extension is built on Chrome’s Manifest V3 [12] and has three parts:'],
    ['ul', [
      '**Popup:** shows the sign-in status, the chosen resume and the Autofill button. After filling, it shows how many fields were filled with high, medium and low confidence.',
      '**Content script:** runs inside the job page, finds the form fields, decides their values and fills them.',
      '**Background service worker:** reads the CareerHub session cookie, fetches the profile and talks to the server. Manifest V3 workers stop when idle, so nothing important is kept only in memory.',
    ]],
    ['p', '**Finding the fields.** The scanner walks through the page, including iframes and open shadow DOM trees, and collects inputs, dropdowns, text areas and custom widgets identified by their ARIA roles. Invisible fields and sensitive fields (password, OTP, captcha, card and PIN) are skipped on every code path.'],
    ['p', '**Describing a field.** Each field is turned into a short text description of seven lines in a fixed order. The same format is used when training the AI model and when making predictions, so the model always sees text in the form it learned from. An example for a “First Name” input:'],
    ['code', ['Label: First Name', 'Placeholder: Enter first name', 'FieldName: first_name', 'Nearby:', 'Section: Personal Information', 'Aria:', 'Type: text']],
    ['p', '**Filling the value.** Sites built with React, Angular or Vue do not notice a value that is simply written into an input. So after writing the value, the extension fires the same focus, input, change, key and blur events that a real user would cause. A mutation observer also watches for fields that appear later, such as the next step of a multi-step form.'],
    ['p', '**Visual marks.** Every filled field gets a coloured border: one colour when the system is confident and another when the candidate should check the value. Nothing is filled silently.'],
    ['h2', '6.4', 'AI Field Classifier'],
    ['p', 'To understand fields, I used a compact transformer model. It reads the seven-line description and predicts one of 20 classes, such as `contact.email`, `education.college` or `availability.expected_salary`. Table 6.1 gives the model details.'],
  ]},
  { chapter: 'Implementation', blocks: [
    ['table', { id: '6.1', caption: 'Specification of the field classifier', widths: [19, 31, 17, 33], head: null, rows: [
      ['**Architecture**', 'MiniLM-size BERT encoder', '**Classes**', '20 (19 field types + other)'],
      ['**Layers**', '6 layers, 12 attention heads', '**Max input**', '128 tokens'],
      ['**Hidden size**', '384 (feed-forward 1,536)', '**File format**', 'ONNX, 8-bit, about 23 MB'],
      ['**Vocabulary**', '30,522 WordPiece tokens', '**Runtime**', 'ONNX Runtime on the CPU'],
    ]}],
    ['p', 'The model runs inside the web server. It loads once, is warmed up with a dummy prediction, and its answers are cached for ten minutes with the SHA-256 hash of the input text as the key. When a new model file is placed on the server, it is loaded in the background and swapped in without stopping the service. Figure 6.2 shows how one field passes through the prediction service.'],
    ['fig', { id: '6.2', src: 'fig6-2.svg', width: 73, caption: 'Flow of the prediction service' }],
    ['table', { id: '6.2', caption: 'Confidence levels and the action taken', widths: [18, 24, 58], head: ['Level', 'Score', 'What the system does'], rows: [
      ['High', '0.85 and above', 'Fills the field and marks it as done'],
      ['Medium', '0.60 to 0.85', 'Fills the field and marks it for the candidate to check'],
      ['Low', 'Below 0.60', 'Does not fill; leaves the field for the candidate'],
    ]}],
  ]},
  { chapter: 'Implementation', blocks: [
    ['h2', '6.5', 'Semantic Engine'],
    ['p', 'The semantic engine needs no training data. It reads 11 signals of a field and runs three strategies side by side:'],
    ['ul', [
      '**Rule engine (weight 0.35):** regular expressions for each profile attribute. A match in the label scores 0.92, in the ARIA label 0.88 and in the field name 0.85.',
      '**Keyword matcher (weight 0.20):** compares the words of the field with the aliases of each attribute using Jaccard similarity. The ontology has 391 aliases across 63 attributes.',
      '**TF-IDF matcher (weight 0.15):** turns the text into TF-IDF vectors and measures their cosine similarity [8].',
    ]],
    ['p', 'The three scores are combined with a simple fusion rule. If *b* is the best score any strategy gives an attribute, *S* is the weighted sum of the other strategies that agree, and *W* is the total weight, then:'],
    ['eq', 'f = b + (1 − b) × min(1, S / W)'],
    ['p', 'In words: the strongest strategy sets a floor, and every agreeing strategy pushes the score closer to 1. A plain average was rejected because it can never beat the best single score.'],
    ['h2', '6.6', 'Dataset Collector'],
    ['p', 'The first AI model was trained on labels produced by keyword rules, and Chapter 7 explains why that was a problem. To fix it at the root, I built the Dataset Collector, a separate extension and web console that turns real forms into clean, human-verified training data. Figure 6.3 shows the path of one field.'],
    ['fig', { id: '6.3', src: 'fig6-3.svg', width: 96, caption: 'Path of one field through the Dataset Collector' }],
  ]},
  { chapter: 'Implementation', blocks: [
    ['p', 'The main rule of the collector is simple: **rules may suggest a label, but only a person can assign one.** The collector never reads what a user has typed. Following the data-minimisation idea of India’s Digital Personal Data Protection Act [13], it removes e-mail addresses, phone numbers and the collector’s own name both in the browser and again on the server, and rejects controls that are not real questions (search boxes, filters, OTP boxes, login forms and others) for ten stated reasons. Each field is stored once per website, and a release keeps whole websites in one split, so test data never repeats training data. The labels cover 152 field types in 19 groups.'],
    ['h2', '6.7', 'Security Measures'],
    ['p', 'Because the system stores personal data, security was treated as a feature, not an afterthought. Table 6.3 lists the main measures.'],
    ['table', { id: '6.3', caption: 'Security measures in CareerHub', widths: [24, 76], head: ['Area', 'Measure'], rows: [
      ['Login sessions', 'JWT (HS256) valid for 7 days, backed by a database row, so sign-out and suspension take effect at once'],
      ['Passwords', 'Hashed with bcrypt; the same response time for known and unknown e-mail addresses'],
      ['Password reset', '256-bit token, only its SHA-256 hash stored, single use, valid for 30 minutes'],
      ['API keys and OAuth', 'Only SHA-256 digests stored; OAuth codes expire in 10 minutes and work once'],
      ['Rate limiting', 'Token bucket per IP: bursts of 100 requests and 2 per second; 10 login attempts'],
      ['Input validation', 'Every request body checked with Zod; links accept only http and https'],
      ['Browser safety', 'Content Security Policy, no framing; page text inserted only as plain text'],
      ['Admin actions', 'Role read from the database on every request; every action written to the audit log'],
      ['Extension access', 'Host access only for the server and 7 job boards; other sites only after a click'],
    ]}],
    ['h2', '6.8', 'Deployment and DevOps'],
    ['p', 'The whole project builds with one `pnpm build` command. A multi-stage Dockerfile and a Docker Compose file run the web app with PostgreSQL, and a GitHub Actions workflow type-checks and builds every change. The database runs on Neon, a managed PostgreSQL service. In total, CareerHub has about 26,000 lines of TypeScript: 14,582 in the web app, 4,455 in the extension and 7,248 in the shared packages, plus about 5,900 lines in the Dataset Collector.'],
  ]},

  // ===================== CHAPTER 7 =====================
  { chapter: 'Testing and Results', blocks: [
    ['h1', 7, 'Testing and Results'],
    ['h2', '7.1', 'Testing Approach'],
    ['ul', [
      '**Build and type checks:** the whole monorepo type-checks and builds with zero errors on every change, locally and in CI.',
      '**Unit tests:** scoring functions, the profile engine, and 23 tests for the collector’s data rules, such as removal of personal data.',
      '**End-to-end checks:** 86 checks of the collector in real Chrome, covering iframes, shadow DOM, custom dropdowns, multi-step forms and release building.',
      '**Benchmark:** 50 hand-written fields modelled on real forms (22 generic, 10 Greenhouse, 10 Workday, 4 Lever, 2 LinkedIn, 2 Indeed).',
    ]],
    ['h2', '7.2', 'Accuracy Results'],
    ['table', { id: '7.1', caption: 'Top-1 accuracy on the 50-field benchmark', widths: [46, 16, 20, 18], center: true, head: ['System', 'Fields', 'Correct', 'Accuracy'], rows: [
      ['Semantic engine', '50', '49', '**98.0%**'],
      ['AI classifier, raw top class', '40*', '21', '52.5%'],
      ['AI classifier, after ranking', '40*', '12', '30.0%'],
      ['AI classifier, gated at 0.60', '40*', '0 answered', 'n/a'],
      ['Hybrid service (as deployed)', '50', '49', '**98.0%**'],
    ], note: '* 40 of the 50 fields belong to the classifier’s 20 classes.' }],
    ['fig', { id: '7.1', src: 'fig7-1.svg', width: 87, caption: 'Top-1 accuracy of each approach on the benchmark' }],
    ['p', 'The semantic engine was right on 49 of the 50 fields. Its only mistake was a “Designation” field under “Employment Details”, which it mapped to the profile headline instead of the job position. Because the AI classifier never passed the 0.60 gate, the hybrid service answered every field through the engine and reached the same 98%.'],
  ]},
  { chapter: 'Testing and Results', blocks: [
    ['h2', '7.3', 'Platform-wise Results'],
    ['table', { id: '7.2', caption: 'Correct answers per platform', widths: [28, 24, 24, 24], center: true, head: ['Platform', 'Semantic engine', 'Classifier (raw)', 'Classifier (ranked)'], rows: [
      ['Generic forms', '21 / 22', '10 / 20', '8 / 20'],
      ['Greenhouse', '10 / 10', '6 / 8', '2 / 8'],
      ['Workday', '10 / 10', '4 / 6', '2 / 6'],
      ['Lever', '4 / 4', '1 / 4', '0 / 4'],
      ['LinkedIn and Indeed', '4 / 4', '0 / 2', '0 / 2'],
      ['**All**', '**49 / 50**', '**21 / 40**', '**12 / 40**'],
    ]}],
    ['h2', '7.4', 'Speed'],
    ['table', { id: '7.3', caption: 'Latency of the prediction service (Apple M2 laptop, 8 GB memory)', widths: [52, 24, 24], center: true, head: ['Operation', 'Mean', '95th percentile'], rows: [
      ['Load and warm up the classifier', '100 ms', '–'],
      ['Classifier, one field', '1.30 ms', '1.57 ms'],
      ['Classifier, batch of 20 fields', '19.3 ms', '23.2 ms'],
      ['Cache hit', '0.006 ms', '0.009 ms'],
      ['Semantic engine, one field', '0.043 ms', '0.074 ms'],
    ]}],
    ['p', 'A typical form of 30 fields takes about 30 ms with the classifier, far below what a person can notice. Speed was never the problem; quality was.'],
    ['h2', '7.5', 'What the First AI Model Taught Me'],
    ['p', 'The first model’s training report looked excellent: **93.4% accuracy**. When I checked the data carefully, the picture was very different. At least 18% of the class labels were wrong, the macro F1 score was only 0.423, and of the 5,441 stored rows only 597 were real form questions. Most rows were “miscellaneous”, so simply guessing “miscellaneous” already scores well.'],
    ['p', 'The labels had been made by keyword rules, and the same labels were used for testing, so the score only measured how well the model copied the rules, a well-known trap in real machine-learning systems [11]. The good news is that the confidence gate did its job: the weak model was never allowed to fill a wrong value. This is why I built the Dataset Collector, and why the model will be retrained on human-verified data.'],
  ]},

  // ===================== CHAPTER 8 =====================
  { chapter: 'Learning Outcomes', blocks: [
    ['h1', 8, 'Learning Outcomes'],
    ['h2', '8.1', 'Technical Skills'],
    ['ul', [
      'Full-stack development with Next.js, React, TypeScript and Tailwind CSS.',
      'Database design with PostgreSQL and Prisma, including relations, indexes and migrations.',
      'Chrome extension development with Manifest V3: content scripts, service workers and permissions.',
      'Applied machine learning: transformer models, ONNX export, 8-bit quantisation and TF-IDF.',
      'Secure engineering: session design, hashing, rate limiting and audit logging.',
      'Docker, CI pipelines and monorepo tooling with Turborepo and pnpm.',
    ]],
    ['h2', '8.2', 'Professional Skills'],
    ['ul', [
      'Breaking a large project into phases and delivering it step by step.',
      'Reading research papers and turning their ideas into working code.',
      'Writing documentation that another developer can follow.',
      'Accepting honest test results, even disappointing ones, and acting on them.',
    ]],
    ['h2', '8.3', 'Challenges Faced'],
    ['table', { id: '8.1', caption: 'Main challenges and how they were solved', widths: [42, 58], head: ['Challenge', 'How I solved it'], rows: [
      ['Every portal names the same field differently', 'Seven-signal field description and a semantic engine with 391 aliases'],
      ['React and Angular forms ignored filled values', 'Fired real input, change and blur events after writing each value'],
      ['Fields hidden inside iframes and shadow DOM', 'A scanner that walks every frame and open shadow root'],
      ['Manifest V3 service worker stops when idle', 'Kept state in Chrome storage instead of memory'],
      ['AI model reported high accuracy but failed in practice', 'Audited the data and built the Dataset Collector with human labels'],
      ['Privacy of the collected form data', 'Never read typed values; remove personal data twice'],
    ]}],
  ]},

  // ===================== CHAPTER 9 =====================
  { chapter: 'Conclusion and Future Scope', blocks: [
    ['h1', 9, 'Conclusion and Future Scope'],
    ['h2', '9.1', 'Conclusion'],
    ['p', `The industrial training at ${M.company} taught me how to build a complete product. CareerHub lets a candidate keep one professional profile and fill job forms on many portals in one click, while staying in control of every value. The semantic engine already maps 98% of the benchmark fields correctly in a fraction of a millisecond.`],
    ['p', 'The most valuable lesson was not about code. A model with 93.4% reported accuracy turned out to be weak, and only careful checking showed it. In a project like this, the quality of the data decides more than the size of the model.'],
    ['h2', '9.2', 'Future Scope'],
    ['ul', [
      'Retrain the classifier on human-verified data and calibrate its confidence.',
      'Move the extension’s filling to the server classifier and test on unseen websites.',
      'Support split dates, phone country codes, custom dropdowns and file uploads.',
      'Add real AI resume tools: ATS score, cover letters and resume improvement.',
      'Release versions for Firefox, Edge and Safari, and run a user study.',
    ]],
    ['refs', [
      'WHATWG, “HTML Living Standard: Autofill,” html.spec.whatwg.org.',
      'S. Raghavan and H. Garcia-Molina, “Crawling the Hidden Web,” *Proc. VLDB*, 2001.',
      'J. Madhavan *et al.*, “Google’s Deep Web Crawl,” *Proc. VLDB Endowment*, vol. 1, no. 2, 2008.',
      'A. Vaswani *et al.*, “Attention Is All You Need,” *NeurIPS*, 2017.',
      'J. Devlin *et al.*, “BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding,” *NAACL-HLT*, 2019.',
      'W. Wang *et al.*, “MiniLM: Deep Self-Attention Distillation for Task-Agnostic Compression of Pre-Trained Transformers,” *NeurIPS*, 2020.',
      'N. Reimers and I. Gurevych, “Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks,” *EMNLP*, 2019.',
      'G. Salton and C. Buckley, “Term-weighting approaches in automatic text retrieval,” *Inf. Process. Manage.*, vol. 24, no. 5, 1988.',
      'A. Ratner *et al.*, “Snorkel: Rapid Training Data Creation with Weak Supervision,” *Proc. VLDB Endowment*, vol. 11, no. 3, 2017.',
      'C. Guo, G. Pleiss, Y. Sun and K. Q. Weinberger, “On Calibration of Modern Neural Networks,” *ICML*, 2017.',
      'D. Sculley *et al.*, “Hidden Technical Debt in Machine Learning Systems,” *NeurIPS*, 2015.',
      'Google, “Chrome Extensions: Manifest V3,” developer.chrome.com/docs/extensions.',
      'Government of India, *The Digital Personal Data Protection Act, 2023*.',
    ]],
  ]},
];
