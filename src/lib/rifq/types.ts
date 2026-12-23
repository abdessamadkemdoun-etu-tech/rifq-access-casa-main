export type Lang = "fr" | "ar" | "ary" | "en" | "es" | "zgh";
export type Status = "verified" | "declared" | "to_confirm";
export type Cat = "food" | "shop" | "health" | "admin" | "culture" | "transport";
export type District = "maarif" | "gautier" | "centre";
export type Crit =
  "entrance" | "ramp" | "elevator" | "toilets" | "parking" | "circulation" | "welcome";
export type CritVal = "yes" | "no" | "unknown";
export type Mobility = "wheelchair" | "walking" | "stroller" | "other";
export type PlaceExploreCategory =
  "health" | "parks" | "transit" | "food" | "culture" | "admin" | "shopping" | "hotels" | "mosques";
export type PlaceFeature =
  | "place_highlight_hassan"
  | "place_highlight_corniche"
  | "place_highlight_league"
  | "place_highlight_sindibad"
  | "place_highlight_zoo"
  | "place_highlight_forest"
  | "place_highlight_habous"
  | "place_highlight_medina";
export type Obstacle = "ramp" | "elevator" | "sidewalk" | "works" | "entrance" | "equipment";
export type ServiceId = "sign" | "family" | "care" | "health" | "transport";
export type TextScale = 100 | 115 | 130 | 150 | 200;

export interface Place {
  id: string;
  name: string;
  cat: Cat;
  district?: District;
  address: string;
  lat?: number;
  lng?: number;
  status: Status;
  verifiedAt?: string;
  doorWidthCm?: number;
  criteria: Record<Crit, CritVal>;
  note: 1 | 2 | 3 | 4 | 5 | 6;
  discoverCategory?: PlaceExploreCategory;
  accessibilityNote?:
    | "place_access_confirm"
    | "place_access_partial"
    | "place_access_caution"
    | "place_access_closed";
  featureKey?: PlaceFeature;
  source?: "seed" | "osm";
  reportLabel?: string;
}

export interface Report {
  id: string;
  placeId: string | null;
  type: Obstacle;
  description: string;
  photoName?: string;
  photoData?: string;
  photoAlt?: string;
  status: "pending" | "approved" | "rejected";
  prevStatus?: Status;
  createdAt: string;
  mine: boolean;
  history?: ReportHistoryEvent[];
}

export interface ReportHistoryEvent {
  action: "submitted" | "verified" | "declared" | "rejected";
  createdAt: string;
}

export interface Review {
  id: string;
  placeId: string;
  stars: number;
  text: string;
  createdAt: string;
}

export interface Booking {
  id: string;
  receiptNumber?: string;
  service: ServiceId | "b2b";
  title: string;
  detail: string;
  price: number | null;
  status: "confirmed" | "requested" | "cancelled";
  step?: number;
  createdAt: string;
  history?: BookingHistoryEvent[];
}

export interface BookingHistoryEvent {
  type: "created" | "status" | "progress";
  status?: Booking["status"];
  step?: number;
  createdAt: string;
}

export interface Survey {
  clarity: number;
  utility: number;
  nps: number;
  createdAt: string;
}

export interface Post {
  id: string;
  author: string;
  text: string;
  replies: { author: string; text: string }[];
  flagged: boolean;
}

export interface SupportTicket {
  id: string;
  subject: string;
  status: "open" | "closed";
  createdAt: string;
}

export interface SupportMessage {
  id: string;
  ticketId: string;
  body: string;
  createdAt: string;
  fromSupport: boolean;
}

export interface LocalAccount {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  neighborhood: string;
  mobility: Mobility | null;
  language: Lang;
  avatarColor: string;
  updatedAt: string;
}

export interface Settings {
  lang: Lang;
  theme: "system" | "light" | "dark";
  textScale: TextScale;
  hc: boolean | null; // null = follow the system preference
  reduceTransparency: boolean | null;
  reduceMotion: boolean | null;
  comfortSpacing: boolean;
  frame: "phone" | "full";
}

export interface Consent {
  geo: boolean;
  stats: boolean;
  notif: boolean;
}

export interface DB {
  settings: Settings;
  profile: Mobility | null;
  consent: Consent;
  onboarded: boolean;
  places: Place[];
  reports: Report[];
  favorites: string[];
  favAlerts: boolean;
  reviews: Review[];
  bookings: Booking[];
  surveys: Survey[];
  scans: Record<string, number>;
  posts: Post[];
  supportTickets: SupportTicket[];
  messages: SupportMessage[];
  localAccounts: LocalAccount[];
  activeLocalAccountId: string | null;
}
