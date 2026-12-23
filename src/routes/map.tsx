import { createFileRoute } from "@tanstack/react-router";
import { Info, LoaderCircle, Search, SlidersHorizontal } from "lucide-react";
import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { PageSkeleton } from "@/components/rifq/PageSkeleton";
import { PlaceCard, StatusBadge } from "@/components/rifq/place-bits";
import { PlaceSheet } from "@/components/rifq/PlaceSheet";
import { Modal } from "@/components/rifq/Modal";
import { Banner, Btn, Chip, Page, Segmented } from "@/components/rifq/ui";
import { useA11y } from "@/lib/rifq/a11y";
import { CATS, CRITS, DISTRICTS, STATUSES } from "@/lib/rifq/data";
import { useT } from "@/lib/rifq/i18n";
import { filterPlaces } from "@/lib/rifq/logic";
import { searchCasablancaOSM, type OSMCategory } from "@/lib/rifq/osm";
import { seo } from "@/lib/rifq/seo";
import { useDb } from "@/lib/rifq/store";
import type { Crit, Place } from "@/lib/rifq/types";

const PlaceMap = lazy(() => import("@/components/rifq/PlaceMap"));

interface MapSearch {
  view?: "list";
  q?: string;
  cat?: string;
  rel?: string;
  crit?: string;
  district?: string;
  profile?: "1";
  place?: string;
  area?: OSMCategory;
}
type Patch = { [K in keyof MapSearch]?: MapSearch[K] | undefined };

const LEGACY_PLACE_CATEGORIES: Record<Place["cat"], OSMCategory> = {
  health: "health",
  transport: "transit",
  food: "food",
  shop: "shopping",
  admin: "admin",
  culture: "culture",
};

function placeCategory(place: Place): OSMCategory {
  return place.discoverCategory ?? LEGACY_PLACE_CATEGORIES[place.cat];
}

export const Route = createFileRoute("/map")({
  validateSearch: (s: Record<string, unknown>): MapSearch => {
    const out: MapSearch = {};
    const str = (k: string): string | undefined => {
      const v = s[k];
      return typeof v === "string" && v ? v : typeof v === "number" ? String(v) : undefined;
    };
    if (s["view"] === "list") out.view = "list";
    if (str("profile") === "1") out.profile = "1";
    if (
      s["area"] === "health" ||
      s["area"] === "parks" ||
      s["area"] === "transit" ||
      s["area"] === "food" ||
      s["area"] === "culture" ||
      s["area"] === "admin" ||
      s["area"] === "shopping" ||
      s["area"] === "hotels" ||
      s["area"] === "mosques"
    )
      out.area = s["area"];
    for (const k of ["q", "cat", "rel", "crit", "district", "place"] as const) {
      const v = str(k);
      if (v) out[k] = v;
    }
    return out;
  },
  head: () =>
    seo(
      "Carte des lieux accessibles — RIFQ Place",
      "Carte et liste des lieux de Maârif, Gautier et du centre-ville de Casablanca avec leurs critères d'accessibilité.",
    ),
  component: MapPage,
});

