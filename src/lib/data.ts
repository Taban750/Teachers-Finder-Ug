/* ─────────────────────────────────────────────────────────────
   Online Teacher Finder UG — domain data & seed dataset
   ───────────────────────────────────────────────────────────── */

export type Level = 'nursery' | 'primary' | 'secondary' | 'technical' | 'vocational' | 'tertiary' | 'university';
export type Region = 'Central' | 'Eastern' | 'Northern' | 'Western';
export type TeachMode = 'In-person' | 'Online' | 'Both';
export type AvailStatus = 'available' | 'open' | 'unavailable';
export type EduRole = 'teacher' | 'private_tutor' | 'intern_volunteer' | 'lecturer' | 'student_parent' | 'employer';

export interface Teacher {
  id: string;
  name: string;
  role: 'teacher' | 'private_tutor' | 'intern_volunteer' | 'lecturer';
  level: Level;
  title: string;
  subjects: string[];
  district: string;
  region: Region;
  experience: number;
  mode: TeachMode;
  status: AvailStatus;
  rating: number;
  reviews: number;
  completeness: number;
  verified: boolean;
  boostedUntil: string | null;
  lastActiveDays: number;
  currentSchool?: string;
  bio: string;
  qualifications: string[];
  languages: string[];
  email: string;
  phone: string;
  joined: number;
  hue: number;
  school?: string;
}

export const LEVEL_META: Record<Level, { label: string; short: string; blurb: string; image: string; accent: string }> = {
  nursery: {
    label: 'Nursery & Early Childhood',
    short: 'Nursery',
    blurb: 'Baby class to top class — qualified ECCE teachers for ages 2–5.',
    image: '/images/nursery.jpg',
    accent: '#e2703a',
  },
  primary: {
    label: 'Primary (P1–P7)',
    short: 'Primary',
    blurb: 'P1–P7 teachers for English, Mathematics, Science, SST and more.',
    image: '/images/primary-school.jpg',
    accent: '#1f9d63',
  },
  secondary: {
    label: 'Secondary (O & A Level)',
    short: 'Secondary',
    blurb: 'O-Level and A-Level teachers for sciences, arts, languages and business.',
    image: '/images/secondary.jpg',
    accent: '#3a6ee2',
  },
  technical: {
    label: 'Technical Institutions',
    short: 'Technical',
    blurb: 'Technical instructors for engineering, construction and applied technology.',
    image: '/images/secondary.jpg',
    accent: '#397a98',
  },
  vocational: {
    label: 'Vocational Institutions (VOCs)',
    short: 'VOCs',
    blurb: 'Vocational trainers for trades, hospitality and practical skills.',
    image: '/images/primary-school.jpg',
    accent: '#b36a32',
  },
  tertiary: {
    label: 'Tertiary Colleges',
    short: 'Tertiary',
    blurb: 'Tutors and lecturers at non-university colleges and institutes.',
    image: '/images/university.jpg',
    accent: '#397c69',
  },
  university: {
    label: 'Universities',
    short: 'University',
    blurb: 'Lecturers and tutorial assistants at universities.',
    image: '/images/university.jpg',
    accent: '#8b3ae2',
  },
};

export const REGIONS: Record<Region, string[]> = {
  Central: ['Kampala', 'Wakiso', 'Mukono', 'Mpigi', 'Masaka', 'Luwero', 'Mityana', 'Kayunga', 'Nakasongola', 'Kyotera', 'Buikwe', 'Kalangala', 'Sembabule', 'Lwengo'],
  Eastern: ['Jinja', 'Iganga', 'Tororo', 'Mbale', 'Soroti', 'Busia', 'Pallisa', 'Kapchorwa', 'Bugiri', 'Kamuli', 'Kumi', 'Bukedea', 'Namutumba', 'Mayuge'],
  Northern: ['Gulu', 'Lira', 'Kitgum', 'Arua', 'Adjumani', 'Apac', 'Moroto', 'Nebbi', 'Moyo', 'Oyam', 'Nakapiripirit', 'Kotido', 'Yumbe', 'Dokolo'],
  Western: ['Mbarara', 'Hoima', 'Masindi', 'Fort Portal', 'Kabarole', 'Kasese', 'Hoima City', 'Kabale', 'Kisoro', 'Rukungiri', 'Bushenyi', 'Kyenjojo', 'Bundibugyo', 'Ntungamo', 'Kibaale'],
};
export const ALL_DISTRICTS = Object.entries(REGIONS).flatMap(([region, ds]) =>
  ds.map((d) => ({ district: d, region: region as Region }))
);
export const DISTRICT_REGION: Record<string, Region> = Object.fromEntries(
  ALL_DISTRICTS.map(({ district, region }) => [district, region])
);

export const SUBJECTS: Record<Level, string[]> = {
  nursery: ['Early Literacy', 'Numeracy', 'Music & Movement', 'Creative Art', 'Hygiene & Health', 'Storytelling', 'Social Skills', 'Outdoor Play', 'Religious Education'],
  primary: ['English', 'Mathematics', 'Science & Technology', 'Social Studies', 'Religious Education', 'Local Language (Luganda/Runyankole)', 'Arts & Crafts', 'Agriculture', 'Literacy I', 'Health Education'],
  secondary: ['Mathematics', 'English Language', 'Biology', 'Chemistry', 'Physics', 'Geography', 'History', 'Economics', 'Entrepreneurship', 'Literature in English', 'Agriculture', 'Computer Studies', 'Physical Education', 'Subsidiary Mathematics', 'French', 'Fine Art'],
  technical: ['Electrical Engineering', 'Mechanical Engineering', 'Civil Engineering', 'Building Construction', 'Welding', 'Automotive Engineering', 'Computer Systems', 'Surveying'],
  vocational: ['Carpentry', 'Plumbing', 'Tailoring & Fashion', 'Cosmetology', 'Catering & Hospitality', 'Hairdressing', 'Motor Vehicle Repair', 'Agricultural Skills'],
  tertiary: ['Teacher Education', 'Nursing & Midwifery', 'Business Administration', 'Accounting & Finance', 'Information Technology', 'Public Administration', 'Agriculture'],
  university: ['Business & Entrepreneurship', 'Accounting & Finance', 'Law', 'Nursing & Midwifery', 'Education (B.Ed)', 'Computer Science & IT', 'Engineering', 'Public Administration', 'Economics', 'Agriculture & Vet', 'Mass Communication', 'Medicine & Surgery'],
};

