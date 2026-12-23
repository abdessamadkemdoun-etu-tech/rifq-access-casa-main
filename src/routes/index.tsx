import { Link, createFileRoute } from "@tanstack/react-router";
import {
  Activity,
  BadgeCheck,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Sparkles,
  UserRound,
} from "lucide-react";
import { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";

import { PageSkeleton } from "@/components/rifq/PageSkeleton";
import { StatusBadge } from "@/components/rifq/place-bits";
import { Btn, Segmented } from "@/components/rifq/ui";
import { SERVICES } from "@/components/rifq/service-meta";
import { EVENTS, getEventDateLabel, getEventStatus } from "@/lib/rifq/events";
import { useT } from "@/lib/rifq/i18n";
import { seo } from "@/lib/rifq/seo";
import { useDb } from "@/lib/rifq/store";

interface HomeSearch {
  view?: string;
  place?: string;
}

const AccountPage = lazy(() =>
  import("@/components/rifq/AccountPage").then((module) => ({ default: module.AccountPage })),
);
const ServicePage = lazy(() =>
  import("@/components/rifq/Services").then((module) => ({ default: module.ServicePage })),
);
const PlaceSheet = lazy(() =>
  import("@/components/rifq/PlaceSheet").then((module) => ({ default: module.PlaceSheet })),
);
const Modal = lazy(() =>
  import("@/components/rifq/Modal").then((module) => ({ default: module.Modal })),
);

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): HomeSearch => {
    const view = typeof search["view"] === "string" ? search["view"] : undefined;
    const place = typeof search["place"] === "string" ? search["place"] : undefined;
    return { ...(view ? { view } : {}), ...(place ? { place } : {}) };
  },
  head: () =>
    seo(
      "RIFQ — Ensemble vers une ville inclusive",
      "Informations d'accessibilité et de mobilité à Casablanca, lieux, signalements et services.",
    ),
  component: Home,
});

