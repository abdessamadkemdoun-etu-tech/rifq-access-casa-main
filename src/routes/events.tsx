import { Link, createFileRoute } from "@tanstack/react-router";
import { CalendarDays, MapPin, TicketCheck } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { Page } from "@/components/rifq/ui";
import { useT } from "@/lib/rifq/i18n";
import { seo } from "@/lib/rifq/seo";
import { useDb } from "@/lib/rifq/store";
import {
  EVENTS,
  getEventDateLabel,
  getEventStatus,
  type EventCategory,
  type EventProfile,
  type EventStatus,
  type RifqEvent,
} from "@/lib/rifq/events";
import type { Key } from "@/lib/rifq/i18n";

type EventFilter = "upcoming" | "family" | "culture" | "music" | "inclusive";

export const Route = createFileRoute("/events")({
  head: () =>
    seo(
      "Événements à Casablanca — RIFQ",
      "Agenda inclusif des événements à Casablanca, filtres par public et profils de mobilité.",
    ),
  component: EventsPage,
});

function EventsPage() {
  const { t, lang } = useT();
  const mobility = useDb("profile");
  const [filter, setFilter] = useState<EventFilter>("upcoming");
  const [matchProfile, setMatchProfile] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const locale = lang === "ary" ? "ar-MA" : lang === "zgh" ? "fr" : lang;
  const profile: EventProfile | null =
    mobility === "walking"
      ? "walking"
      : mobility === "stroller"
        ? "stroller"
        : mobility === "wheelchair" || mobility === "other"
          ? "assistance"
          : null;

  useEffect(() => {
    const current = new Date();
    const nextMidnight = new Date(
      current.getFullYear(),
      current.getMonth(),
      current.getDate() + 1,
      0,
      0,
      1,
    ).getTime();
    const timer = window.setTimeout(() => setNow(new Date()), nextMidnight - current.getTime());
    return () => window.clearTimeout(timer);
  }, [now]);

  const filtered = useMemo(
    () =>
      EVENTS.filter((event) => {
        const status = getEventStatus(event, now);
        const matchesFilter =
          filter === "upcoming"
            ? status === "today" || status === "upcoming"
            : filter === "family"
              ? event.category === "family" && (status === "today" || status === "upcoming")
              : filter === "culture"
                ? event.category === "culture" && (status === "today" || status === "upcoming")
                : filter === "music"
                  ? ["music", "comedy"].includes(event.category) &&
                    (status === "today" || status === "upcoming")
                  : event.annual === true;
        return (
          matchesFilter && (!matchProfile || (profile !== null && event.profiles.includes(profile)))
        );
      }),
    [filter, matchProfile, profile, now],
  );
  const permanent = useMemo(
    () =>
      EVENTS.filter(
        (event) =>
          event.permanent &&
          (!matchProfile || (profile !== null && event.profiles.includes(profile))),
      ),
    [matchProfile, profile],
  );

  return (
    <Page title={t("events_title")} intro={t("events_intro")}>
      <div className="flex flex-wrap gap-2" role="group" aria-label={t("events_title")}>
        {(
          [
            ["upcoming", "events_upcoming"],
            ["family", "events_family"],
            ["culture", "events_culture"],
            ["music", "events_music"],
            ["inclusive", "events_inclusive"],
          ] as const
        ).map(([value, label]) => (
          <button
            key={value}
            type="button"
            className="chip"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {t(label)}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="chip"
        aria-pressed={matchProfile}
        disabled={profile === null}
        onClick={() => setMatchProfile((current) => !current)}
      >
        {t("events_match")}
        {profile === null && <span className="text-sm">· {t("f_profile_none")}</span>}
      </button>

      {filtered.length > 0 ? (
        <ul className="space-y-3">
          {filtered.map((event) => (
            <li key={event.id}>
              <EventCard event={event} locale={locale} now={now} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="card text-ink-2">{t("events_no_results")}</p>
      )}

      {filter === "upcoming" && permanent.length > 0 && (
        <section className="space-y-2" aria-labelledby="permanent-events">
          <h2 id="permanent-events" className="h2">
            {t("events_permanent")}
          </h2>
          <ul className="space-y-3">
            {permanent.map((event) => (
              <li key={event.id}>
                <EventCard event={event} locale={locale} now={now} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </Page>
  );
}

function EventCard({ event, locale, now }: { event: RifqEvent; locale: string; now: Date }) {
  const { t } = useT();
  const status = getEventStatus(event, now);
  const statusKeys: Record<EventStatus, Key> = {
    today: "events_today",
    upcoming: "events_soon",
    past: "events_past",
    permanent: "events_permanent",
    annual: "events_annual_tag",
  };
  const categoryKeys: Record<EventCategory, Key> = {
    comedy: "event_cat_comedy",
    music: "event_cat_music",
    theatre: "event_cat_theatre",
    family: "event_cat_family",
    culture: "event_cat_culture",
    annual: "events_annual",
  };
  const profileKeys: Record<EventProfile, Key> = {
    walking: "events_profile_walking",
    stroller: "events_profile_stroller",
    assistance: "events_profile_assistance",
  };
  const dateLabel = getEventDateLabel(event, locale, t("events_autumn"));

  return (
    <article className="card space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h2 className="h3 min-w-0 flex-1">{event.title}</h2>
        <span className="pill border-gold text-sm">{t(statusKeys[status])}</span>
      </div>
      <div className="flex flex-wrap gap-2 text-sm text-ink-2">
        {dateLabel && (
          <span className="pill">
            <CalendarDays aria-hidden />
            {dateLabel}
          </span>
        )}
        {event.annual && <span className="pill">{t("events_annual_tag")}</span>}
        <span className="pill">{t(categoryKeys[event.category])}</span>
      </div>
      <p className="flex items-start gap-2">
        <MapPin className="mt-0.5 size-5 shrink-0 text-alert" aria-hidden />
        <span className="min-w-0">
          <span className="font-medium">{t("event_venue")}: </span>
          {event.venue}
        </span>
      </p>
      {event.time && (
        <p className="text-sm text-ink-2">
          {t("event_time")}: {event.time}
        </p>
      )}
      {event.age && (
        <p className="text-sm text-ink-2">
          {t("event_age")}: {event.age}
        </p>
      )}
      <p className="text-sm text-ink-2">{t("event_access_unknown")}</p>
      <div className="flex flex-wrap items-center gap-2">
        {event.profiles.map((profile) => (
          <span key={profile} className="pill border-line text-sm">
            {t(profileKeys[profile])}
          </span>
        ))}
      </div>
      <Link
        to="/"
        search={{ view: "transport" }}
        className="btn btn-secondary w-full !justify-start"
      >
        <TicketCheck aria-hidden />
        <span className="min-w-0">
          <span className="block font-semibold">{t("event_trip")}</span>
          <span className="block whitespace-normal text-sm font-normal">
            {t("transport_price_line")}
          </span>
        </span>
      </Link>
    </article>
  );
}