const d = (daysFromNow: number) => new Date(Date.now() + daysFromNow * 864e5).toISOString();

export const SEED_TEACHERS: Teacher[] = [
  // ── Nursery ──────────────────────────────────────────────
  { id: 't-001', name: 'Sarah Namuli', role: 'teacher', level: 'nursery', title: 'Lead ECCE Teacher · Baby to Top Class', subjects: ['Early Literacy', 'Numeracy', 'Storytelling', 'Music & Movement'], district: 'Kampala', region: 'Central', experience: 8, mode: 'In-person', status: 'available', rating: 4.9, reviews: 87, completeness: 96, verified: true, boostedUntil: d(11), lastActiveDays: 0, currentSchool: 'Bright Horizons Nursery, Ntinda', bio: 'Passionate early-years educator with a Montessori diploma and 8 years nurturing Kampala preschools. Specialises in phonics-based literacy and play-led numeracy for children aged 2–5.', qualifications: ['Diploma in Early Childhood Care & Education — Kyambogo University', 'Certificate in Montessori Methodology'], languages: ['English', 'Luganda'], email: 's.namuli@mail.com', phone: '+256 772 410 392', joined: 2018, hue: 340, school: 'Bright Horizons Nursery, Ntinda' },
  { id: 't-002', name: 'Prossy Achieng', role: 'private_tutor', level: 'nursery', title: 'Private ECD Tutor · Home Visits & Online', subjects: ['Early Literacy', 'Numeracy', 'Hygiene & Health'], district: 'Mukono', region: 'Central', experience: 4, mode: 'Both', status: 'available', rating: 4.7, reviews: 34, completeness: 88, verified: true, boostedUntil: null, lastActiveDays: 1, currentSchool: 'Home-based practice, Mukono', bio: 'Home-based nursery tutor helping foundation learners master reading readiness and number sense before P1. Patient, play-centred approach with weekly parent progress notes.', qualifications: ['Bachelor of Early Childhood Education — Makerere University'], languages: ['English', 'Luganda', 'Lusoga'], email: 'p.achieng@mail.com', phone: '+256 701 882 114', joined: 2021, hue: 20 },
  { id: 't-003', name: 'Ruth Chemutai', role: 'teacher', level: 'nursery', title: 'Nursery Teacher · Top Class', subjects: ['Music & Movement', 'Creative Art', 'Social Skills', 'Religious Education'], district: 'Mbale', region: 'Eastern', experience: 6, mode: 'In-person', status: 'open', rating: 4.5, reviews: 29, completeness: 74, verified: false, boostedUntil: null, lastActiveDays: 3, currentSchool: 'Top Class, Mbale City', bio: 'Creative top-class teacher from Mbale City with a talent for drama, rhyme and movement. Strong Christian values background, references available from two church-founded schools.', qualifications: ['Diploma in Teacher Education (ECD) — ITE Mbale'], languages: ['English', 'Lumasaaba', 'Ateso'], email: 'r.chemutai@mail.com', phone: '+256 755 231 908', joined: 2019, hue: 95 },
  { id: 't-004', name: 'Immaculate Acan', role: 'intern_volunteer', level: 'nursery', title: 'ECD Intern · Looking for Placement', subjects: ['Outdoor Play', 'Storytelling', 'Creative Art'], district: 'Gulu', region: 'Northern', experience: 1, mode: 'In-person', status: 'available', rating: 4.2, reviews: 6, completeness: 61, verified: true, boostedUntil: null, lastActiveDays: 0, currentSchool: 'Seeking placement · Gulu', bio: 'Recent Makerere ECD graduate seeking internship placement in Gulu or Lira. Energy for outdoor learning, story circles and locally-made learning aids.', qualifications: ['Bachelor of Early Childhood Education — Makerere University (2025)'], languages: ['English', 'Acholi', 'Lango'], email: 'i.acan@mail.com', phone: '+256 782 664 507', joined: 2025, hue: 275 },

  // ── Primary ──────────────────────────────────────────────
  { id: 't-005', name: 'David Okello', role: 'teacher', level: 'primary', title: 'Senior Primary Teacher · P5–P7 Candidates', subjects: ['Mathematics', 'Science & Technology', 'Literacy I'], district: 'Wakiso', region: 'Central', experience: 11, mode: 'Both', status: 'available', rating: 4.9, reviews: 112, completeness: 98, verified: true, boostedUntil: d(21), lastActiveDays: 0, currentSchool: 'St. Mary\'s Combined, Namirembe', bio: 'National Assessment top-performing teacher — 14 learners under my care sat PLE aggregate 4 or better in the last 3 years. Champion of activity-based science with locally available materials.', qualifications: ['Bachelor of Education (Primary) — Kyambogo University', 'Postgraduate Diploma in Educational Planning — Ndejje University'], languages: ['English', 'Luganda'], email: 'd.okello@mail.com', phone: '+256 774 902 331', joined: 2014, hue: 215, school: 'St. Mary\'s Combined, Namirembe' },
  { id: 't-006', name: 'Lilian Nakato', role: 'teacher', level: 'primary', title: 'Primary Teacher · Lower Primary Specialist', subjects: ['English', 'Mathematics', 'Health Education'], district: 'Masaka', region: 'Central', experience: 7, mode: 'In-person', status: 'open', rating: 4.6, reviews: 58, completeness: 84, verified: true, boostedUntil: null, lastActiveDays: 2, currentSchool: 'Lower Primary, Masaka', bio: 'Warm lower-primary teacher (P1–P4) with phonics and numeracy intervention experience. Trains young readers using the New Uganda School Curriculum thematic approach.', qualifications: ['Diploma in Primary Teacher Education — Nkozi National Teachers College'], languages: ['English', 'Luganda', 'Runyankole'], email: 'l.nakato@mail.com', phone: '+256 703 118 445', joined: 2018, hue: 160 },
  { id: 't-007', name: 'Joseph Mugisha', role: 'teacher', level: 'primary', title: 'Primary Teacher · Upper Primary', subjects: ['Science & Technology', 'Social Studies', 'Religious Education'], district: 'Mbarara', region: 'Western', experience: 9, mode: 'In-person', status: 'available', rating: 4.8, reviews: 71, completeness: 91, verified: true, boostedUntil: null, lastActiveDays: 1, currentSchool: 'Geography & Agriculture, Masaka', bio: 'Upper primary science and SST teacher in Mbarara. Known for practical demonstrations, school gardens and an infectious wonder for the natural world. Former PLE marking panel member.', qualifications: ['Bachelor of Education (Primary) — Mbarara University of Science & Technology'], languages: ['English', 'Runyankole', 'Rukiga'], email: 'j.mugisha@mail.com', phone: '+256 775 349 220', joined: 2016, hue: 30 },
  { id: 't-008', name: 'Mariam Nakirya', role: 'private_tutor', level: 'primary', title: 'Private Tutor · PLE Crash Coaching', subjects: ['Mathematics', 'English', 'Science & Technology'], district: 'Kampala', region: 'Central', experience: 5, mode: 'Online', status: 'available', rating: 4.8, reviews: 93, completeness: 90, verified: true, boostedUntil: d(6), lastActiveDays: 0, currentSchool: 'Online PLE coaching, Kampala', bio: 'Online PLE crash-course specialist. Weekend small-group boot camps (max 6 learners) covering past papers, time management and exam technique. 93 reviews, 4.8 average.', qualifications: ['Bachelor of Science with Education — Makerere University'], languages: ['English', 'Luganda'], email: 'm.nakirya@mail.com', phone: '+256 789 556 013', joined: 2020, hue: 0 },
  { id: 't-009', name: 'Pauline Auma', role: 'private_tutor', level: 'primary', title: 'Home Tutor · P1–P7 Remedial', subjects: ['English', 'Mathematics', 'Arts & Crafts'], district: 'Jinja', region: 'Eastern', experience: 3, mode: 'Both', status: 'open', rating: 4.4, reviews: 19, completeness: 68, verified: false, boostedUntil: null, lastActiveDays: 6, currentSchool: 'Home tutor, Jinja', bio: 'Jinja-based remedial tutor for struggling readers and mathematicians. Patient one-on-one home sessions in Jinja Municipality, Mpumudde and Budhumbuli.', qualifications: ['Diploma in Primary Teacher Education — NTC Kaliro'], languages: ['English', 'Lusoga', 'Luganda'], email: 'p.auma@mail.com', phone: '+256 760 812 677', joined: 2022, hue: 55 },
  { id: 't-010', name: 'Kenneth Lubega', role: 'intern_volunteer', level: 'primary', title: 'Primary Intern · Rural Placement', subjects: ['Agriculture', 'Social Studies', 'Local Language (Luganda/Runyankole)'], district: 'Kayunga', region: 'Central', experience: 1, mode: 'In-person', status: 'available', rating: 4.0, reviews: 4, completeness: 55, verified: true, boostedUntil: null, lastActiveDays: 4, currentSchool: 'History & SST intern · Soroti', bio: 'Agriculture and SST intern eager to serve rural schools. Practical school-garden projects, soil science demos and community outreach interest.', qualifications: ['Diploma in Primary Teacher Education — NTC Kakoba (2025)'], languages: ['English', 'Luganda'], email: 'k.lubega@mail.com', phone: '+256 788 204 519', joined: 2025, hue: 130 },

  // ── Secondary ────────────────────────────────────────────
  { id: 't-011', name: 'Moses Kato', role: 'teacher', level: 'secondary', title: 'Physics & Mathematics · A-Level Specialist', subjects: ['Physics', 'Mathematics', 'Subsidiary Mathematics'], district: 'Kampala', region: 'Central', experience: 13, mode: 'Both', status: 'available', rating: 4.9, reviews: 128, completeness: 97, verified: true, boostedUntil: d(14), lastActiveDays: 0, currentSchool: 'Greenhill Academy, Kampala', bio: 'A-Level physics and mathematics teacher with 13 years producing first grades. Former UNEB chief examiner for Physics. Runs a Saturday problem-clinic at Makerere Innovation Hub.', qualifications: ['Master of Education — Makerere University', 'Bachelor of Science with Education (Physics/Maths) — Makerere University'], languages: ['English', 'Luganda'], email: 'm.kato@mail.com', phone: '+256 772 663 480', joined: 2012, hue: 230, school: 'Greenhill Academy, Kampala' },
  { id: 't-012', name: 'Ritah Nabukenya', role: 'teacher', level: 'secondary', title: 'Biology & Chemistry · Sciences', subjects: ['Biology', 'Chemistry'], district: 'Wakiso', region: 'Central', experience: 8, mode: 'In-person', status: 'available', rating: 4.7, reviews: 84, completeness: 89, verified: true, boostedUntil: null, lastActiveDays: 1, currentSchool: 'Sciences, Wakiso', bio: 'Science teacher with a laboratory-first philosophy. Builds improvised practical kits from market materials so every learner touches real apparatus. Completed 5 UNEB marking seasons.', qualifications: ['Bachelor of Science with Education (Biology/Chemistry) — Makerere University'], languages: ['English', 'Luganda'], email: 'r.nabukenya@mail.com', phone: '+256 701 447 829', joined: 2017, hue: 320 },
  { id: 't-013', name: 'Ibrahim Ssentongo', role: 'teacher', level: 'secondary', title: 'Economics & Entrepreneurship', subjects: ['Economics', 'Entrepreneurship', 'History'], district: 'Mukono', region: 'Central', experience: 10, mode: 'In-person', status: 'open', rating: 4.6, reviews: 66, completeness: 85, verified: true, boostedUntil: null, lastActiveDays: 2, currentSchool: 'Economics & Entrepreneurship, Mukono', bio: 'Economics and entrepreneurship teacher connecting the syllabus to Owino Market reality. Learners run term-long micro-enterprises — two cohorts pitched at the Uganda Youth Expo.', qualifications: ['Bachelor of Arts with Education (Economics/History) — Kyambogo University', 'Certificate in Entrepreneurship Education'], languages: ['English', 'Luganda'], email: 'i.ssentongo@mail.com', phone: '+256 774 118 390', joined: 2015, hue: 15 },
  { id: 't-014', name: 'Grace Atim', role: 'teacher', level: 'secondary', title: 'English & Literature · Arts Stream', subjects: ['English Language', 'Literature in English', 'French'], district: 'Lira', region: 'Northern', experience: 6, mode: 'Both', status: 'available', rating: 4.5, reviews: 47, completeness: 78, verified: true, boostedUntil: d(4), lastActiveDays: 0, currentSchool: 'Arts Stream, Lira', bio: 'Literature and language teacher devoted to African writers — NoViolet Bulawayo to David Rubadiri. Debate-club patron, poetry-slam founder. Fluent in French (DELF B2).', qualifications: ['Bachelor of Arts with Education (English/French) — Gulu University'], languages: ['English', 'Lango', 'French'], email: 'g.atim@mail.com', phone: '+256 788 935 122', joined: 2019, hue: 280 },
  { id: 't-015', name: 'Patrick Wasswa', role: 'lecturer', level: 'secondary', title: 'Computer Studies & ICT', subjects: ['Computer Studies', 'Mathematics', 'Physics'], district: 'Jinja', region: 'Eastern', experience: 5, mode: 'Online', status: 'available', rating: 4.4, reviews: 38, completeness: 72, verified: false, boostedUntil: null, lastActiveDays: 5, currentSchool: 'Computer Studies, Jinja', bio: 'Computer studies teacher helping O-Level learners pass UNEB ICT practical papers. Python-for-teens club every Saturday online. Laptop improvisation tricks for low-resource labs.', qualifications: ['Bachelor of Science with Education (Computer Science) — Busitema University'], languages: ['English', 'Luganda', 'Lusoga'], email: 'p.wasswa@mail.com', phone: '+256 703 581 264', joined: 2020, hue: 190 },
  { id: 't-016', name: 'Sophia Nabirye', role: 'private_tutor', level: 'secondary', title: 'UACE Chemistry Coach · A-Level', subjects: ['Chemistry', 'Biology'], district: 'Kampala', region: 'Central', experience: 7, mode: 'Both', status: 'available', rating: 4.8, reviews: 102, completeness: 93, verified: true, boostedUntil: d(9), lastActiveDays: 0, currentSchool: 'UACE Chemistry coaching, Ntinda', bio: 'A-Level chemistry specialist with 102 reviews. Term-time evening online classes + Saturday boot camps at Ntinda. Mechanisms, organic synthesis drills and past-paper marathons.', qualifications: ['Master of Science (Chemistry) — Makerere University', 'Bachelor of Science with Education — Kyambogo University'], languages: ['English', 'Luganda'], email: 's.nabirye@mail.com', phone: '+256 759 402 817', joined: 2018, hue: 345 },
  { id: 't-017', name: 'Derrick Nsajja', role: 'teacher', level: 'secondary', title: 'Mathematics · O & A Level', subjects: ['Mathematics', 'Geography', 'Subsidiary Mathematics'], district: 'Mpigi', region: 'Central', experience: 12, mode: 'In-person', status: 'unavailable', rating: 4.9, reviews: 117, completeness: 95, verified: true, boostedUntil: null, lastActiveDays: 20, currentSchool: 'Appointed · Entebbe (reference only)', bio: 'O & A-level mathematics teacher (currently appointed at a private school in Entebbe). Profile kept public for reference and former learners\' recommendations.', qualifications: ['Master of Education (Mathematics) — Kyambogo University', 'BSc. Education — Makerere University'], languages: ['English', 'Luganda'], email: 'd.nsajja@mail.com', phone: '+256 772 090 348', joined: 2013, hue: 245 },
  { id: 't-018', name: 'Raymond Opio', role: 'intern_volunteer', level: 'secondary', title: 'Sciences Intern · Physics & Biology', subjects: ['Physics', 'Biology', 'Agriculture'], district: 'Arua', region: 'Northern', experience: 1, mode: 'In-person', status: 'available', rating: 4.3, reviews: 8, completeness: 63, verified: true, boostedUntil: null, lastActiveDays: 1, currentSchool: 'History & SST intern · Soroti', bio: 'New Muni University BSc Education graduate seeking science teaching placement in West Nile. Lab safety, practical preparation and learner mentoring.', qualifications: ['Bachelor of Science with Education (Physics/Agriculture) — Muni University (2025)'], languages: ['English', 'Lugbara', 'Alur'], email: 'r.opio@mail.com', phone: '+256 760 775 491', joined: 2025, hue: 85 },
  { id: 't-019', name: 'Hassan Mugerwa', role: 'teacher', level: 'secondary', title: 'Geography & Agriculture', subjects: ['Geography', 'Agriculture', 'Entrepreneurship'], district: 'Masaka', region: 'Central', experience: 9, mode: 'In-person', status: 'open', rating: 4.5, reviews: 52, completeness: 81, verified: false, boostedUntil: null, lastActiveDays: 3, currentSchool: 'Geography & Agriculture, Masaka', bio: 'Geography and agriculture teacher — field trips to Lake Victoria shore and estate farms. Learners maintain meteorological stations and market gardens.', qualifications: ['Bachelor of Arts with Education (Geography/Agriculture) — Ndejje University'], languages: ['English', 'Luganda'], email: 'h.mugerwa@mail.com', phone: '+256 701 664 208', joined: 2016, hue: 75 },

  // ── University ────────────────────────────────────────────
  { id: 't-020', name: 'Dr. Julius Musinguzi', role: 'lecturer', level: 'university', title: 'Senior Lecturer · Business & Finance', subjects: ['Business & Entrepreneurship', 'Accounting & Finance', 'Economics'], district: 'Kampala', region: 'Central', experience: 15, mode: 'Both', status: 'open', rating: 4.9, reviews: 76, completeness: 97, verified: true, boostedUntil: d(17), lastActiveDays: 0, currentSchool: 'Makerere University Business School', bio: 'Senior lecturer in business and finance, PhD Makerere, published in Ugandan journals of economics. Guest lectures, thesis supervision and curriculum design for universities and business schools across the country.', qualifications: ['PhD Economics (Applied) — Makerere University', 'MSc Accounting — Makerere University', 'BCom Accounting — Makerere University'], languages: ['English', 'Runyankole'], email: 'j.musinguzi@mail.com', phone: '+256 772 818 640', joined: 2010, hue: 200, school: 'Makerere University Business School' },
  { id: 't-021', name: 'Dr. Esther Asiimwe', role: 'lecturer', level: 'university', title: 'Lecturer · Nursing & Midwifery', subjects: ['Nursing & Midwifery', 'Medicine & Surgery'], district: 'Mbarara', region: 'Western', experience: 12, mode: 'In-person', status: 'available', rating: 4.8, reviews: 88, completeness: 94, verified: true, boostedUntil: null, lastActiveDays: 1, currentSchool: 'Mbarara University of Science & Technology', bio: 'Senior nursing lecturer and registered midwife — Mbarara University of Science and Technology. Clinical supervision, OSCE examination and competency-based curriculum design.', qualifications: ['PhD Nursing Science — Karolinska Institutet (Sweden)', 'MSc Nursing — Makerere University', 'Registered Midwife, ANENT'], languages: ['English', 'Runyankole', 'Luganda'], email: 'e.asiimwe@mail.com', phone: '+256 774 501 873', joined: 2013, hue: 350 },
  { id: 't-022', name: 'Brian Ouma', role: 'lecturer', level: 'university', title: 'Tutorial Assistant · Computer Science & IT', subjects: ['Computer Science & IT', 'Engineering'], district: 'Kampala', region: 'Central', experience: 3, mode: 'Both', status: 'available', rating: 4.4, reviews: 21, completeness: 70, verified: true, boostedUntil: null, lastActiveDays: 0, currentSchool: 'Tutorial Assistant · Kampala', bio: 'Graduate TA in computer science — Python, data structures, web development. Mentors undergraduate capstone projects and runs a weekend code-dojo for secondary students transitioning to university.', qualifications: ['MSc Computer Science (ongoing) — Makerere University', 'BSc Computer Science — Makerere University'], languages: ['English', 'Samia', 'Luganda'], email: 'b.ouma@mail.com', phone: '+256 789 331 506', joined: 2023, hue: 170 },
  { id: 't-023', name: 'Diane Kyomuhendo', role: 'lecturer', level: 'university', title: 'Lecturer · Public Administration & Law', subjects: ['Public Administration', 'Law', 'Mass Communication'], district: 'Fort Portal', region: 'Western', experience: 9, mode: 'In-person', status: 'open', rating: 4.6, reviews: 54, completeness: 87, verified: true, boostedUntil: d(8), lastActiveDays: 2, currentSchool: 'UCU Mukono campus (externally attached)', bio: 'Law and public administration lecturer — Uganda Christian University, Mukono campus (externally attached). Practical governance clinics, moot court coaching and research supervision.', qualifications: ['LLM Public International Law — University of Dar es Salaam', 'LLB — Uganda Christian University'], languages: ['English', 'Runyoro', 'Luganda'], email: 'd.kyomuhendo@mail.com', phone: '+256 755 482 931', joined: 2016, hue: 295 },
  { id: 't-024', name: 'Joan Tumwesigye', role: 'lecturer', level: 'university', title: 'Lecturer · Education & Curriculum', subjects: ['Education (B.Ed)', 'Public Administration'], district: 'Ntungamo', region: 'Western', experience: 11, mode: 'Online', status: 'available', rating: 4.7, reviews: 63, completeness: 90, verified: true, boostedUntil: null, lastActiveDays: 1, currentSchool: 'Online B.Ed supervision, Western Uganda', bio: 'Teacher educator and curriculum specialist. Designs school-improvement programmes and CPD for primary and secondary teachers across western Uganda. Online B.Ed supervision.', qualifications: ['PhD Education Leadership — Kyambogo University (thesis stage)', 'MEd Curriculum Studies — Makerere University'], languages: ['English', 'Runyankole', 'Rukiga'], email: 'j.tumwesigye@mail.com', phone: '+256 703 209 714', joined: 2014, hue: 25 },

  // ── Extra spread ─────────────────────────────────────────
  { id: 't-025', name: 'Godfrey Semakula', role: 'teacher', level: 'primary', title: 'Head Teacher · P1–P7 Leadership', subjects: ['Mathematics', 'Social Studies', 'Religious Education'], district: 'Luwero', region: 'Central', experience: 16, mode: 'In-person', status: 'open', rating: 4.8, reviews: 91, completeness: 92, verified: true, boostedUntil: null, lastActiveDays: 2, currentSchool: 'Head Teacher · Luwero', bio: 'Serving head teacher, 16 years across two Luwero primary schools. Specialises in instructional leadership, PLE results recovery programmes and teacher mentoring.', qualifications: ['Master of Education Administration — Kyambogo University', 'Diploma in Primary Education — NTC Kakoba'], languages: ['English', 'Luganda'], email: 'g.semakula@mail.com', phone: '+256 772 554 680', joined: 2009, hue: 105 },
  { id: 't-026', name: 'Faith Nakanwagi', role: 'private_tutor', level: 'secondary', title: 'O-Level Maths & Physics Tutor', subjects: ['Mathematics', 'Physics', 'Chemistry'], district: 'Wakiso', region: 'Central', experience: 4, mode: 'Online', status: 'available', rating: 4.6, reviews: 44, completeness: 77, verified: true, boostedUntil: d(5), lastActiveDays: 0, currentSchool: 'Online O-Level sciences, Wakiso', bio: 'Online-only O-level sciences tutor — evenings and weekends. Whiteboard-first teaching, recorded recap videos after every session. Popular with Entebbe–Kampala commuter families.', qualifications: ['Bachelor of Science with Education (Physics/Math) — Kyambogo University'], languages: ['English', 'Luganda'], email: 'f.nakanwagi@mail.com', phone: '+256 782 913 265', joined: 2021, hue: 315 },
  { id: 't-027', name: 'Adam Kinene', role: 'intern_volunteer', level: 'secondary', title: 'History & SST Intern', subjects: ['History', 'Social Studies', 'Entrepreneurship'], district: 'Soroti', region: 'Eastern', experience: 1, mode: 'In-person', status: 'open', rating: 4.1, reviews: 5, completeness: 52, verified: false, boostedUntil: null, lastActiveDays: 8, currentSchool: 'History & SST intern · Soroti', bio: 'Bukedi intern seeking history or SST placement for term 3. Strong storytelling style — mock-UNEB classes and model UN club experience at university.', qualifications: ['BA Education (History/Religious Ed) — Kyambogo University (2025)'], languages: ['English', 'Ateso', 'Lumasaaba'], email: 'a.kinene@mail.com', phone: '+256 760 348 972', joined: 2025, hue: 145 },
  { id: 't-028', name: 'Ivan Muwanguzi', role: 'teacher', level: 'nursery', title: 'ECD Teacher · Inclusive Classrooms', subjects: ['Early Literacy', 'Numeracy', 'Social Skills'], district: 'Wakiso', region: 'Central', experience: 5, mode: 'In-person', status: 'available', rating: 4.5, reviews: 37, completeness: 79, verified: true, boostedUntil: null, lastActiveDays: 2, currentSchool: 'Inclusive ECD, Wakiso', bio: 'Early-years teacher with extra training in inclusive classrooms — supporting children with autism and speech delays using TEACCH-style visual schedules and sensory play.', qualifications: ['Diploma in ECD — Kyambogo University', 'Certificate in Inclusive Education — Kyambogo University'], languages: ['English', 'Luganda'], email: 'i.muwanguzi@mail.com', phone: '+256 701 237 589', joined: 2020, hue: 60 },
];

