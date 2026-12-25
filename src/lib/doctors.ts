export type Availability = "available" | "busy" | "unavailable";
export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  specialtyKey: string;
  degrees: string;
  designation: string;
  hospital: string;
  experienceYears: number | null;
  experience: { hospital: string; designation: string; period: string }[];
  consultationFeeBDT: number | null;
  bmdcNumber: string;
  about: string;
  photo: string;
  availability: Availability;
  source: string;
}
export const doctors: Doctor[] = [
  {
    id: "assoc-prof-dr-bakhtiar-uddin-jewel",
    name: "Assoc. Prof. Dr. Bakhtiar Uddin Jewel",
    specialty: "Urologist",
    specialtyKey: "urology",
    degrees: "MBBS (DMC), BCS ( Health), MS ( Urology), FACS ( America), Fellow AUA ( USA)",
    designation: "Associate Professor",
    hospital: "Sir Salimullah Medical College & Mitford Hospital.",
    experienceYears: 18,
    experience: [
      {
        hospital: "Sir Salimullah Medical College & Mitford Hospital.",
        designation: "Associate Professor",
        period: "",
      },
    ],
    consultationFeeBDT: null,
    bmdcNumber: "",
    about:
      "Dr. Md. Bakhtiar Uddin Jewel is a urologist in Dhaka. He routinely treats his patients at Popular Diagnostic Centre Ltd. | Shyamoli.",
    photo: "",
    availability: "available",
    source: "Assoc._Prof._Dr._Bakhtiar_Uddin_Jewel_-_Urologist_Sasthya_Seba.png",
  },
  {
    id: "asst-prof-dr-md-kazi-hannanur-rahman-jewel",
    name: "Asst. Prof. Dr. Md. Kazi Hannanur Rahman Jewel",
    specialty: "Orthopedic Surgeon",
    specialtyKey: "orthopedics",
    degrees: "MBBS (DMC), FCPS (Ortho), MS (Ortho), MPH, FACS (USA), BCS (Health)",
    designation: "Assistant Professor",
    hospital: "National Institute of Traumatology and Orthopedic Rehabilitation",
    experienceYears: 18,
    experience: [
      {
        hospital: "National Institute of Traumatology and Orthopedic Rehabilitation",
        designation: "Assistant Professor",
        period: "",
      },
    ],
    consultationFeeBDT: null,
    bmdcNumber: "A39616",
    about:
      "Dr. Md. Kazi Hannanur Rahman holds an MBBS degree from DMC (Dhaka Medical College). Dr. Kazi Hannanur Rahman provides orthopedic care primarily at the York Hospital Ltd.",
    photo: "",
    availability: "busy",
    source: "Asst._Prof._Dr._Md._Kazi_Hannanur_Rahman_Jewel_-_Orthopedic_Surgeon_Sasthya_Seba.png",
  },
  {
    id: "dr-a-k-m-mahmudul-hoque-khair",
    name: "Dr. A.K.M. Mahmudul Hoque Khair",
    specialty: "Dermatologist",
    specialtyKey: "dermatology",
    degrees: "MBBS, BCS (Health), DDV (Dermatologist), MACP, FRSH",
    designation: "Consultant",
    hospital: "Peoples Hospital Ltd.",
    experienceYears: 20,
    experience: [
      {
        hospital: "Peoples Hospital Ltd.",
        designation: "Consultant",
        period: "",
      },
    ],
    consultationFeeBDT: null,
    bmdcNumber: "",
    about:
      "Dr. A.K.M. Mahmudul Hoque Khair is a Dermatologist in Dhaka. He is employed at Peoples Hospital Ltd.",
    photo: "",
    availability: "available",
    source: "Dr._A.K.M._Mahmudul_Hoque_Khair_-_Dermatologist_Sasthya_Seba.png",
  },
  {
    id: "dr-rezaul-karim",
    name: "Dr. Rezaul Karim",
    specialty: "Cardiologist, Medicine Specialist",
    specialtyKey: "cardiology",
    degrees: "MBBS, BCS (Health), MCPS (Medicine), MD (Cardiology)",
    designation: "",
    hospital: "Enam Medical College & Hospital",
    experienceYears: 15,
    experience: [],
    consultationFeeBDT: null,
    bmdcNumber: "",
    about:
      "Dr. Rezaul Karim is a Cardiologist and Medicine Specialist practicing at Enam Medical College & Hospital.",
    photo: "",
    availability: "busy",
    source: "Dr._Rezaul_Karim_-_Cardiologist_Sasthya_Seba.png",
  },
  {
    id: "dr-sumaiya-akter",
    name: "Dr. Sumaiya Akter",
    specialty: "Gynecologists, Infertility Specialist, Surgeon",
    specialtyKey: "gynecology",
    degrees: "MBBS, BCS (Health), FCPS (Reproductive Endocrinology & Infertility)",
    designation: "Consultant",
    hospital: "Bangabandhu Sheikh Mujib Medical University.",
    experienceYears: 15,
    experience: [
      {
        hospital: "Bangabandhu Sheikh Mujib Medical University.",
        designation: "Consultant",
        period: "",
      },
    ],
    consultationFeeBDT: null,
    bmdcNumber: "",
    about:
      "Dr. Sumaiya Akter is a Gynecologist in Dhaka. She usually treats her patients at Kallyanpur’s Ibn Sina Medical College Hospital.",
    photo: "",
    availability: "unavailable",
    source: "Dr._Sumaiya_Akter_-_Gynecologists_Sasthya_Seba.png",
  },
  {
    id: "prof-dr-md-mostafizur-rahman",
    name: "Prof. Dr. Md. Mostafizur Rahman",
    specialty: "Medicine & Diabetes Specialist",
    specialtyKey: "medicine",
    degrees: "MBBS, FCPS (Medicine), BCS",
    designation: "Assistant Professor",
    hospital: "Aalok Healthcare Ltd.",
    experienceYears: 23,
    experience: [
      {
        hospital: "Aalok Healthcare Ltd.",
        designation: "Assistant Professor",
        period: "",
      },
    ],
    consultationFeeBDT: null,
    bmdcNumber: "",
    about:
      "Asst. Prof. Dr. Md. Mostafizur Rahman is a Medicine Specialist in Dhaka. He is employed at Aalok Healthcare Ltd.",
    photo: "",
    availability: "available",
    source: "Prof._Dr._Md._Mostafizur_Rahman_-_Medicine_Diabates_Specialist_Sasthya_Seba.png",
  },
];
export const aiAssistant = {
  id: "ai",
  name: "AI Health Assistant",
  greeting: "Hello! I’m your AI Health Assistant. What’s bothering you today?",
};
export function getDoctor(id: string): Doctor | undefined {
  return doctors.find((d) => d.id === id);
}
/** Reads up to two [[SPECIALTY:key]] tags; only keys that match real doctors count. */
export function parseSpecialty(text: string) {
  const valid = new Set(doctors.map((d) => d.specialtyKey));
  const keys = [
    ...new Set(Array.from(text.matchAll(/\[\[SPECIALTY:([a-z-]+)\]\]/g), (m) => m[1] ?? "")),
  ]
    .filter((k) => valid.has(k))
    .slice(0, 2);
  return {
    text: text.replace(/\[\[SPECIALTY:[^\]]*\]\]/g, "").trim(),
    keys,
    doctors: doctors.filter((d) => keys.includes(d.specialtyKey)),
  };
}
