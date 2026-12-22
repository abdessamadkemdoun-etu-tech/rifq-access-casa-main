import { describe, expect, it } from "vitest";

import { seedPlaces } from "./data";
import { moderate, submitReport } from "./logic";

describe("record history", () => {
  it("records report submission and moderation with timestamps", () => {
    const createdAt = "2026-04-12T10:00:00.000Z";
    const moderatedAt = "2026-04-12T11:00:00.000Z";
    const submitted = submitReport(seedPlaces(), [], {
      id: "r-test",
      placeId: "p1",
      type: "ramp",
      description: "The entrance ramp is blocked.",
      createdAt,
      mine: true,
    });

    expect(submitted.reports[0]?.history).toEqual([{ action: "submitted", createdAt }]);
    expect(submitted.places.find((place) => place.id === "p1")?.status).toBe("to_confirm");

    const reviewed = moderate(
      submitted.places,
      submitted.reports,
      "r-test",
      "verify",
      "2026-04-12",
      moderatedAt,
    );
    expect(reviewed.reports[0]?.history).toEqual([
      { action: "submitted", createdAt },
      { action: "verified", createdAt: moderatedAt },
    ]);
    expect(reviewed.places.find((place) => place.id === "p1")?.status).toBe("verified");
  });
});
