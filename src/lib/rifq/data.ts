// Illustrative starter records. Verify every detail on site before relying on it.
import type { Cat, Crit, CritVal, District, Obstacle, Place, Post, Report, Status } from "./types";
import { CASABLANCA_SEED_PLACES } from "./casablanca";

export const CRITS: Crit[] = [
  "entrance",
  "ramp",
  "elevator",
  "toilets",
  "parking",
  "circulation",
  "welcome",
];
export const CATS: Cat[] = ["food", "shop", "health", "admin", "culture", "transport"];
export const DISTRICTS: District[] = ["maarif", "gautier", "centre"];
export const STATUSES: Status[] = ["verified", "declared", "to_confirm"];
export const OBSTACLES: Obstacle[] = [
  "ramp",
  "elevator",
  "sidewalk",
  "works",
  "entrance",
  "equipment",
];
export const PILOT_CENTER: [number, number] = [33.5883, -7.624];
export const MAARIF_CENTER: [number, number] = [33.5826, -7.6365];

const VAL: Record<string, CritVal> = { y: "yes", n: "no", u: "unknown" };
function crit(code: string): Record<Crit, CritVal> {
  const at = (i: number): CritVal => VAL[code[i] ?? "u"] ?? "unknown";
  return {
    entrance: at(0),
    ramp: at(1),
    elevator: at(2),
    toilets: at(3),
    parking: at(4),
    circulation: at(5),
    welcome: at(6),
  };
}

type Row = [
  string,
  Cat,
  District,
  number,
  number,
  Status,
  string,
  string,
  number,
  Place["note"],
  string,
];
const ROWS: Row[] = [
  [
    "Café Les Arcades",
    "food",
    "maarif",
    33.5826,
    -7.6372,
    "verified",
    "2026-02-14",
    "yyuynyy",
    90,
    1,
    "Rue Ibnou Nafiss, Maârif",
  ],
  [
    "Restaurant Dar Zitoun",
    "food",
    "gautier",
    33.5885,
    -7.6301,
    "declared",
    "2026-01-20",
    "nyunnyy",
    80,
    2,
    "Rue Jean Jaurès, Gautier",
  ],
  [
    "Pâtisserie Amande Douce",
    "food",
    "centre",
    33.5942,
    -7.6178,
    "verified",
    "2026-03-02",
    "yuunnyy",
    85,
    1,
    "Bd Mohammed V, Centre-ville",
  ],
  [
    "Snack Bab Lkbir",
    "food",
    "centre",
    33.5921,
    -7.6149,
    "to_confirm",
    "2026-01-08",
    "nnunnuy",
    0,
    4,
    "Rue Allal Ben Abdellah, Sidi Belyout",
  ],
  [
    "Galerie Les Tours",
    "shop",
    "maarif",
    33.5868,
    -7.6325,
    "verified",
    "2026-03-10",
    "yyyyyyy",
    120,
    5,
    "Bd Zerktouni, Maârif",
  ],
  [
    "Librairie Al Qalam",
    "shop",
    "gautier",
    33.5893,
    -7.6268,
    "declared",
    "2026-02-01",
    "ynunnyy",
    82,
    3,
    "Rue Taha Hussein, Gautier",
  ],
  [
    "Supermarché Maârif Frais",
    "shop",
    "maarif",
    33.5801,
    -7.6398,
    "to_confirm",
    "2026-01-15",
    "uyunyun",
    0,
    6,
    "Rue Abou Abbas El Sebti, Maârif",
  ],
  [
    "Clinique Al Amal",
    "health",
    "maarif",
    33.5842,
    -7.6412,
    "verified",
    "2026-03-18",
    "yyyyyyy",
    110,
    5,
    "Rue Normandie, Maârif",
  ],
  [
    "Pharmacie Gautier",
    "health",
    "gautier",
    33.5871,
    -7.6312,
    "verified",
    "2026-02-22",
    "yyunnyy",
    95,
    1,
    "Bd Moulay Youssef, Gautier",
  ],
  [
    "Cabinet Kiné Mouvement",
    "health",
    "centre",
    33.5933,
    -7.6205,
    "declared",
    "2026-01-27",
    "nyynuyy",
    78,
    3,
    "Rue Chaouia, Centre-ville",
  ],
  [
    "Arrondissement Maârif",
    "admin",
    "maarif",
    33.5812,
    -7.6345,
    "verified",
    "2026-03-05",
    "yyuyyyy",
    100,
    1,
    "Bd Bir Anzarane, Maârif",
  ],
  [
    "Bureau de poste Sidi Belyout",
    "admin",
    "centre",
    33.5957,
    -7.6199,
    "declared",
    "2026-02-09",
    "nyunnyu",
    88,
    2,
    "Place des Nations Unies, Sidi Belyout",
  ],
  [
    "Annexe administrative Gautier",
    "admin",
    "gautier",
    33.5902,
    -7.6285,
    "to_confirm",
    "2026-01-12",
    "nnnnnuu",
    0,
    4,
    "Rue d'Alger, Gautier",
  ],
  [
    "Espace d'art La Villa",
    "culture",
    "gautier",
    33.5859,
    -7.6337,
    "verified",
    "2026-03-12",
    "yyyyuyy",
    105,
    5,
    "Bd Brahim Roudani, Gautier",
  ],
  [
    "Cinéma Lumière",
    "culture",
    "centre",
    33.5939,
    -7.6161,
    "declared",
    "2026-02-16",
    "ynunnyy",
    90,
    3,
    "Rue Mohammed El Qorri, Centre-ville",
  ],
  [
    "Jardin public Gautier",
    "culture",
    "gautier",
    33.5878,
    -7.6254,
    "verified",
    "2026-03-20",
    "yyuyyyu",
    0,
    1,
    "Bd Moulay Youssef, Gautier",
  ],
  [
    "Station tram Centre",
    "transport",
    "centre",
    33.5951,
    -7.6183,
    "verified",
    "2026-03-15",
    "yyuuuyy",
    0,
    1,
    "Place des Nations Unies, Centre-ville",
  ],
  [
    "Gare routière du Port",
    "transport",
    "centre",
    33.599,
    -7.612,
    "to_confirm",
    "2026-01-05",
    "uyynuyu",
    0,
    6,
    "Bd Houphouët-Boigny, Sidi Belyout",
  ],
];