// Separate demonstration profiles for the post-secondary categories.
SEED_TEACHERS.push(
  { ...SEED_TEACHERS[0], id: 't-029', name: 'Alex Byaruhanga', role: 'teacher',
    level: 'technical', title: 'Technical Instructor', subjects: ['Electrical Engineering', 'Building Construction'],
    district: 'Kampala', school: undefined, currentSchool: undefined, qualifications: [], languages: ['English'],
    phone: '+256 700 000 029', email: 'alex.technical@example.com', boostedUntil: d(7), bio: 'Technical instructor for practical engineering courses.' },
  { ...SEED_TEACHERS[0], id: 't-030', name: 'Beatrice Akello', role: 'teacher',
    level: 'vocational', title: 'Vocational Trainer', subjects: ['Tailoring & Fashion', 'Cosmetology'],
    district: 'Gulu', region: 'Northern', school: undefined, currentSchool: undefined, qualifications: [], languages: ['English'],
    phone: '+256 700 000 030', email: 'beatrice.voc@example.com', boostedUntil: null, bio: 'Trainer in practical vocational skills.' },
  { ...SEED_TEACHERS[0], id: 't-031', name: 'Daniel Kiyingi', role: 'lecturer',
    level: 'tertiary', title: 'College Lecturer', subjects: ['Teacher Education', 'Business Administration'],
    district: 'Wakiso', school: undefined, currentSchool: undefined, qualifications: [], languages: ['English'],
    phone: '+256 700 000 031', email: 'daniel.college@example.com', boostedUntil: null, bio: 'College lecturer in teacher education.' },
);

