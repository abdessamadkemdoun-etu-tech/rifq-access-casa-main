import { Link, createFileRoute } from "@tanstack/react-router";
import { Suspense, lazy } from "react";

import { Page } from "@/components/rifq/ui";
import { useT } from "@/lib/rifq/i18n";
import { seo } from "@/lib/rifq/seo";
import { SERVICES } from "@/components/rifq/service-meta";
import { PageSkeleton } from "@/components/rifq/PageSkeleton";

const ServicePage = lazy(() =>
  import("@/components/rifq/Services").then((module) => ({ default: module.ServicePage })),
);

export const Route = createFileRoute("/services/$id")({
  head: ({ params }) => {
    const svc = SERVICES.find((s) => s.id === params.id);
    return seo(
      `${svc?.name ?? "Service"} — RIFQ`,
      `${svc?.name ?? "RIFQ"} : informations de service et demandes à Casablanca.`,
    );
  },
  component: ServiceRoute,
});

function ServiceRoute() {
  const { id } = Route.useParams();
  const { t } = useT();
  const svc = SERVICES.find((s) => s.id === id);
  if (!svc) {
    return (
      <Page title={t("not_found")}>
        <Link to="/" search={{}} className="btn btn-primary w-full">
          {t("back_home")}
        </Link>
      </Page>
    );
  }
  return (
    <Suspense fallback={<PageSkeleton label={t("loading")} />}>
      <ServicePage key={svc.id} id={svc.id} />
    </Suspense>
  );
}
