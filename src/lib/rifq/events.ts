export type EventProfile = "walking" | "stroller" | "assistance";
export type EventCategory = "comedy" | "music" | "theatre" | "family" | "culture" | "annual";

export interface RifqEvent {
  id: string;
  title: string;
  venue: string;
  category: EventCategory;
  profiles: EventProfile[];
  date?: string;
  endDate?: string;
  time?: string;
  age?: string;
  annualMonth?: number;
  annualDay?: number;
  season?: "autumn";
  permanent?: boolean;
  annual?: boolean;
}

export const EVENTS: RifqEvent[] = [
  {
    id: "rachid-rafik-mode-avionde",
    title: "Rachid Rafik : « Mode Avionde »",
    venue: "Casablanca",
    date: "2026-12-26",
    time: "20:30",
    category: "comedy",
    profiles: ["walking", "assistance"],
  },
  {
    id: "tif-savashuia",
    title: "TIF : Tournée SAVASHUIA",
    venue: "Casablanca",
    date: "2026-12-26",
    time: "19:00",
    category: "music",
    profiles: ["walking", "assistance"],
  },
  {
    id: "mohamed-bassou-a-toute",
    title: "Mohamed Bassou : « À Toute »",
    venue: "Casablanca",
    date: "2026-12-27",
    time: "20:30",
    category: "comedy",
    profiles: ["walking", "assistance"],
  },
  {
    id: "adam-hatim-ammor",
    title: "Adam et Hatim Ammor en concert",
    venue: "Complexe Mohammed V, Casablanca",
    date: "2027-01-02",
    age: "12+",
    category: "music",
    profiles: ["walking", "assistance"],
  },
  {
    id: "sossam-reve-magique",
    title: "SOSSAM dans « Un rêve magique »",
    venue: "Le Studio Des Arts Vivants, Casablanca",
    date: "2027-01-08",
    age: "6+",
    category: "family",
    profiles: ["walking", "stroller", "assistance"],
  },
  {
    id: "grand-cirque-russie",
    title: "Le Grand Cirque International de Russie",
    venue: "Casablanca",
    date: "2027-01-09",
    category: "family",
    profiles: ["walking", "stroller", "assistance"],
  },
  {
    id: "afous-afous",
    title: "Festival amazigh Afous Afous — 2e édition",
    venue: "Casablanca",
    date: "2027-01-15",
    category: "culture",
    profiles: ["walking", "stroller", "assistance"],
  },
  {
    id: "grands-enfants-theatrales",
    title: "« Les Grands Enfants » — 16e édition des Théâtrales",
    venue: "Casablanca",
    date: "2027-01-20",
    time: "20:30",
    category: "theatre",
    profiles: ["walking", "assistance"],
  },
  {
    id: "hamid-el-kasri-gnaoua",
    title: "Hamid El Kasri : « L'âme du Gnaoua en Live »",
    venue: "Casablanca",
    date: "2027-01-23",
    time: "20:30",
    category: "music",
    profiles: ["walking", "assistance"],
  },
  {
    id: "au-dela-du-ciel-fatoumata-kebe",
    title: "Au-delà du ciel — Rencontre avec Fatoumata Kébé",
    venue: "Casablanca",
    date: "2027-01-24",
    category: "culture",
    profiles: ["walking", "assistance"],
  },
  {
    id: "karaoke-night-fol",
    title: "Karaoke Night",
    venue: "Théâtre de la FOL, Gauthier, Casablanca",
    date: "2027-01-24",
    category: "music",
    profiles: ["walking", "assistance"],
  },
  {
    id: "reine-des-neiges-megarama",
    title: "La Reine des Neiges",
    venue: "Megarama, boulevard de la Corniche, Casablanca",
    date: "2027-01-31",
    time: "12:00",
    category: "family",
    profiles: ["walking", "stroller", "assistance"],
  },
  {
    id: "jazzablanca-2027",
    title: "Jazzablanca — 20e édition",
    venue: "Casablanca — plein air",
    date: "2027-07-01",
    endDate: "2027-07-10",
    category: "music",
    profiles: ["walking", "stroller", "assistance"],
  },
  {
    id: "archives-oubliees-habous",
    title: "Les Archives Oubliées des Habous",
    venue: "La Mahkama du Pacha, Casablanca",
    age: "7+",
    category: "culture",
    profiles: ["walking", "assistance"],
    permanent: true,
  },
  {
    id: "circuits-citizon",
    title: "Circuits audioguidés CitizOn — plus de 20 parcours",
    venue: "Casablanca",
    category: "culture",
    profiles: ["walking", "assistance"],
    permanent: true,
  },
  {
    id: "journee-nationale-handicapes",
    title: "Journée nationale des handicapés",
    venue: "Casablanca",
    category: "annual",
    profiles: ["walking", "stroller", "assistance"],
    annual: true,
    annualMonth: 3,
    annualDay: 30,
  },
  {
    id: "journees-patrimoine-casamemoire",
    title: "Journées du patrimoine — Casamémoire",
    venue: "Casablanca",
    category: "annual",
    profiles: ["walking", "assistance"],
    annual: true,
    annualMonth: 4,
  },
  {
    id: "lboulevard",
    title: "Festival L'Boulevard",
    venue: "Casablanca",
    category: "annual",
    profiles: ["walking", "assistance"],
    annual: true,
    annualMonth: 9,
  },
  {
    id: "marathon-casablanca",
    title: "Marathon international de Casablanca",
    venue: "Casablanca",
    category: "annual",
    profiles: ["walking", "assistance"],
    annual: true,
    season: "autumn",
  },
  {
    id: "forum-emploi-handicap-casa-2026",
    title: "Forum emploi Handicap Maroc — édition de Casablanca",
    venue: "Casablanca",
    date: "2026-10-24",
    category: "annual",
    profiles: ["walking", "assistance"],
    annual: true,
  },
  {
    id: "forum-emploi-handicap-rabat-2027",
    title: "Forum emploi Handicap Maroc — prochaine édition",
    venue: "Rabat",
    date: "2027-01-23",
    category: "annual",
    profiles: ["walking", "assistance"],
    annual: true,
  },
  {
    id: "journee-mondiale-handicapes",
    title: "Journée mondiale des handicapés",
    venue: "Casablanca",
    category: "annual",
    profiles: ["walking", "stroller", "assistance"],
    annual: true,
    annualMonth: 12,
    annualDay: 3,
  },
];