/* ── Ranking engine ─────────────────────────── */
function isBoostedAt(t: Teacher, now: number): boolean {
  return !!t.boostedUntil && new Date(t.boostedUntil).getTime() > now;
}
export function isBoosted(t: Teacher): boolean {
  return isBoostedAt(t, Date.now());
}
export function rankScore(t: Teacher, now = Date.now()): number {
  let score = 0;
  if (isBoostedAt(t, now)) score += 1000;
  score += t.status === 'available' ? 240 : t.status === 'open' ? 130 : 0;
  score += t.completeness * 1.6;
  score += t.rating * 34;
  score += t.reviews * 0.35;
  score += Math.max(0, 40 - t.lastActiveDays * 4);
  return Math.round(score);
}
export type TeacherSort = 'rank' | 'rating' | 'experience' | 'reviews' | 'newest';

// Paid placement takes precedence within the already-filtered category.
export function rankTeachers(list: Teacher[], sort: TeacherSort = 'rank', now = Date.now()): Teacher[] {
  const compare = (a: Teacher, b: Teacher) => {
    switch (sort) {
      case 'rating': return b.rating - a.rating || b.reviews - a.reviews;
      case 'experience': return b.experience - a.experience;
      case 'reviews': return b.reviews - a.reviews;
      case 'newest': return a.lastActiveDays - b.lastActiveDays;
      default: return rankScore(b, now) - rankScore(a, now);
    }
  };
  return [...list].sort((a, b) =>
    Number(isBoostedAt(b, now)) - Number(isBoostedAt(a, now)) ||
    compare(a, b) || a.id.localeCompare(b.id)
  );
}

