import { Link } from "@tanstack/react-router";
import { Printer } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useState, type FormEvent } from "react";

import { useT } from "@/lib/rifq/i18n";
import { setDb, today, useDb } from "@/lib/rifq/store";

import { Modal } from "./Modal";
import { Banner, Btn, RadioCards } from "./ui";
const scale = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => ({ value: from + i, label: String(from + i) }));

/** CSAT (clarity + usefulness, 1–5) and NPS (0–10) micro-survey. */
export function SurveySheet({
  open,
  onClose,
  onDone,
}: {
  open: boolean;
  onClose: () => void;
  onDone: () => void;
}) {
  const { t } = useT();
  const [clarity, setClarity] = useState<number | null>(null);
  const [utility, setUtility] = useState<number | null>(null);
  const [nps, setNps] = useState<number | null>(null);
  const [error, setError] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (clarity === null || utility === null || nps === null) {
      setError(true);
      return;
    }
    setDb("surveys", (s) => [...s, { clarity, utility, nps, createdAt: today() }]);
    setClarity(null);
    setUtility(null);
    setNps(null);
    setError(false);
    onDone();
  };

  return (
    <Modal open={open} onClose={onClose} title={t("sv_title")}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <RadioCards
          legend={t("sv_clarity")}
          compact
          value={clarity}
          onChange={setClarity}
          options={scale(1, 5)}
        />
        <RadioCards
          legend={t("sv_utility")}
          compact
          value={utility}
          onChange={setUtility}
          options={scale(1, 5)}
        />
        <RadioCards
          legend={t("sv_nps")}
          compact
          value={nps}
          onChange={setNps}
          options={scale(0, 10)}
          error={error ? t("err_survey") : null}
        />
        <Btn type="submit" variant="primary" className="w-full">
          {t("sv_send")}
        </Btn>
      </form>
    </Modal>
  );
}

/** Printable phygital card. The QR is always pure black on white, whatever the theme. */
export function QrSheet({ placeId, onClose }: { placeId: string | null; onClose: () => void }) {
  const { t } = useT();
  const place = useDb("places").find((p) => p.id === placeId);

  return (
    <Modal open={placeId !== null} onClose={onClose} title={t("qr_title")}>
      {place && (
        <div className="space-y-4">
          <div className="print-card card mx-auto flex max-w-xs flex-col items-center gap-3 text-center">
            <p className="font-display text-lg font-semibold">
              {t(place.status === "verified" ? "qr_verified" : "qr_listed")}
            </p>
            <div className="rounded-2xl bg-[#FFFFFF] p-3">
              <QRCodeSVG
                value={`${window.location.origin}/?place=${encodeURIComponent(place.id)}`}
                size={176}
                bgColor="#FFFFFF"
                fgColor="#000000"
                marginSize={4}
                role="img"
                aria-label={t("qr_alt", { name: place.name })}
              />
            </div>
            <p className="font-semibold">{place.name}</p>
            <p className="text-sm text-ink-2">{t("example_data_short")}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to="/"
              search={{ place: place.id }}
              className="btn btn-primary flex-1"
              onClick={onClose}
            >
              {t("qr_open")}
            </Link>
            <Btn className="flex-1" onClick={() => window.print()}>
              <Printer aria-hidden />
              {t("qr_print")}
            </Btn>
          </div>
        </div>
      )}
    </Modal>
  );
}
