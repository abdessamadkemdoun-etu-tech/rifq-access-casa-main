import { Link } from "@tanstack/react-router";
import {
  Check,
  CircleHelp,
  DoorOpen,
  ExternalLink,
  Heart,
  Navigation,
  QrCode,
  Share2,
  Star,
  TriangleAlert,
  X,
} from "lucide-react";
import { useState, type FormEvent } from "react";

import { CRITS } from "@/lib/rifq/data";
import { useT } from "@/lib/rifq/i18n";
import { placeCategoryLabel } from "@/lib/rifq/place-label";
import { setDb, today, toggleFavorite, uid, useDb } from "@/lib/rifq/store";
import type { CritVal, Place } from "@/lib/rifq/types";

import { PlaceThumb, StatusBadge } from "./place-bits";
import { Banner, Btn, Field, RadioCards, Stars } from "./ui";
import { useUi } from "./ui-context";

const VAL_ICON: Record<CritVal, typeof Check> = { yes: Check, no: X, unknown: CircleHelp };
const VAL_TONE: Record<CritVal, string> = {
  yes: "text-primary",
  no: "text-error",
  unknown: "text-ink-2",
};

export function PlaceSheet({ place }: { place: Place }) {
  const { t } = useT();
  const ui = useUi();
  const fav = useDb("favorites").includes(place.id);
  const alerts = useDb("reports")
    .filter((r) => r.placeId === place.id && r.status !== "rejected")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const reviews = useDb("reviews").filter((r) => r.placeId === place.id);
  const history = [
    ...alerts.flatMap((report) =>
      (report.history ?? [{ action: "submitted" as const, createdAt: report.createdAt }]).map(
        (event) => ({
          id: `${report.id}-${event.createdAt}-${event.action}`,
          createdAt: event.createdAt,
          label: t(`report_event_${event.action}`),
        }),
      ),
    ),
    ...reviews.map((review) => ({
      id: review.id,
      createdAt: review.createdAt,
      label: t("review_saved"),
    })),
  ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const [stars, setStars] = useState<number | null>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (stars === null) {
      setError(true);
      return;
    }
    setDb("reviews", (r) => [
      { id: uid(), placeId: place.id, stars, text: text.trim(), createdAt: today() },
      ...r,
    ]);
    setStars(null);
    setText("");
    setError(false);
    ui.announce(t("review_saved"));
  };

  const sharePlace = async () => {
    const url = `${window.location.origin}/?place=${encodeURIComponent(place.id)}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: place.name, text: t("share_place_message"), url });
        ui.announce(t("share_place_done"));
        return;
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
    try {
      await navigator.clipboard.writeText(url);
      ui.announce(t("share_place_done"));
    } catch (error) {
      ui.announce(t("share_place_failed"));
    }
  };

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-center gap-3">
        <PlaceThumb cat={place.cat} className="size-16" />
        <div className="min-w-0 text-sm text-ink-2">
          <p>
            {placeCategoryLabel(place, t)}
            {place.district ? ` · ${t(`d_${place.district}`)}` : ""}
          </p>
          <p>{place.address}</p>
        </div>
      </div>

      <Banner
        tone={place.status === "verified" ? "ok" : place.status === "declared" ? "info" : "alert"}
        icon={<span />}
      >
        <StatusBadge
          status={place.status}
          date={place.status === "to_confirm" ? alerts[0]?.createdAt : place.verifiedAt}
          reported={alerts.length > 0}
        />
        <p className="text-ink-2">{t("example_data_short")}</p>
      </Banner>

      <p>{place.accessibilityNote ? t(place.accessibilityNote) : t(`note_${place.note}`)}</p>
      {place.featureKey && (
        <p className="pill w-fit max-w-full whitespace-normal">{t(place.featureKey)}</p>
      )}
      {place.source === "osm" && (
        <Banner tone="alert" icon={<TriangleAlert />}>
          <p className="font-semibold">{t("places_osm_notice")}</p>
          <p>{t("places_sources")}</p>
        </Banner>
      )}

      <section aria-labelledby="crit-h" className="space-y-2">
        <h3 id="crit-h" className="h3">
          {t("criteria_h")}
        </h3>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,9.5rem),1fr))] gap-2">
          {CRITS.map((c) => {
            const v = place.criteria[c];
            const Icon = VAL_ICON[v];
            return (
              <li key={c} className="card !rounded-2xl !p-3">
                <p className="text-sm font-medium">{t(`cr_${c}`)}</p>
                <p className={`flex items-center gap-1 font-semibold ${VAL_TONE[v]}`}>
                  <Icon className="size-4 shrink-0" aria-hidden />
                  {t(`cv_${v}`)}
                </p>
              </li>
            );
          })}
          <li className="card !rounded-2xl !p-3">
            <p className="text-sm font-medium">{t("door_width")}</p>
            <p className="flex items-center gap-1 font-semibold">
              <DoorOpen className="size-4 shrink-0" aria-hidden />
              {place.doorWidthCm ? `${place.doorWidthCm} cm` : t("cv_unknown")}
            </p>
          </li>
        </ul>
      </section>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,9.5rem),1fr))] gap-2">
        <Btn
          aria-pressed={fav}
          onClick={() => ui.announce(t(toggleFavorite(place.id) ? "fav_added" : "fav_removed"))}
        >
          <Heart className={fav ? "fill-current" : ""} aria-hidden />
          {t(fav ? "fav_remove" : "fav_add")}
        </Btn>
        <Link
          to="/report"
          search={{
            place: place.id,
            ...(place.source === "osm" && place.reportLabel
              ? { placeName: place.reportLabel }
              : {}),
          }}
          className="btn btn-secondary"
        >
          <TriangleAlert aria-hidden />
          {t("report_obstacle")}
        </Link>
        <Btn onClick={() => ui.qr(place.id)}>
          <QrCode aria-hidden />
          {t("qr_btn")}
        </Btn>
        <Btn onClick={() => void sharePlace()}>
          <Share2 aria-hidden />
          {t("share_place")}
        </Btn>
        {place.lat !== undefined && place.lng !== undefined && (
          <a
            className="btn btn-secondary"
            href={`https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Navigation aria-hidden />
            {t("itinerary")}
            <ExternalLink aria-hidden />
            <span className="sr-only">{t("external")}</span>
          </a>
        )}
      </div>

      <Link
        to="/"
        search={{ view: "transport" }}
        className="card flex flex-wrap items-center justify-between gap-2 !p-3"
      >
        <span className="font-semibold">{t("event_trip")}</span>
        <span className="text-sm text-ink-2">{t("transport_price_line")}</span>
      </Link>

      {alerts.length > 0 && (
        <section aria-labelledby="alerts-h" className="space-y-2">
          <h3 id="alerts-h" className="h3">
            {t("alerts_h")}
          </h3>
          {alerts.map((r) => (
            <Banner key={r.id} tone="alert" icon={<TriangleAlert />}>
              <p className="font-semibold">
                {t(`ob_${r.type}`)} ·{" "}
                {t(r.status === "pending" ? "alert_pending" : "alert_confirmed")}
              </p>
              <p>{r.description}</p>
            </Banner>
          ))}
        </section>
      )}

      <section aria-labelledby="place-history-h" className="space-y-2">
        <h3 id="place-history-h" className="h3">
          {t("record_history")}
        </h3>
        <ol className="space-y-2">
          {place.verifiedAt && (
            <li className="card !rounded-2xl !p-3">
              <p className="font-medium">{t("place_last_checked")}</p>
              <time className="text-sm text-ink-2" dateTime={place.verifiedAt}>
                {place.verifiedAt}
              </time>
            </li>
          )}
          {history.map((event) => (
            <li key={event.id} className="card !rounded-2xl !p-3">
              <p className="font-medium">{event.label}</p>
              <time className="text-sm text-ink-2" dateTime={event.createdAt}>
                {event.createdAt}
              </time>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="rev-h" className="space-y-3">
        <h3 id="rev-h" className="h3">
          {t("reviews_h")}
        </h3>
        {reviews.length === 0 && <p className="text-ink-2">{t("no_reviews")}</p>}
        <ul className="space-y-2">
          {reviews.map((r) => (
            <li key={r.id} className="card !rounded-2xl !p-3">
              <Stars value={r.stars} />
              {r.text && <p>{r.text}</p>}
              <p className="text-sm text-ink-2">{r.createdAt}</p>
            </li>
          ))}
        </ul>
        <form onSubmit={submit} className="card space-y-3" noValidate>
          <RadioCards
            legend={t("review_stars")}
            compact
            value={stars}
            onChange={setStars}
            error={error ? t("err_stars") : null}
            options={[1, 2, 3, 4, 5].map((n) => ({
              value: n,
              label: String(n),
              icon: <Star className="text-alert" aria-hidden />,
            }))}
          />
          <Field label={t("review_text")}>
            {(f) => (
              <textarea
                {...f}
                rows={2}
                className="field"
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
            )}
          </Field>
          <Btn type="submit" variant="primary" className="w-full">
            {t("review_send")}
          </Btn>
        </form>
      </section>
    </div>
  );
}