export function isLevel(value: string | null): value is Level {
  return value !== null && Object.prototype.hasOwnProperty.call(LEVEL_META, value);
}
export function roleLabel(r: Teacher['role']): string {
  switch (r) {
    case 'teacher': return 'Teacher';
    case 'private_tutor': return 'Private Tutor';
    case 'intern_volunteer': return 'Intern / Volunteer';
    case 'lecturer': return 'Lecturer';
  }
}
export function statusMeta(s: AvailStatus): { label: string; dot: string; cls: string } {
  if (s === 'available') return { label: 'Available now', dot: '#1f9d63', cls: 'text-emerald-700 dark:text-emerald-400 bg-emerald-500/10 border-emerald-600/30' };
  if (s === 'open') return { label: 'Open to offers', dot: '#d99a1f', cls: 'text-amber-700 dark:text-amber-400 bg-amber-500/10 border-amber-600/30' };
  return { label: 'Not seeking', dot: '#a3a39a', cls: 'text-stone-500 bg-stone-400/10 border-stone-400/30' };
}
export const fmtUGX = (amount: number) => `UGX ${Math.round(amount).toLocaleString('en-UG')}`;

/* ── Boost packages ─────────────────────────────────────────── */
export interface BoostPackage { id: string; name: string; days: number; price: number; tagline: string; reach: string }
export const BOOST_PACKAGES: BoostPackage[] = [
  { id: 'boost-7', name: 'Spotlight · 7 days', days: 7, price: 11100, tagline: 'Top of search for one week', reach: '~2,400 extra profile views' },
  { id: 'boost-30', name: 'Momentum · 30 days', days: 30, price: 37000, tagline: 'A full month at the top', reach: '~11,000 extra profile views' },
  { id: 'boost-90', name: 'Term Pass · 90 days', days: 90, price: 92500, tagline: 'One school term in the spotlight', reach: '~36,000 extra profile views' },
];

