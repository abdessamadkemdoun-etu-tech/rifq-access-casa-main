import type { Key } from "./i18n";
import type { Cat, Place, PlaceExploreCategory } from "./types";

const CAT_LABEL_KEYS: Record<Cat, Key> = {
  food: "cat_food",
  shop: "cat_shop",
  health: "cat_health",
  admin: "cat_admin",
  culture: "cat_culture",
  transport: "cat_transport",
};
const DISCOVERY_LABEL_KEYS: Record<PlaceExploreCategory, Key> = {
  health: "places_filter_health",
  parks: "places_filter_parks",
  transit: "places_filter_transit",
  food: "places_filter_food",
  culture: "places_filter_culture",
  admin: "places_filter_admin",
  shopping: "places_filter_shopping",
  hotels: "places_filter_hotels",
  mosques: "places_filter_mosques",
};

export function placeCategoryLabel(place: Place, t: (key: Key) => string): string {
  const key = place.discoverCategory
    ? DISCOVERY_LABEL_KEYS[place.discoverCategory]
    : CAT_LABEL_KEYS[place.cat];
  return t(key);
}
