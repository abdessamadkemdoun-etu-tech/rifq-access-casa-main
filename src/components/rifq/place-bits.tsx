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
}: {
  status: Status;
  date?: string | undefined;
  reported?: boolean;
}) {
  const { t, lang } = useT();
  const Icon = STATUS_ICON[status];
  const locale = lang === "ary" ? "ar-MA" : lang;
  return (
    <span
      className={cn("inline-flex items-center gap-1 text-sm font-semibold", STATUS_TONE[status])}
    >
      <Icon className="size-4 shrink-0" aria-hidden />
      {t(reported ? "st_reported" : `st_${status}`)}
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
          <span className="pill mt-1 !min-h-0 text-xs">{t("places_osm_notice")}</span>
        )}
        <StatusBadge status={place.status} date={place.verifiedAt} />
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