/** Decorative pilot-zone illustration: streets plus the three marker shapes. No text. */
function MapArt() {
  return (
    <svg
      viewBox="0 0 320 120"
      className="h-28 w-full rounded-2xl"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      focusable="false"
    >
      <rect width="320" height="120" fill="var(--surface-soft)" />
      <g stroke="var(--accent)" strokeWidth="10" fill="none" strokeLinecap="round">
        <path d="M-10 86C60 70 110 96 170 70s110-30 170-14" />
        <path d="M60-10c8 46-6 80 14 140M210-10c-10 50 18 86 4 140" />
      </g>
      <g stroke="var(--border)" strokeWidth="2" fill="none" opacity="0.7">
        <path d="M-10 40h340M120-10v140M270-10v140" />
      </g>
      <circle
        cx="84"
        cy="54"
        r="13"
        fill="var(--primary)"
        stroke="var(--on-primary)"
        strokeWidth="3"
      />
      <rect x="158" y="26" width="24" height="24" rx="5" fill="var(--primary)" />
      <path
        d="M244 62l15 26h-30z"
        fill="var(--primary)"
        stroke="var(--on-primary)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Home() {
  const { t, lang } = useT();
  const navigate = Route.useNavigate();
  const places = useDb("places");
  const reports = useDb("reports");
  const bookings = useDb("bookings");
  const reviews = useDb("reviews");
  const { view } = Route.useSearch();
  const { place: placeId } = Route.useSearch();
  const service = SERVICES.find((item) => item.id === view);
  const place = places.find((item) => item.id === placeId);
  const [feed, setFeed] = useState<"all" | "places" | "services" | "activity">("all");
  const [eventDate, setEventDate] = useState(() => new Date());
  const carousel = useRef<HTMLDivElement>(null);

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
    const timer = window.setTimeout(
      () => setEventDate(new Date()),
      nextMidnight - current.getTime(),
    );
    return () => window.clearTimeout(timer);
  }, [eventDate]);

  const verified = useMemo(() => places.filter((item) => item.status === "verified"), [places]);
  const recentChecks = useMemo(() => {
    const cutoff = Date.now() - 90 * 24 * 60 * 60 * 1000;
    return verified.filter(
      (item) => item.verifiedAt !== undefined && Date.parse(item.verifiedAt) >= cutoff,
    ).length;
  }, [verified]);
  const activeBookings = useMemo(
    () => bookings.filter((item) => item.status !== "cancelled"),
    [bookings],
  );
  const contributions = reports.length + reviews.length;
  const myReports = useMemo(() => reports.filter((report) => report.mine), [reports]);
  const myResolvedReports = useMemo(
    () => myReports.filter((report) => report.status === "approved"),
    [myReports],
  );
  const reportsByPlace = useMemo(() => {
    const byPlace = new Map<string, { date: string; reported: boolean }>();
    for (const report of reports) {
      if (!report.placeId || report.status === "rejected") continue;
      const current = byPlace.get(report.placeId);
      byPlace.set(report.placeId, {
        date:
          !current || report.createdAt.localeCompare(current.date) > 0
            ? report.createdAt
            : current.date,
        reported: true,
      });
    }
    return byPlace;
  }, [reports]);
  const lastUpdated = useMemo(
    () =>
      [
        ...places.map((item) => item.verifiedAt),
        ...reports.map((item) => item.createdAt),
        ...bookings.map((item) => item.createdAt),
        ...reviews.map((item) => item.createdAt),
      ]
        .filter((date): date is string => Boolean(date))
        .sort()
        .at(-1),
    [places, reports, bookings, reviews],
  );
  const recentDate = useMemo(
    () =>
      lastUpdated
        ? new Intl.DateTimeFormat(lang === "ary" ? "ar-MA" : lang, {
            dateStyle: "medium",
          }).format(new Date(lastUpdated))
        : t("no_data"),
    [lastUpdated, lang, t],
  );
  const showPlaces = feed === "all" || feed === "places";
  const showServices = feed === "all" || feed === "services";
  const showActivity = feed === "all" || feed === "activity";
  const featuredEvents = EVENTS.map((event) => ({
    event,
    status: getEventStatus(event, eventDate),
  }))
    .filter(({ status }) => status === "today" || status === "upcoming")
    .slice(0, 6);
  const eventLocale = lang === "ary" ? "ar-MA" : lang === "zgh" ? "fr" : lang;

  if (view === "account") {
    return (
      <Suspense fallback={<PageSkeleton label={t("loading")} />}>
        <AccountPage />
      </Suspense>
    );
  }
  if (service) {
    return (
      <Suspense fallback={<PageSkeleton label={t("loading")} />}>
        <ServicePage key={service.id} id={service.id} />
      </Suspense>
    );
  }

  return (
    <div className="space-y-4 pt-4">
      <h1 className="sr-only">RIFQ — {t("slogan")}</h1>
      <div className="brand-accent-bar mx-auto w-20" aria-hidden />
      <p className="text-center text-sm text-ink-2">{t("slogan")}</p>
      <Segmented
        label={t("home_feed")}
        value={feed}
        onChange={setFeed}
        options={[
          { value: "all", label: t("feed_all") },
          { value: "places", label: t("feed_places") },
          { value: "services", label: t("feed_services") },
          { value: "activity", label: t("feed_activity") },
        ]}
      />
      <span className="pill">
        <MapPin className="text-alert" aria-hidden />
        Casablanca · Maârif / Gautier
      </span>
      <Link to="/assistant" className="btn btn-secondary w-full !justify-start">
        <Sparkles aria-hidden />
        <span className="min-w-0 flex-1 text-start">{t("assistant")}</span>
        <ChevronRight className="rtl:rotate-180" aria-hidden />
      </Link>
      <Link to="/" search={{ view: "account" }} className="btn btn-secondary w-full !justify-start">
        <UserRound aria-hidden />
        <span className="min-w-0 flex-1 text-start">{t("dr_account")}</span>
        <ChevronRight className="rtl:rotate-180" aria-hidden />
      </Link>

      {feed === "all" && (
        <section aria-labelledby="pulse-h" className="card space-y-3">
          <div className="flex items-center gap-2">
            <Activity className="size-5 text-primary" aria-hidden />
            <h2 id="pulse-h" className="h2">
              {t("live_pulse")}
            </h2>
          </div>
          <dl className="grid grid-cols-2 gap-2 text-center">
            <div className="rounded-2xl bg-surface-2 p-3">
              <dd className="tabular-nums font-display text-2xl font-semibold">
                {verified.length}
              </dd>
              <dt className="text-sm text-ink-2">{t("stat_verified")}</dt>
            </div>
            <div className="rounded-2xl bg-surface-2 p-3">
              <dd className="tabular-nums font-display text-2xl font-semibold">{recentChecks}</dd>
              <dt className="text-sm text-ink-2">{t("recent_checks")}</dt>
            </div>
            <div className="rounded-2xl bg-surface-2 p-3">
              <dd className="tabular-nums font-display text-2xl font-semibold">
                {activeBookings.length}
              </dd>
              <dt className="text-sm text-ink-2">{t("active_bookings")}</dt>
            </div>
            <div className="rounded-2xl bg-surface-2 p-3">
              <dd className="tabular-nums font-display text-2xl font-semibold">{contributions}</dd>
              <dt className="text-sm text-ink-2">{t("community_updates")}</dt>
            </div>
          </dl>
          <p className="text-sm text-ink-2">{t("last_updated", { date: recentDate })}</p>
          <div className="flex flex-wrap gap-2">
            <span className="pill">
              {t("my_reports")}: {myReports.length}
            </span>
            <span className="pill">
              {t("my_reports_resolved")}: {myResolvedReports.length}
            </span>
          </div>
        </section>
      )}

      {feed === "all" && (
        <section className="space-y-2" aria-labelledby="jump-h">
          <h2 id="jump-h" className="h2">
            {t("jump_back")}
          </h2>
          <div className="grid grid-cols-2 gap-2">
            <Link to="/map" className="card flex min-h-20 items-center gap-2 !p-3">
              <MapPin className="text-alert" aria-hidden />
              <span>{t("explore_map")}</span>
            </Link>
            <Link to="/bookings" className="card flex min-h-20 items-center gap-2 !p-3">
              <CalendarDays aria-hidden />
              <span>{t("dr_bookings")}</span>
            </Link>
          </div>
        </section>
      )}

      {feed === "all" && featuredEvents.length > 0 && (
        <section className="card space-y-3" aria-labelledby="events-home-h">
          <div className="flex items-center justify-between gap-2">
            <h2 id="events-home-h" className="h2">
              {t("events_title")}
            </h2>
            <Link to="/events" className="pill">
              {t("events_open")}
            </Link>
          </div>
          <div className="home-carousel">
            {featuredEvents.map(({ event, status }) => (
              <Link
                key={event.id}
                to="/events"
                className="card home-place-card !min-w-[min(78vw,17rem)]"
              >
                <span className="font-semibold">{event.title}</span>
                <span className="text-sm text-ink-2">
                  {getEventDateLabel(event, eventLocale, t("events_autumn"))}
                </span>
                <span className="pill w-fit">
                  {t(status === "today" ? "events_today" : "events_soon")}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {showPlaces && (
        <section aria-labelledby="place-h" className="card space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 id="place-h" className="h2">
              RIFQ Place
            </h2>
            <div className="flex gap-1">
              <Btn
                aria-label={t("previous_places")}
                onClick={() => carousel.current?.scrollBy({ left: -280, behavior: "smooth" })}
              >
                <ChevronLeft aria-hidden />
              </Btn>
              <Btn
                aria-label={t("next_places")}
                onClick={() => carousel.current?.scrollBy({ left: 280, behavior: "smooth" })}
              >
                <ChevronRight aria-hidden />
              </Btn>
            </div>
          </div>
          {feed === "all" && <MapArt />}
          <p className="text-ink-2">{t("place_sum")}</p>
          <div ref={carousel} className="home-carousel">
            {places.map((item) => {
              const placeReport = reportsByPlace.get(item.id);
              return (
                <Link
                  key={item.id}
                  to="/"
                  search={{ place: item.id }}
                  className="card home-place-card"
                >
                  <BadgeCheck className="size-5 text-primary" aria-hidden />
                  <span className="font-semibold">{item.name}</span>
                  {item.district && (
                    <span className="text-sm text-ink-2">{t(`d_${item.district}`)}</span>
                  )}
                  <StatusBadge
                    status={item.status}
                    date={item.status === "to_confirm" ? placeReport?.date : item.verifiedAt}
                    reported={placeReport?.reported ?? false}
                  />
                </Link>
              );
            })}
          </div>
          <dl className="grid grid-cols-3 gap-2 text-center">
            {[
              { n: places.length, label: t("stat_venues") },
              { n: verified.length, label: t("stat_verified") },
              { n: reports.length, label: t("stat_reports") },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl bg-surface-2 p-2 hc:border-2 hc:border-line"
              >
                <dd className="tabular-nums font-display text-2xl font-semibold">{stat.n}</dd>
                <dt className="text-sm text-ink-2">{stat.label}</dt>
              </div>
            ))}
          </dl>
          <Link to="/map" className="btn btn-primary w-full">
            {t("explore_map")}
          </Link>
        </section>
      )}

      {showServices && (
        <>
          <h2 className="h2">{t("services_h")}</h2>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,9.5rem),1fr))] gap-3">
            {SERVICES.map((s) => (
              <li key={s.id}>
                <Link to="/" search={{ view: s.id }} className="card flex h-full flex-col gap-2">
                  <span className={`service-banner service-${s.id}`}>
                    <s.icon className="size-6" aria-hidden />
                    <span>{s.name}</span>
                  </span>
                  <span className="text-sm text-ink-2">{t(s.sum)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}

      {showActivity && (
        <section className="card space-y-2" aria-labelledby="activity-h">
          <h2 id="activity-h" className="h2">
            {t("feed_activity")}
          </h2>
          <p>
            {t("active_bookings")}:{" "}
            <strong className="tabular-nums">{activeBookings.length}</strong>
          </p>
          <p>
            {t("reports_resolved")}:{" "}
            <strong className="tabular-nums">
              {reports.filter((item) => item.status === "approved").length}
            </strong>
          </p>
          <Link to="/bookings" className="btn btn-secondary w-full">
            {t("dr_bookings")}
          </Link>
        </section>
      )}

      {place && (
        <Modal
          open
          onClose={() => void navigate({ to: "/", search: {}, replace: true })}
          title={place.name}
        >
          <Suspense fallback={<PageSkeleton label={t("loading")} />}>
            <PlaceSheet place={place} />
          </Suspense>
        </Modal>
      )}
    </div>
  );
}
