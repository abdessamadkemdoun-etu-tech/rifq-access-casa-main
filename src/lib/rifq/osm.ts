import { isInsideCasablancaBounds } from "./casablanca";
import type { Place, PlaceExploreCategory } from "./types";

export type OSMCategory = "all" | PlaceExploreCategory;

const CATEGORY_SEARCH: Partial<Record<PlaceExploreCategory, string>> = {
  health: "pharmacy",
  parks: "park",
  transit: "tram station",
  food: "cafe",
  culture: "museum",
  admin: "bank",
  shopping: "shopping mall",
  hotels: "hotel",
  mosques: "mosque",
};
const CACHE_TTL = 15 * 60 * 1000;
const CACHE_PREFIX = "rifq_osm_casablanca_v1_";
let nextRequestAt = 0;

interface NominatimResult {
  place_id: number;
  osm_type: string;
  osm_id: number;
  lat: string;
  lon: string;
  name?: string;
  display_name: string;
  category?: string;
  type?: string;
}

interface CachedResult {
  savedAt: number;
  places: Place[];
}

function isNominatimResult(value: unknown): value is NominatimResult {
  if (typeof value !== "object" || value === null) return false;
  const record = value as Record<string, unknown>;
  return (
    typeof record["osm_type"] === "string" &&
    typeof record["osm_id"] === "number" &&
    typeof record["lat"] === "string" &&
    typeof record["lon"] === "string" &&
    typeof record["display_name"] === "string"
  );
}

function categoryOf(result: NominatimResult): PlaceExploreCategory {
  const category = result.category ?? "";
  const type = result.type ?? "";
  const name = result.name?.toLocaleLowerCase() ?? "";
  if (
    category === "amenity" &&
    ["pharmacy", "hospital", "clinic", "doctors", "dentist"].includes(type)
  )
    return "health";
  if (category === "leisure" || category === "natural") return "parks";
  if (
    category === "railway" ||
    category === "public_transport" ||
    (category === "highway" && type === "bus_stop")
  )
    return "transit";
  if (category === "amenity" && ["cafe", "restaurant", "fast_food"].includes(type)) return "food";
  if (category === "tourism" && ["hotel", "motel", "hostel", "guest_house"].includes(type))
    return "hotels";
  if (category === "shop" || type === "mall") return "shopping";
  if (category === "amenity" && ["bank", "atm", "post_office", "townhall"].includes(type))
    return "admin";
  if (category === "amenity" && type === "place_of_worship" && /mosque|masjid|mosquée/i.test(name))
    return "mosques";
  return "culture";
}

function toPlace(result: NominatimResult): Place | null {
  const lat = Number(result.lat);
  const lng = Number(result.lon);
  if (!isInsideCasablancaBounds(lat, lng) || !result.osm_type || !result.osm_id) return null;

  const category = categoryOf(result);
  const [first, second] = result.display_name.split(", ");
  const name = result.name?.trim() || first?.trim();
  if (!name) return null;

  return {
    id: `osm-${result.osm_type}-${result.osm_id}`,
    name,
    cat:
      category === "health"
        ? "health"
        : category === "transit"
          ? "transport"
          : category === "food"
            ? "food"
            : category === "shopping"
              ? "shop"
              : category === "admin"
                ? "admin"
                : "culture",
    discoverCategory: category,
    address: [first !== name ? first : null, second].filter(Boolean).join(", ") || "Casablanca",
    lat,
    lng,
    status: "to_confirm",
    criteria: {
      entrance: "unknown",
      ramp: "unknown",
      elevator: "unknown",
      toilets: "unknown",
      parking: "unknown",
      circulation: "unknown",
      welcome: "unknown",
    },
    note: 4,
    accessibilityNote: "place_access_confirm",
    source: "osm",
    reportLabel: name,
  };
}

function readCache(key: string): Place[] | null {
  try {
    const raw = sessionStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const cached = JSON.parse(raw) as CachedResult;
    if (Date.now() - cached.savedAt > CACHE_TTL || !Array.isArray(cached.places)) return null;
    return cached.places;
  } catch (error) {
    console.warn("[RIFQ OpenStreetMap cache] Could not read cached places.", error);
    return null;
  }
}

function writeCache(key: string, places: Place[]): void {
  try {
    sessionStorage.setItem(
      CACHE_PREFIX + key,
      JSON.stringify({ savedAt: Date.now(), places } satisfies CachedResult),
    );
  } catch (error) {
    console.warn("[RIFQ OpenStreetMap cache] Could not save places.", error);
  }
}

async function waitForNominatimSlot(signal: AbortSignal): Promise<void> {
  const delay = Math.max(0, nextRequestAt - Date.now());
  if (delay > 0) {
    await new Promise<void>((resolve, reject) => {
      let timer = 0;
      const onAbort = () => {
        window.clearTimeout(timer);
        signal.removeEventListener("abort", onAbort);
        reject(new DOMException("Search cancelled.", "AbortError"));
      };
      timer = window.setTimeout(() => {
        signal.removeEventListener("abort", onAbort);
        resolve();
      }, delay);
      signal.addEventListener("abort", onAbort, { once: true });
    });
  }
  if (signal.aborted) throw new DOMException("Search cancelled.", "AbortError");
  nextRequestAt = Date.now() + 1_100;
}

export async function searchCasablancaOSM(
  category: OSMCategory,
  query: string,
  signal: AbortSignal,
): Promise<Place[]> {
  const searchText = query.trim();
  if (category === "all" && !searchText) return [];

  const categoryTerm = category === "all" ? "" : (CATEGORY_SEARCH[category] ?? "");
  const q = [categoryTerm, searchText, "Casablanca"].filter(Boolean).join(" ");
  const cacheKey = `${category}_${q.toLocaleLowerCase()}`;
  const cached = readCache(cacheKey);
  if (cached) return cached;

  const url = new URL("https://nominatim.openstreetmap.org/search");
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("q", q);
  url.searchParams.set("countrycodes", "ma");
  url.searchParams.set("viewbox", "-7.80,33.66,-7.45,33.46");
  url.searchParams.set("bounded", "1");
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("accept-language", "fr");
  url.searchParams.set("limit", "30");

  await waitForNominatimSlot(signal);
  const response = await fetch(url, { signal, headers: { Accept: "application/json" } });
  if (!response.ok) throw new Error(`OpenStreetMap search failed (${response.status}).`);
  const data: unknown = await response.json();
  if (!Array.isArray(data)) throw new Error("OpenStreetMap returned an invalid place list.");

  const places = data
    .filter(isNominatimResult)
    .map(toPlace)
    .filter((place): place is Place => place !== null)
    .filter((place) => category === "all" || place.discoverCategory === category);
  writeCache(cacheKey, places);
  return places;
}