/* ── Seed payments (admin) ──────────────────────────────────── */
export interface PaymentRow { id: string; date: string; user: string; purpose: string; amount: number; method: string; status: 'success' | 'pending' | 'refunded' | 'failed' }
export const SEED_PAYMENTS: PaymentRow[] = [
  { id: 'TXN-90417', date: '2026-10-28 09:12', user: 'Sarah Namuli (t-001)', purpose: 'Visibility boost · 30 days', amount: 37000, method: 'MTN MoMo', status: 'success' },
  { id: 'TXN-90416', date: '2026-10-28 08:47', user: 'Greenhill Academy (emp-114)', purpose: 'Contact unlock · Moses Kato', amount: 10000, method: 'Airtel Money', status: 'success' },
  { id: 'TXN-90415', date: '2026-10-27 22:03', user: 'Grace Atim (t-014)', purpose: 'Visibility boost · 7 days', amount: 11100, method: 'Visa •• 4412', status: 'success' },
  { id: 'TXN-90414', date: '2026-10-27 18:31', user: 'Maureen Asiimwe (new signup)', purpose: 'Registration · Private Tutor', amount: 10000, method: 'MTN MoMo', status: 'success' },
  { id: 'TXN-90413', date: '2026-10-27 15:19', user: 'Kawempe Christian School (emp-098)', purpose: 'Contact unlock · David Okello', amount: 10000, method: 'MTN MoMo', status: 'success' },
  { id: 'TXN-90412', date: '2026-10-27 13:02', user: 'Patrick Wasswa (t-015)', purpose: 'Visibility boost · 7 days', amount: 11100, method: 'Airtel Money', status: 'failed' },
  { id: 'TXN-90411', date: '2026-10-27 11:44', user: 'Faith Nakanwagi (t-026)', purpose: 'Visibility boost · 7 days', amount: 11100, method: 'MTN MoMo', status: 'success' },
  { id: 'TXN-90410', date: '2026-10-26 19:28', user: 'St. Noa Covenant PS (emp-141)', purpose: 'Contact unlock · Lilian Nakato', amount: 10000, method: 'Visa •• 8834', status: 'success' },
  { id: 'TXN-90409', date: '2026-10-26 16:37', user: 'Judith Byamukama (new signup)', purpose: 'Registration · Teacher', amount: 10000, method: 'Airtel Money', status: 'success' },
  { id: 'TXN-90408', date: '2026-10-26 10:11', user: 'Bugolobi Parents (emp-152)', purpose: 'Contact unlock · Sarah Namuli', amount: 10000, method: 'MTN MoMo', status: 'refunded' },
  { id: 'TXN-90407', date: '2026-10-25 17:52', user: 'Sophia Nabirye (t-016)', purpose: 'Visibility boost · 30 days', amount: 37000, method: 'MTN MoMo', status: 'success' },
  { id: 'TXN-90406', date: '2026-10-25 09:14', user: 'Adego Primary (emp-077)', purpose: 'Contact unlock · Joseph Mugisha', amount: 10000, method: 'Airtel Money', status: 'success' },
  { id: 'TXN-90405', date: '2026-10-24 20:40', user: 'Hellen Namusoso (new signup)', purpose: 'Registration · Intern/Volunteer', amount: 10000, method: 'MTN MoMo', status: 'success' },
  { id: 'TXN-90404', date: '2026-10-24 14:03', user: 'Leo Agaba (emp-163)', purpose: 'Contact unlock · Dr. Julius Musinguzi', amount: 10000, method: 'Visa •• 1177', status: 'success' },
  { id: 'TXN-90403', date: '2026-10-23 11:26', user: 'Dr. Julius Musinguzi (t-020)', purpose: 'Visibility boost · 90 days', amount: 92500, method: 'MTN MoMo', status: 'success' },
];

