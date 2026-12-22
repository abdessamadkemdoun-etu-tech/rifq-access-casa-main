import { setDb } from "./store";

export function advanceStep(id: string): void {
  const timestamp = new Date().toISOString();
  setDb("bookings", (list) =>
    list.map((booking) => {
      if (booking.id !== id || (booking.step ?? 0) >= 3) return booking;
      const step = (booking.step ?? 0) + 1;
      return {
        ...booking,
        step,
        history: [
          ...(booking.history ?? [
            { type: "created" as const, status: booking.status, createdAt: booking.createdAt },
          ]),
          { type: "progress" as const, step, createdAt: timestamp },
        ],
      };
    }),
  );
}
