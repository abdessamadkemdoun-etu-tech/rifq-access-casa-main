import { describe, expect, it } from "vitest";

import { CASABLANCA_BOUNDS, CASABLANCA_SEED_PLACES, isInsideCasablancaBounds } from "./casablanca";
import { EVENTS, getEventDateLabel, getEventStatus } from "./events";

describe("Casablanca landmark data", () => {
  it("keeps every mapped seed inside the configured Casablanca search bounds", () => {
    for (const place of CASABLANCA_SEED_PLACES) {
      if (place.lat === undefined || place.lng === undefined) continue;
      expect(isInsideCasablancaBounds(place.lat, place.lng), place.name).toBe(true);
    }

    expect(isInsideCasablancaBounds(CASABLANCA_BOUNDS.south, CASABLANCA_BOUNDS.west)).toBe(true);
    expect(isInsideCasablancaBounds(33.66, -7.45)).toBe(true);
    expect(isInsideCasablancaBounds(33.659, -7.44)).toBe(false);
  });

  it("does not imply unverified accessibility criteria for flagship seeds", () => {
    expect(CASABLANCA_SEED_PLACES.length).toBeGreaterThanOrEqual(25);
    for (const place of CASABLANCA_SEED_PLACES) {
      expect(place.status).toBe("to_confirm");
      expect(Object.values(place.criteria).every((value) => value === "unknown")).toBe(true);
    }
  });
});

describe("event status dates", () => {
  it("separates today's, upcoming, and past dated events using local calendar dates", () => {
    const openingNight = EVENTS.find((event) => event.id === "rachid-rafik-mode-avionde");
    expect(openingNight).toBeDefined();
    expect(getEventStatus(openingNight!, new Date(2026, 11, 23, 12))).toBe("upcoming");
    expect(getEventStatus(openingNight!, new Date(2026, 11, 26, 9))).toBe("today");
    expect(getEventStatus(openingNight!, new Date(2026, 11, 27, 9))).toBe("past");
  });

  it("keeps permanent and annual-only entries out of the dated upcoming state", () => {
    const permanent = EVENTS.find((event) => event.id === "archives-oubliees-habous");
    const annual = EVENTS.find((event) => event.id === "journee-nationale-handicapes");
    const passedForum = EVENTS.find((event) => event.id === "forum-emploi-handicap-casa-2026");

    expect(getEventStatus(permanent!, new Date(2026, 11, 23))).toBe("permanent");
    expect(getEventStatus(annual!, new Date(2026, 11, 23))).toBe("annual");
    expect(getEventStatus(passedForum!, new Date(2026, 11, 23))).toBe("past");
    expect(getEventDateLabel(annual!, "fr", "Automne")).toBe("30 mars");
  });
});
