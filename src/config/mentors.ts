/**
 * MENTOR ASSETS & PROFILE CONFIGURATION
 * ---------------------------------------------------------------------------
 * How to add / update mentor portrait photos:
 * 1. Place portrait images inside: `public/images/mentors/`
 * 2. Use the exact filenames below (recommended aspect ratio 3:4 or 4:5, min 900px wide):
 *    - Male Mentor (Hamza Ali):       public/images/mentors/hamza-ali.jpg
 *    - Female Mentor (Aleena Mohsin): public/images/mentors/aleena-mohsin.jpg
 * 3. If you use `.png` or `.webp`, update `imagePath` in this file accordingly.
 * 4. If an image file is not yet present, the UI automatically falls back to a
 *    cinematic Swiss editorial monogram frame.
 */

export interface MentorProfile {
  id: "hamza" | "aleena";
  indexLabel: string;
  name: string;
  dbName: "Hamza Ali" | "Aleena Mohsin";
  gender: "male" | "female";
  tag: string;
  track: string;
  institution: string;
  locationBadge: string;
  imagePath: string;
  imageAlt: string;
  initials: string;
  bio: string;
  highlights: string[];
}

export const MENTORS: MentorProfile[] = [
  {
    id: "hamza",
    indexLabel: "01 // ENGINEERING & TECH",
    name: "Hamza Ali",
    dbName: "Hamza Ali",
    gender: "male",
    tag: "PSM Batch of 2024 • Pre-Engineering (FBISE)",
    track: "Engineering, Computing & Technology Track",
    institution: "GIKI — BS Computer Science (5th Semester)",
    locationBadge: "TOPI, PAKISTAN // GIKI",
    imagePath: "/images/mentors/hamza-ali.jpg",
    imageAlt: "Hamza Ali — Engineering & Technology Mentor (PSM Batch of 2024)",
    initials: "HA",
    bio: "Hi, I am Hamza Ali. I studied Pre-Engineering from Pakistan School Muscat (PSM) and am now pursuing a BS in Computer Science from Ghulam Ishaq Khan Institute of Engineering Sciences and Technology (GIKI), currently in my 5th semester. I am here to guide you guys for Engineering, Computer Science, and Technology pathways—from choosing the right stream in 9th/10th to cracking top tech universities.",
    highlights: [
      "GIKI / NUST / FAST Entry Tests",
      "9th & 10th Stream Selection",
      "CS & Software Engineering Roadmaps",
      "IBCC Equivalency & Merit Strategy",
    ],
  },
  {
    id: "aleena",
    indexLabel: "02 // MEDICAL & INTERNATIONAL",
    name: "Aleena Mohsin (Alina)",
    dbName: "Aleena Mohsin",
    gender: "female",
    tag: "PSM Batch of 2024 • Pre-Medical (FBISE)",
    track: "Medical, Dental & International Healthcare Track",
    institution: "Bukhara State Medical University — Dentistry (3rd Year)",
    locationBadge: "UZBEKISTAN // EX-GEORGIA",
    imagePath: "/images/mentors/aleena-mohsin.jpg",
    imageAlt: "Aleena Mohsin (Alina) — Medical & Dental Mentor (PSM Batch of 2024)",
    initials: "AM",
    bio: "My name is Aleena Mohsin (Alina), and I am currently a third-year dental student at Bukhara State Medical University in Uzbekistan. Prior to transferring to my current institution, I successfully completed four semesters—two full academic years—of dental education in Georgia, an experience that strengthened my adaptability across different international academic environments. Through my coursework and background, I have developed a solid foundation in the medical field along with a broad understanding of its diverse career pathways. Alongside my clinical and academic training, I am actively studying the German language to broaden my professional opportunities on an international level.",
    highlights: [
      "MBBS / BDS Abroad & Transfers",
      "Georgia & Uzbekistan Medical Pathways",
      "MDCAT & Pre-Medical Strategy",
      "International Licensing & German Track",
    ],
  },
];