export type EventStatus = "today" | "upcoming" | "past" | "permanent" | "annual";

export function getEventStatus(event: RifqEvent, now = new Date()): EventStatus {
  if (event.permanent) return "permanent";
  if (!event.date) return "annual";

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const start = new Date(`${event.date}T00:00:00`).getTime();
  const endDate = event.endDate ?? event.date;
  const end = new Date(`${endDate}T00:00:00`).getTime();

  if (end < today) return "past";
  if (start <= today && end >= today) return "today";
  return "upcoming";
}

export function getEventDateLabel(event: RifqEvent, locale: string, autumnLabel: string): string {
  if (!event.date) {
    if (event.season === "autumn") return autumnLabel;
    if (!event.annualMonth) return "";
    const options: Intl.DateTimeFormatOptions = {
      month: "long",
      ...(event.annualDay ? { day: "numeric" } : {}),
    };
    return new Intl.DateTimeFormat(locale, options).format(
      new Date(2026, event.annualMonth - 1, event.annualDay ?? 1, 12),
    );
  }
  const options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };
  const format = (date: string) =>
    new Intl.DateTimeFormat(locale, options).format(new Date(`${date}T12:00:00`));
  return event.endDate ? `${format(event.date)} – ${format(event.endDate)}` : format(event.date);
}