/* ── Audit log seed ─────────────────────────────────────────── */
export interface AuditRow { id: string; ts: string; actor: string; action: string; target: string; ip: string }
export const SEED_AUDIT: AuditRow[] = [
  { id: 'a-1091', ts: '2026-10-28 09:12:04', actor: 'system', action: 'boost.activated', target: 't-001 · Spotlight 30d', ip: '—' },
  { id: 'a-1090', ts: '2026-10-28 08:47:33', actor: 'emp-114', action: 'contact.unlocked', target: 't-011', ip: '102.89.44.12' },
  { id: 'a-1089', ts: '2026-10-27 23:15:52', actor: 'super_admin', action: 'fee.updated', target: 'unlock_fee $4.00 → UGX 10,000', ip: '197.239.10.7' },
  { id: 'a-1088', ts: '2026-10-27 22:03:10', actor: 't-014', action: 'boost.purchased', target: 'boost-7 · TXN-90415', ip: '172.69.21.90' },
  { id: 'a-1087', ts: '2026-10-27 19:48:01', actor: 'admin', action: 'review.moderated', target: 'review #5562 flagged → approved', ip: '197.239.10.7' },
  { id: 'a-1086', ts: '2026-10-27 18:31:40', actor: 'new_user', action: 'auth.signup.completed', target: 'Maureen Asiimwe · private_tutor', ip: '102.132.7.44' },
  { id: 'a-1085', ts: '2026-10-27 15:19:12', actor: 'emp-098', action: 'contact.unlocked', target: 't-005', ip: '102.89.44.81' },
  { id: 'a-1084', ts: '2026-10-27 12:02:55', actor: 'super_admin', action: 'user.suspended', target: 'emp-077 · spam reports ×3', ip: '197.239.10.7' },
  { id: 'a-1083', ts: '2026-10-27 11:44:36', actor: 't-026', action: 'boost.purchased', target: 'boost-7 · TXN-90411', ip: '102.132.9.18' },
  { id: 'a-1082', ts: '2026-10-26 20:14:47', actor: 'system', action: 'recording.retention.purged', target: 'meeting mt-2071 (180+ days)', ip: '—' },
  { id: 'a-1081', ts: '2026-10-26 16:37:09', actor: 'new_user', action: 'auth.signup.pending_payment', target: 'Judith Byamukama · teacher', ip: '172.68.40.113' },
  { id: 'a-1080', ts: '2026-10-26 10:11:29', actor: 'emp-152', action: 'unlock.refunded', target: 'TXN-90408 · UGX 18,500', ip: '197.239.15.2' },
];