export function seedPlaces(): Place[] {
  return [
    ...ROWS.map((row, i) => {
      const [name, cat, district, lat, lng, , verifiedAt, code, door, note, address] = row;
      return {
        id: `p${i + 1}`,
        name,
        cat,
        district,
        address,
        lat,
        lng,
        status: "to_confirm" as const,
        verifiedAt,
        criteria: crit(code),
        note,
        ...(door > 0 ? { doorWidthCm: door } : {}),
      };
    }),
    ...CASABLANCA_SEED_PLACES,
  ];
}

export function seedReports(): Report[] {
  const mk = (
    id: string,
    placeId: string,
    type: Obstacle,
    description: string,
    createdAt: string,
  ): Report => ({
    id,
    placeId,
    type,
    description,
    status: "pending",
    prevStatus: "to_confirm",
    createdAt,
    mine: false,
  });
  return [
    mk(
      "r1",
      "p4",
      "entrance",
      "Marche de 15 cm à l'entrée, aucune rampe disponible.",
      "2026-03-21",
    ),
    mk(
      "r2",
      "p7",
      "sidewalk",
      "Trottoir bloqué par des étals devant l'entrée principale.",
      "2026-03-22",
    ),
    mk("r3", "p18", "elevator", "Ascenseur du hall en panne depuis plusieurs jours.", "2026-03-23"),
  ];
}

export function seedPosts(): Post[] {
  return [
    {
      id: "g1",
      author: "Samira",
      text: "Quelqu'un connaît un café calme à Gautier, accessible avec une poussette adaptée ?",
      replies: [
        {
          author: "Modération RIFQ",
          text: "Regardez les lieux « Vérifiée » du quartier dans RIFQ Place.",
        },
      ],
      flagged: false,
    },
    {
      id: "g2",
      author: "Rachid",
      text: "Premier week-end de répit depuis des mois. Merci aux familles du groupe pour vos conseils.",
      replies: [],
      flagged: false,
    },
    {
      id: "g3",
      author: "Leïla",
      text: "Comment préparez-vous les démarches administratives à l'arrondissement ?",
      replies: [],
      flagged: false,
    },
  ];
}

// Example service listings. Verify providers and prices before use.
export const INTERPRETERS = [
  { name: "Salma B.", langs: "LSM · Français", price: 50 },
  { name: "Youssef A.", langs: "LSM · العربية", price: 50 },
  { name: "Khadija M.", langs: "LSM · الدارجة", price: 50 },
  { name: "Omar T.", langs: "LSM · English", price: 50 },
];
export const RESPITE = [
  { name: "Dar Al Amane Répit", price: 125 },
  { name: "Association Yed f Yed", price: 100 },
  { name: "Centre Nassim", price: 150 },
];
export type Need = "home" | "outings" | "night";
export const NEEDS: Need[] = ["home", "outings", "night"];
export const AGENCIES: { name: string; needs: Need[]; price: number }[] = [
  { name: "Aide & Présence Casa", needs: ["home", "outings"], price: 200 },
  { name: "Rafiq Services", needs: ["home", "night"], price: 200 },
  { name: "Mouassat Care", needs: ["outings", "night"], price: 100 },
];
export const HEALTH_PROS = [
  { name: "Dr Imane K.", sp: "gp" },
  { name: "Hamza L.", sp: "physio" },
  { name: "Nadia R.", sp: "speech" },
  { name: "Karim S.", sp: "psy" },
] as const;
export const OPERATORS: { nameKey: "tr_offer_essentiel" | "tr_offer_confort" | "tr_offer_plus" | "tr_offer_custom"; price: number | null }[] = [
  { nameKey: "tr_offer_essentiel", price: 20 },
  { nameKey: "tr_offer_confort", price: 35 },
  { nameKey: "tr_offer_plus", price: 60 },
  { nameKey: "tr_offer_custom", price: null },
];
export const AUDIT_TIERS = [800, 1500, 2500] as const;