function MapPage() {
  const { t } = useT();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const places = useDb("places");
  const mobility = useDb("profile");
  const { reduceMotion } = useA11y();
  const [showFilters, setShowFilters] = useState(false);
  const [livePlaces, setLivePlaces] = useState<typeof places>([]);
  const [liveState, setLiveState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const panel = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState(search.q ?? "");
  const area: OSMCategory = search.area ?? "all";
  const set = useCallback(
    (patch: Patch) =>
      void navigate({
        to: ".",
        replace: true,
        search: (prev) => {
          const next: Record<string, string> = {};
          for (const [k, v] of Object.entries({ ...prev, ...patch })) if (v) next[k] = v;
          return next as MapSearch;
        },
      }),
    [navigate],
  );

  useEffect(() => setQuery(search.q ?? ""), [search.q]);
  useEffect(() => {
    if (query === (search.q ?? "")) return;
    const timer = window.setTimeout(() => set({ q: query || undefined }), 200);
    return () => window.clearTimeout(timer);
  }, [query, search.q, set]);

  useEffect(() => {
    if (area === "all" && !search.q) {
      setLivePlaces([]);
      setLiveState("idle");
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      setLiveState("loading");
      void searchCasablancaOSM(area, search.q ?? "", controller.signal)
        .then((found) => {
          if (!controller.signal.aborted) {
            setLivePlaces(found);
            setLiveState("ready");
          }
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;
          console.error("[RIFQ OpenStreetMap search]", error);
          setLivePlaces([]);
          setLiveState("error");
        });
    }, 750);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [area, search.q]);

  const crit = useMemo(
    () => (search.crit ?? "").split(",").filter((c): c is Crit => CRITS.some((x) => x === c)),
    [search.crit],
  );
  const filters = useMemo(
    () => ({
      q: search.q ?? "",
      cat: CATS.find((c) => c === search.cat) ?? null,
      rel: STATUSES.find((c) => c === search.rel) ?? null,
      district: DISTRICTS.find((c) => c === search.district) ?? null,
      crit,
      profile: search.profile === "1" && mobility !== null,
    }),
    [search.q, search.cat, search.rel, search.district, search.profile, crit, mobility],
  );
  const allPlaces = useMemo(() => {
    const ids = new Set(places.map((place) => place.id));
    return [...places, ...livePlaces.filter((place) => !ids.has(place.id))];
  }, [places, livePlaces]);
  const results = useMemo(
    () =>
      filterPlaces(
        allPlaces.filter((place) => area === "all" || placeCategory(place) === area),
        filters,
        mobility,
      ),
    [allPlaces, filters, mobility, area],
  );
  const active = allPlaces.find((p) => p.id === search.place);
  const list = search.view === "list";
  const activeCount =
    crit.length +
    [filters.cat, filters.rel, filters.district].filter(Boolean).length +
    (filters.profile ? 1 : 0);
  const openPlace = useCallback((id: string) => set({ place: id }), [set]);

  useEffect(() => {
    if (showFilters) panel.current?.focus();
  }, [showFilters]);

  return (
    <Page title={t("map_title")}>
      <Banner tone="alert" icon={<Info />}>
        <p>{t("example_data_banner")}</p>
        <p className="mt-1 font-semibold">{t("places_osm_notice")}</p>
        <p className="mt-1">{t("places_sources")}</p>
      </Banner>

      <div className="relative">
        <label htmlFor="place-search" className="sr-only">
          {t("search_label")}
        </label>
        <Search
          className="pointer-events-none absolute start-3.5 top-1/2 size-5 -translate-y-1/2 text-ink-2"
          aria-hidden
        />
        <input
          id="place-search"
          type="search"
          className="field !ps-11"
          placeholder={t("search_label")}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Segmented
          label={t("view_label")}
          value={list ? "list" : "map"}
          onChange={(v) => set({ view: v === "list" ? "list" : undefined })}
          options={[
            { value: "map", label: t("view_map") },
            { value: "list", label: t("view_list") },
          ]}
        />
        <Btn
          aria-expanded={showFilters}
          onClick={() => setShowFilters((v) => !v)}
          className="!rounded-full"
        >
          <SlidersHorizontal aria-hidden />
          {t("filter")}
          {activeCount > 0 && ` (${activeCount})`}
        </Btn>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label={t("places_filter_all")}>
        {(
          [
            "all",
            "health",
            "parks",
            "transit",
            "food",
            "culture",
            "admin",
            "shopping",
            "hotels",
            "mosques",
          ] as const
        ).map((category) => (
          <Chip
            key={category}
            pressed={area === category}
            onClick={() => set({ area: category === "all" ? undefined : category })}
          >
            {t(`places_filter_${category}`)}
          </Chip>
        ))}
      </div>

      {liveState === "loading" && (
        <p role="status" className="flex items-center gap-2 text-sm text-ink-2">
          <LoaderCircle className="size-4 animate-spin" aria-hidden />
          {t("places_loading")}
        </p>
      )}
      {liveState === "error" && (
        <Banner tone="alert" icon={<Info />}>
          {t("places_offline")}
        </Banner>
      )}
      {area === "transit" && (
        <Banner tone="info" icon={<Info />}>
          {t("places_transit_note")}
        </Banner>
      )}

      {showFilters && (
        <div
          ref={panel}
          tabIndex={-1}
          role="region"
          aria-label={t("filter")}
          className="card space-y-3"
        >
          <FilterRow label={t("f_district")}>
            {DISTRICTS.map((d) => (
              <Chip
                key={d}
                pressed={filters.district === d}
                onClick={() => set({ district: filters.district === d ? undefined : d })}
              >
                {t(`d_${d}`)}
              </Chip>
            ))}
          </FilterRow>
          <FilterRow label={t("f_cat")}>
            {CATS.map((c) => (
              <Chip
                key={c}
                pressed={filters.cat === c}
                onClick={() => set({ cat: filters.cat === c ? undefined : c })}
              >
                {t(`cat_${c}`)}
              </Chip>
            ))}
          </FilterRow>
          <FilterRow label={t("f_rel")}>
            {STATUSES.map((s) => (
              <Chip
                key={s}
                pressed={filters.rel === s}
                onClick={() => set({ rel: filters.rel === s ? undefined : s })}
              >
                {t(`st_${s}`)}
              </Chip>
            ))}
          </FilterRow>
          <FilterRow label={t("f_crit")}>
            {CRITS.map((c) => {
              const on = crit.includes(c);
              const next = on ? crit.filter((x) => x !== c) : [...crit, c];
              return (
                <Chip
                  key={c}
                  pressed={on}
                  onClick={() => set({ crit: next.join(",") || undefined })}
                >
                  {t(`cr_${c}`)}
                </Chip>
              );
            })}
          </FilterRow>
          <FilterRow label={t("f_profile")}>
            <Chip
              pressed={filters.profile}
              disabled={mobility === null}
              onClick={() => set({ profile: filters.profile ? undefined : "1" })}
            >
              {mobility ? t(`mo_${mobility}`) : t("f_profile_none")}
            </Chip>
          </FilterRow>
          <Btn
            variant="ghost"
            onClick={() =>
              set({
                cat: undefined,
                rel: undefined,
                crit: undefined,
                district: undefined,
                profile: undefined,
                q: undefined,
                area: undefined,
              })
            }
          >
            {t("f_clear")}
          </Btn>
        </div>
      )}

      <p role="status" className="font-medium">
        {t("places_count", { n: results.length })}
      </p>

      {list ? (
        results.length === 0 ? (
          <p className="card text-ink-2">{t("no_results")}</p>
        ) : (
          <ul className="space-y-2">
            {results.map((p) => (
              <li key={p.id}>
                <PlaceCard place={p} onOpen={openPlace} />
              </li>
            ))}
          </ul>
        )
      ) : (
        <>
          <Suspense fallback={<PageSkeleton label={t("loading")} />}>
            <PlaceMap
              places={results}
              reduceMotion={reduceMotion}
              onSelect={(id) => set({ place: id })}
              onFilter={() => setShowFilters(true)}
            />
          </Suspense>
          <ul className="flex flex-wrap gap-x-4 gap-y-1" aria-label={t("f_rel")}>
            {STATUSES.map((s) => (
              <li key={s}>
                <StatusBadge status={s} />
              </li>
            ))}
          </ul>
          <Btn className="w-full" onClick={() => set({ view: "list" })}>
            {t("see_list")}
          </Btn>
        </>
      )}

      <Modal
        open={Boolean(active)}
        onClose={() => set({ place: undefined })}
        title={active?.name ?? ""}
      >
        {active && <PlaceSheet place={active} />}
      </Modal>
    </Page>
  );
}

function FilterRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-1 text-sm font-semibold">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