/* ── Meetings seed ──────────────────────────────────────────── */
export interface Meeting {
  id: string;
  teacherId: string;
  teacherName: string;
  withName: string;
  startsAt: string;
  durationMin: number;
  topic: string;
  status: 'proposed' | 'confirmed' | 'completed' | 'reviewed';
  consentGiven: boolean;
  recordingId?: string;
  participantEmail?: string;
  meetUrl?: string;
  meetingPaid?: boolean;
}
export const SEED_MEETINGS: Meeting[] = [
  { id: 'mt-3001', teacherId: 't-005', teacherName: 'David Okello', withName: 'You', startsAt: new Date(Date.now() + 2 * 864e5).toISOString(), durationMin: 30, topic: 'Interview · PLE Mathematics & Science position', status: 'confirmed', consentGiven: false },
  { id: 'mt-2988', teacherId: 't-016', teacherName: 'Sophia Nabirye', withName: 'You', startsAt: new Date(Date.now() + 5 * 864e5).toISOString(), durationMin: 45, topic: 'Interview · A-Level Chemistry boot camp', status: 'proposed', consentGiven: false },
  { id: 'mt-2071', teacherId: 't-001', teacherName: 'Sarah Namuli', withName: 'Greenhill Academy', startsAt: new Date(Date.now() - 12 * 864e5).toISOString(), durationMin: 30, topic: 'Trial lesson review · Literacy', status: 'completed', consentGiven: true, recordingId: 'REC-5562' },
];

/* ── FAQ ────────────────────────────────────────────────────── */
export const FAQS: { q: string; a: string }[] = [
  { q: 'How much does it cost to use Online Teacher Finder UG?', a: 'Registration costs a one-time UGX 10,000 per account. Browsing and searching teacher profiles is free. To reveal a teacher\'s phone number and email you pay a permanent contact-unlock fee of UGX 10,000 per educator — you keep that contact forever. Visibility boosts for teachers start at $3.' },
  { q: 'How are teachers verified?', a: 'Every educator submits a national ID, their academic certificates and two referee contacts. Our Kampala team verifies documents within 24–48 hours and awards the blue verified badge. Phone numbers are confirmed by OTP at signup, and all interviews happen on recorded in-platform calls.' },
  { q: 'Why can\'t I see a teacher\'s phone number directly?', a: 'Contact details are hidden by default to protect educators from spam and recruiter poaching. Once you pay the UGX 10,000 unlock fee for a profile, that contact is revealed permanently to your account — including on future visits.' },
  { q: 'Can I use the platform as a school, not an individual?', a: 'Yes. Schools, NGOs, tutoring centres and companies register as Employers. Employer accounts can unlock multiple contacts, manage vacancies, interview candidates on platform calls and keep a shortlist — all from one dashboard.' },
  { q: 'What payment methods are supported?', a: 'We accept MTN Mobile Money, Airtel Money, Visa, Mastercard and bank transfers via our Flutterwave integration. All fees are charged in US dollars and settled in Uganda shillings at the prevailing rate.' },
  { q: 'What are visibility boosts?', a: 'Boosts push a teacher profile to the top of search results for the chosen level and district. Spotlight lasts 7 days (UGX 11,100), Momentum 30 days (UGX 37,000) and the Term Pass 90 days (UGX 92,500). Boosted profiles carry a gold Boosted ribbon so parents know they paid for placement.' },
  { q: 'How do recorded meetings work?', a: 'When you request a meeting, the teacher proposes up to three time slots. Once confirmed, a recorded platform call link is generated. Both sides must accept the recording consent before joining. Recordings are stored privately for 180 days and only the two participants and platform admins can ever access them.' },
  { q: 'Can I get a refund?', a: 'Yes — contact fees are refundable within 14 days if the educator is unreachable or their credentials were misrepresented. Boost purchases are non-refundable once activated. See the Refund & Fees section of our Terms & Conditions.' },
  { q: 'Is my data safe? What about Uganda\'s data protection law?', a: 'We are fully compliant with the Data Protection and Privacy Act, 2019. Data is stored on encrypted servers, contacts are hidden until paid unlocks, recordings auto-expire after 180 days, and you can export or delete your account data at any time from Settings.' },
  { q: 'Does the platform work outside Kampala?', a: 'Absolutely. Our directory covers all 134 districts and cities of Uganda — from Moyo to Kisoro. Filter search by region and district, and choose in-person, online or hybrid teachers wherever you are.' },
];

/* ── Testimonials ───────────────────────────────────────────── */
export const TESTIMONIALS = [
  { name: 'Headteacher Robinah Kintu', org: 'St. Noa Covenant Primary, Wakiso', text: 'We needed three mathematics teachers before first term. Within one week of unlocking contacts we had interviewed and appointed two. The verified badges and recorded interviews made the decision easy.', rating: 5 },
  { name: 'Martin Okello', org: 'Parent · Ntinda, Kampala', text: 'My daughter\'s P.7 mock results worried us. Through the platform we found Mariam, a private tutor rated 4.8. Her PLE aggregate improved from 41 to 12. Worth every shilling.', rating: 5 },
  { name: 'Sarah Namuli', org: 'ECD Teacher · Ntinda', text: 'As a teacher, this platform changed my career. Three schools shortlisted me within a month of my Term Pass boost. The CV generator alone is worth the UGX 10,000 registration.', rating: 5 },
  { name: 'Director of Studies James Lwanga', org: 'Kawempe Christian Secondary', text: 'We post our vacancies here every intake. The applicant quality is excellent and the recorded-interview feature lets our board sit in remotely. Highly recommended.', rating: 5 },
];

/* ── Trusted by schools marquee ─────────────────────────────── */
export const SCHOOLS = ['Greenhill Academy', 'St. Noa Covenant PS', 'King\'s College Budo', 'Mount Saint Mary\'s Namagunga', 'Gayaza High School', 'Kawempe Christian', 'Namilyango College', 'Light Academy Kampala', 'Uganda Martyrs SS Namungona', 'Busoga College Mwiri', 'Trinity College Nabbingo', 'St. Lawrence Cities'];
