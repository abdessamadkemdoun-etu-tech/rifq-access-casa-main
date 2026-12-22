import { createFileRoute } from "@tanstack/react-router";
import { Suspense, lazy } from "react";

import { PageSkeleton } from "@/components/rifq/PageSkeleton";
import { Page } from "@/components/rifq/ui";
import { useT } from "@/lib/rifq/i18n";
import { diagnostic } from "@/lib/rifq/logic";
import { seo } from "@/lib/rifq/seo";
import { useDb } from "@/lib/rifq/store";

export const Route = createFileRoute("/dashboard")({
  head: () =>
    seo(
      "Tableau de bord — RIFQ",
      "Indicateurs issus des lieux, signalements et réservations enregistrés dans RIFQ.",
    ),
  component: DashboardPage,
});

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="card !rounded-2xl !p-3">
      <dd className="font-display text-2xl font-semibold">{value}</dd>
      <dt className="text-sm text-ink-2">{label}</dt>
    </div>
  );
}
const GRID = "grid grid-cols-[repeat(auto-fill,minmax(min(100%,8.5rem),1fr))] gap-2";
const DistrictChart = lazy(() => import("@/components/rifq/DistrictChart"));

function DashboardPage() {
  const { t } = useT();
  const places = useDb("places");
  const reports = useDb("reports");
  const reviews = useDb("reviews");
  const favorites = useDb("favorites");
  const bookings = useDb("bookings");
  const verified = places.filter((place) => place.status === "verified").length;
  const diag = diagnostic(places).map((d) => ({ ...d, name: t(`d_${d.district}`) }));

  return (
    <Page title={t("dr_kpi")}>
      <section aria-labelledby="live-h" className="space-y-2">
        <h2 id="live-h" className="h2">
          {t("kp_live_h")}
        </h2>
        <dl className={GRID}>
          <Stat value={places.length} label={t("stat_venues")} />
          <Stat value={verified} label={t("stat_verified")} />
          <Stat value={reports.length} label={t("stat_reports")} />
          <Stat value={favorites.length} label={t("nav_fav")} />
          <Stat value={bookings.length} label={t("k_bookings")} />
          <Stat value={reviews.length} label={t("reviews_h")} />
        </dl>
      </section>

      <section aria-labelledby="b2g-h" className="space-y-2">
        <h2 id="b2g-h" className="h2">
          {t("kp_b2g_h")}
        </h2>
        <p className="text-ink-2">{t("kp_b2g_p")}</p>
        <Suspense fallback={<PageSkeleton label={t("loading")} />}>
          <DistrictChart data={diag} />
        </Suspense>
        <div className="card overflow-x-auto !p-2">
          <table>
            <caption className="p-2 text-start text-sm font-semibold">{t("kp_b2g_cap")}</caption>
            <thead>
              <tr>
                <th scope="col">{t("f_district")}</th>
                <th scope="col">{t("cr_ramp")}</th>
                <th scope="col">{t("cr_elevator")}</th>
                <th scope="col">{t("cr_toilets")}</th>
              </tr>
            </thead>
            <tbody>
              {diag.map((d) => (
                <tr key={d.district}>
                  <th scope="row">{d.name}</th>
                  <td>{d.ramp}</td>
                  <td>{d.elevator}</td>
                  <td>{d.toilets}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </Page>
  );
}
