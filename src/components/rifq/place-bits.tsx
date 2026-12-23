import { Link } from "@tanstack/react-router";
import { memo } from "react";
import {
  Building2,
  ChevronRight,
  HeartPulse,
  Info,
  Palette,
  ShieldCheck,
  ShoppingBag,
  TramFront,
  TriangleAlert,
  Utensils,
  type LucideIcon,
} from "lucide-react";

import { useT } from "@/lib/rifq/i18n";
import { placeCategoryLabel } from "@/lib/rifq/place-label";
import type { Cat, Place, Status } from "@/lib/rifq/types";
import { cn } from "@/lib/utils";

export const CAT_ICON: Record<Cat, LucideIcon> = {
  food: Utensils,
  shop: ShoppingBag,
  health: HeartPulse,
  admin: Building2,
  culture: Palette,
  transport: TramFront,
};

const STATUS_ICON: Record<Status, LucideIcon> = {
  verified: ShieldCheck,
  declared: Info,
  to_confirm: TriangleAlert,
};
const STATUS_TONE: Record<Status, string> = {
  verified: "text-primary",
  declared: "text-ink",
  to_confirm: "text-alert",
};

export function StatusBadge({
  status,
  date,
  reported = false,
  source,
}: {
  status: Status;
  date?: string | undefined;
  reported?: boolean;
  source?: "seed" | "osm" | undefined;
}) {
  const { t, lang } = useT();
  const Icon = STATUS_ICON[status];
  const locale = lang === "ary" ? "ar-MA" : lang;
  const label = source === "osm"
    ? t("osm_verified")
    : reported
      ? t("st_reported")
      : status === "verified"
        ? t("accessibility_verified")
        : t(`st_${status}`);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold",
        source === "osm"
          ? "bg-[#A7D7B5] text-[#0A2E24]"
          : status === "verified"
            ? "bg-[#1B7F5A] text-white"
            : "bg-[var(--glass-card)] text-ink",
      )}
    >
      <Icon className="size-3.5 shrink-0" aria-hidden />
      {label}
      {date && (
        <time className="font-normal text-ink-2" dateTime={date}>
          ·{" "}
          {new Intl.DateTimeFormat(locale, {
            dateStyle: "medium",
            ...(date.includes("T") ? { timeStyle: "short" as const } : {}),
          }).format(new Date(date))}
        </time>
      )}
    </span>
  );
}

/** Decorative vector thumbnail (never carries text). */
export function PlaceThumb({ cat, className }: { cat: Cat; className?: string }) {
  const Icon = CAT_ICON[cat];
  return (
    <span
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-2xl bg-brand-navy",
        className,
      )}
      aria-hidden
    >
      <svg viewBox="0 0 48 48" className="absolute inset-0 size-full" focusable="false">
        <path d="M0 36l12-9 10 6 12-12 14 10v17H0z" fill="var(--brand-blue)" />
        <circle cx="38" cy="11" r="5" fill="var(--brand-gold)" />
      </svg>
      <Icon className="relative size-1/2 text-[var(--brand-on)]" />
    </span>
  );
}

export const PlaceCard = memo(function PlaceCard({
  place,
  onOpen,
}: {
  place: Place;
  onOpen?: (id: string) => void;
}) {
  const { t } = useT();
  const body = (
    <>
      <PlaceThumb cat={place.cat} className="size-14" />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{place.name}</span>
        <span className="block text-sm text-ink-2">
          {placeCategoryLabel(place, t)}
          {place.district ? ` · ${t(`d_${place.district}`)}` : ` · ${place.address}`}
        </span>
        {place.source === "osm" && (
          <span className="mt-1 inline-flex rounded-full bg-[#A7D7B5] px-2.5 py-1 text-xs font-semibold text-[#0A2E24]">
            {t("osm_verified")}
          </span>
        )}
        {place.accessibilityNote === "place_access_closed" ? (
          <span className="mt-1 inline-flex text-xs font-semibold text-ink-2">
            {t("place_access_closed")}
          </span>
        ) : (
          <StatusBadge status={place.status} date={place.verifiedAt} source={place.source} />
        )}
      </span>
      <ChevronRight className="size-5 shrink-0 text-ink-2 rtl:rotate-180" aria-hidden />
    </>
  );
  const cls = "card flex w-full items-center gap-3 !p-3 text-start";
  return onOpen ? (
    <button type="button" className={cls} onClick={() => onOpen(place.id)}>
      {body}
    </button>
  ) : (
    <Link to="/map" search={{ place: place.id }} className={cls}>
      {body}
    </Link>
  );
});
