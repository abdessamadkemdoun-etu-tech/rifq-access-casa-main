import { Link } from "@tanstack/react-router";
import { BadgeCheck, Camera, CameraOff, Check, Flag, Info, Scale, Send, Siren } from "lucide-react";

import { advanceStep } from "@/lib/rifq/booking-helpers";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";

import {
  AGENCIES,
  HEALTH_PROS,
  INTERPRETERS,
  NEEDS,
  OPERATORS,
  RESPITE,
  type Need,
} from "@/lib/rifq/data";
import { useT, type Key } from "@/lib/rifq/i18n";
import { setDb, today, uid, useDb } from "@/lib/rifq/store";
import type { ServiceId } from "@/lib/rifq/types";

import { SERVICES, TRANSPORT_STEPS } from "./service-meta";
import { PlaceSelect } from "./PlaceSelect";
import { Modal } from "./Modal";
import { Banner, Btn, Chip, Field, Page, Segmented, Stepper } from "./ui";
import { useUi } from "./ui-context";

export { SERVICES, TRANSPORT_STEPS };

/** A provider offer with a date field and a direct booking request. */
function Offer({
  service,
  name,
  sub,
  price,
  unit,
  extra,
  guard,
  children,
}: {
  service: ServiceId;
  name: string;
  sub?: string;
  price: number | null; // null = appointment request, never a checkout
  unit?: string;
  extra?: string;
  guard?: () => boolean;
  children?: ReactNode;
}) {
  const { t } = useT();
  const ui = useUi();
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState("");
  const [error, setError] = useState(false);

  const create = () => {
    const id = uid();
    const timestamp = new Date().toISOString();
    setDb("bookings", (list) => [
      {
        id,
        receiptNumber: `RIFQ-${today().replaceAll("-", "")}-${id.slice(-6).toUpperCase()}`,
        service,
        title: name,
        detail: [date, extra].filter(Boolean).join(" · "),
        price,
        status: "requested" as const,
        createdAt: today(),
        history: [{ type: "created", status: "requested", createdAt: timestamp }],
        ...(service === "transport" ? { step: 0 } : {}),
      },
      ...list,
    ]);
    ui.announce(t(price === null ? "requested" : "booked"));
    setOpen(false);
    setDate("");
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (guard && !guard()) return;
    if (!date) {
      setError(true);
      return;
    }
    setError(false);
    create();
  };

  return (
    <li className="card space-y-2">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="h3">{name}</h3>
          {sub && <p className="text-sm text-ink-2">{sub}</p>}
        </div>
        {price !== null && (
          <p className="font-semibold">
            {price} DH{unit ? ` ${unit}` : ""}
          </p>
        )}
      </div>
      {children}
      {!open ? (
        <Btn variant="primary" className="w-full" onClick={() => setOpen(true)}>
          {t(price === null ? "request_appt" : "book")}
        </Btn>
      ) : (
        <form onSubmit={submit} className="space-y-2" noValidate>
          <Field label={t("date_label")} error={error ? t("err_date") : null}>
            {(f) => (
              <input
                {...f}
                type="date"
                className="field"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            )}
          </Field>
          <div className="flex flex-wrap gap-2">
            <Btn type="submit" variant="primary" className="flex-1">
              {t("confirm")}
            </Btn>
            <Btn className="flex-1" onClick={() => setOpen(false)}>
              {t("cancel")}
            </Btn>
          </div>
        </form>
      )}
    </li>
  );
}

/** Local camera preview only; it never starts a call or sends video to another person. */
function VideoCall() {
  const { t } = useT();
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [error, setError] = useState<string | null>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (video.current) video.current.srcObject = stream;
    return () => stream?.getTracks().forEach((track) => track.stop());
  }, [stream]);

  const toggleCamera = async () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
      setError(null);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError(t("camera_unavailable"));
      return;
    }
    try {
      setStream(await navigator.mediaDevices.getUserMedia({ video: true, audio: false }));
      setError(null);
    } catch {
      setError(t("camera_denied"));
    }
  };

  return (
    <section aria-labelledby="call-h" className="card space-y-3">
      <h2 id="call-h" className="h3">
        {t("call_title")}
      </h2>
      <p className="text-sm text-ink-2">{t("call_note")}</p>
      <div className="grid place-items-center gap-2 rounded-2xl border border-line bg-surface-2 p-3 text-center">
        {stream ? (
          <video
            ref={video}
            autoPlay
            playsInline
            muted
            className="max-h-64 w-full rounded-xl object-cover"
          />
        ) : (
          <CameraOff className="size-14" aria-hidden />
        )}
        <p role="status" className="font-semibold">
          {t(stream ? "call_live" : "call_paused")}
        </p>
      </div>
      {error && (
        <p role="alert" className="text-error">
          {error}
        </p>
      )}
      <Btn
        variant={stream ? "secondary" : "primary"}
        className="w-full"
        onClick={() => void toggleCamera()}
      >
        {stream ? <CameraOff aria-hidden /> : <Camera aria-hidden />}
        {t(stream ? "camera_stop" : "camera_start")}
      </Btn>
    </section>
  );
}

function Sign() {
  const { t } = useT();
  const [tab, setTab] = useState<"inperson" | "video" | "b2b">("inperson");
  return (
    <>
      <Segmented
        label="RIFQ Sign"
        value={tab}
        onChange={setTab}
        options={[
          { value: "inperson" as const, label: t("tab_inperson") },
          { value: "video" as const, label: t("tab_video") },
          { value: "b2b" as const, label: t("tab_b2b") },
        ]}
      />
      {tab === "video" && <VideoCall />}
      {tab !== "b2b" ? (
        <ul className="space-y-3">
          {INTERPRETERS.map((p) => (
            <Offer
              key={p.name}
              service="sign"
              name={p.name}
              sub={`${p.langs} · ${t("assoc_valid")}`}
              price={p.price}
              unit={t("per_hour")}
              extra={t(tab === "video" ? "tab_video" : "tab_inperson")}
            />
          ))}
        </ul>
      ) : (
        <ul className="space-y-3">
          <Offer
            service="sign"
            name={t("sign_b2b_1")}
            sub={t("sign_b2b_1p")}
            price={480}
            extra="B2B"
          />
          <Offer
            service="sign"
            name={t("sign_b2b_2")}
            sub={t("sign_b2b_2p")}
            price={1400}
            extra="B2B"
          />
        </ul>
      )}
    </>
  );
}

function Groups() {
  const { t } = useT();
  const ui = useUi();
  const posts = useDb("posts");
  const [text, setText] = useState("");
  const [error, setError] = useState(false);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [reply, setReply] = useState("");

  const post = (e: FormEvent) => {
    e.preventDefault();
    if (text.trim().length < 3) {
      setError(true);
      return;
    }
    setDb("posts", (p) => [
      { id: uid(), author: t("you"), text: text.trim(), replies: [], flagged: false },
      ...p,
    ]);
    setText("");
    setError(false);
    ui.announce(t("posted"));
  };
  const sendReply = (e: FormEvent, id: string) => {
    e.preventDefault();
    if (!reply.trim()) return;
    setDb("posts", (p) =>
      p.map((x) =>
        x.id === id
          ? { ...x, replies: [...x.replies, { author: t("you"), text: reply.trim() }] }
          : x,
      ),
    );
    setReply("");
    setReplyTo(null);
    ui.announce(t("posted"));
  };

  return (
    <>
      <Banner tone="ok" icon={<BadgeCheck />}>
        {t("groups_free")}
      </Banner>
      <form onSubmit={post} className="card space-y-2" noValidate>
        <Field label={t("post_label")} error={error ? t("err_msg") : null}>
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
          {t("post_btn")}
        </Btn>
      </form>
      <ul className="space-y-3">
        {posts.map((p) => (
          <li key={p.id} className="card space-y-2">
            <p className="font-semibold">{p.author}</p>
            <p>{p.text}</p>
            {p.replies.length > 0 && (
              <ul className="space-y-1 border-s-2 border-line ps-3">
                {p.replies.map((r, i) => (
                  <li key={i}>
                    <span className="font-semibold">{r.author} : </span>
                    {r.text}
                  </li>
                ))}
              </ul>
            )}
            <div className="flex flex-wrap gap-2">
              <Btn
                className="flex-1"
                aria-expanded={replyTo === p.id}
                onClick={() => setReplyTo(replyTo === p.id ? null : p.id)}
              >
                {t("reply")}
              </Btn>
              <Btn
                className="flex-1"
                aria-pressed={p.flagged}
                onClick={() =>
                  setDb("posts", (list) =>
                    list.map((x) => (x.id === p.id ? { ...x, flagged: !x.flagged } : x)),
                  )
                }
              >
                <Flag aria-hidden />
                {t(p.flagged ? "flagged" : "flag")}
              </Btn>
            </div>
            {replyTo === p.id && (
              <form onSubmit={(e) => sendReply(e, p.id)} className="flex gap-2">
                <label htmlFor={`reply-${p.id}`} className="sr-only">
                  {t("reply")}
                </label>
                <input
                  id={`reply-${p.id}`}
                  className="field min-w-0 flex-1"
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder={t("reply")}
                />
                <button type="submit" className="btn btn-primary" aria-label={t("send")}>
                  <Send className="rtl:-scale-x-100" aria-hidden />
                </button>
              </form>
            )}
          </li>
        ))}
      </ul>
      <section aria-labelledby="guides-h" className="space-y-2">
        <h2 id="guides-h" className="h3">
          {t("guides_h")}
        </h2>
        {([1, 2, 3] as const).map((n) => (
          <details key={n} className="card !py-1">
            <summary className="flex min-h-12 cursor-pointer items-center font-semibold">
              {t(`guide${n}_t`)}
            </summary>
            <p className="pb-3 text-ink-2">{t(`guide${n}_p`)}</p>
          </details>
        ))}
      </section>
    </>
  );
}

function Family() {
  const { t } = useT();
  const [tab, setTab] = useState<"respite" | "groups">("respite");
  return (
    <>
      <Segmented
        label="RIFQ Family"
        value={tab}
        onChange={setTab}
        options={[
          { value: "respite" as const, label: t("tab_respite") },
          { value: "groups" as const, label: t("tab_groups") },
        ]}
      />
      {tab === "respite" ? (
        <ul className="space-y-3">
          {RESPITE.map((p) => (
            <Offer
              key={p.name}
              service="family"
              name={p.name}
              sub={t("certified")}
              price={p.price}
              unit={t("half_day")}
              extra={t("tab_respite")}
            />
          ))}
        </ul>
      ) : (
        <Groups />
      )}
    </>
  );
}

const COMPLIANCE: Key[] = [
  "comp_identity",
  "comp_skills",
  "comp_insurance",
  "comp_contract",
  "comp_emergency",
];

function Care() {
  const { t } = useT();
  const ui = useUi();
  const [need, setNeed] = useState<Need | null>(null);
  const [urgent, setUrgent] = useState(false);
  const [claim, setClaim] = useState("");
  const [error, setError] = useState(false);
  const list = AGENCIES.filter((a) => !need || a.needs.includes(need));

  const sendClaim = (e: FormEvent) => {
    e.preventDefault();
    if (claim.trim().length < 10) {
      setError(true);
      return;
    }
    setClaim("");
    setError(false);
    setUrgent(false);
    ui.announce(t("claim_sent"));
  };

  return (
    <>
      <Btn variant="danger" className="w-full" onClick={() => setUrgent(true)}>
        <Siren aria-hidden />
        {t("urgent_btn")}
      </Btn>
      <div role="group" aria-label={t("f_need")} className="flex flex-wrap gap-2">
        {NEEDS.map((n) => (
          <Chip key={n} pressed={need === n} onClick={() => setNeed(need === n ? null : n)}>
            {t(`need_${n}`)}
          </Chip>
        ))}
      </div>
      <ul className="space-y-3">
        {list.map((a) => (
          <Offer
            key={a.name}
            service="care"
            name={a.name}
            sub={a.needs.map((n) => t(`need_${n}`)).join(" · ")}
            price={a.price}
            unit={t(a.needs.includes("home") ? "per_day" : "per_hour")}
          >
            <div>
              <p className="text-sm font-semibold">{t("comp_h")}</p>
              <ul className="list-disc ps-5 text-sm">
                {COMPLIANCE.map((c) => (
                  <li key={c}>{t(c)}</li>
                ))}
              </ul>
            </div>
          </Offer>
        ))}
      </ul>
      <Modal open={urgent} onClose={() => setUrgent(false)} title={t("urgent_btn")}>
        <div className="space-y-4">
          <Banner tone="error" icon={<Siren />}>
            {t("urgent_numbers")}
          </Banner>
          <form onSubmit={sendClaim} className="space-y-3" noValidate>
            <Field label={t("claim_label")} error={error ? t("err_desc") : null}>
              {(f) => (
                <textarea
                  {...f}
                  rows={3}
                  className="field"
                  value={claim}
                  onChange={(e) => setClaim(e.target.value)}
                />
              )}
            </Field>
            <Btn type="submit" variant="primary" className="w-full">
              {t("claim_send")}
            </Btn>
          </form>
        </div>
      </Modal>
    </>
  );
}

function Health() {
  const { t } = useT();
  return (
    <>
      <Banner tone="alert" icon={<Scale />}>
        <p>{t("health_legal")}</p>
      </Banner>
      <ul className="space-y-3">
        {HEALTH_PROS.map((p) => (
          <Offer key={p.name} service="health" name={p.name} sub={t(`sp_${p.sp}`)} price={null}>
            <p className="flex items-center gap-1 text-sm font-semibold text-primary">
              {t("auth_verified")}
            </p>
          </Offer>
        ))}
      </ul>
      <p className="text-sm text-ink-2">{t("health_note")}</p>
    </>
  );
}

const ADAPTATIONS: Key[] = ["ad_ramp", "ad_anchor", "ad_companion"];

function Transport() {
  const { t } = useT();
  const places = useDb("places");
  const tracked = useDb("bookings").find(
    (b) => b.service === "transport" && b.status !== "cancelled",
  );
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [adapt, setAdapt] = useState<Key[]>([]);
  const [routeError, setRouteError] = useState(false);
  const name = (id: string) => places.find((p) => p.id === id)?.name ?? "";
  const guard = () => {
    const ok = Boolean(from && to && from !== to);
    setRouteError(!ok);
    return ok;
  };

  return (
    <>
      <Banner icon={<Info />}>{t("tr_intro")}</Banner>
      {tracked && (
        <section aria-labelledby="track-h" className="card space-y-3">
          <h2 id="track-h" className="h3">
            {t("tr_tracking")}
          </h2>
          <p className="text-sm text-ink-2">
            {tracked.title} · {tracked.detail}
          </p>
          <Stepper steps={TRANSPORT_STEPS.map((k) => t(k))} current={tracked.step ?? 0} />
          <Btn
            className="w-full"
            disabled={(tracked.step ?? 0) >= 3}
            onClick={() => advanceStep(tracked.id)}
          >
            {t("advance_step")}
          </Btn>
        </section>
      )}
      <div className="card space-y-3">
        <Field label={t("tr_from")} error={routeError ? t("err_route") : null}>
          {(f) => (
            <PlaceSelect
              id={f.id}
              value={from}
              onChange={setFrom}
              describedBy={f["aria-describedby"]}
              invalid={f["aria-invalid"]}
            />
          )}
        </Field>
        <Field label={t("tr_to")}>
          {(f) => <PlaceSelect id={f.id} value={to} onChange={setTo} />}
        </Field>
        <fieldset>
          <legend className="mb-2 font-medium">{t("tr_adapt")}</legend>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,9.5rem),1fr))] gap-2">
            {ADAPTATIONS.map((k) => (
              <label key={k} className="radio-card">
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={adapt.includes(k)}
                  onChange={() =>
                    setAdapt((a) => (a.includes(k) ? a.filter((x) => x !== k) : [...a, k]))
                  }
                />
                <span className="min-w-0 flex-1">{t(k)}</span>
                {adapt.includes(k) && <Check aria-hidden />}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <h2 className="h3">{t("tr_offers")}</h2>
      <ul className="space-y-3">
        {OPERATORS.map((o) => (
          <Offer
            key={o.nameKey}
            service="transport"
            name={t(o.nameKey)}
            sub={o.price === null ? t("tr_custom_quote") : t("certified")}
            price={o.price}
            guard={guard}
            extra={[`${name(from)} → ${name(to)}`, ...adapt.map((k) => t(k))].join(" · ")}
          />
        ))}
      </ul>
    </>
  );
}

const BODY: Record<ServiceId, () => ReactNode> = {
  sign: () => <Sign />,
  family: () => <Family />,
  care: () => <Care />,
  health: () => <Health />,
  transport: () => <Transport />,
};

export function ServicePage({ id }: { id: ServiceId }) {
  const { t } = useT();
  const svc = SERVICES.find((s) => s.id === id);
  return (
    <Page title={svc?.name ?? ""} intro={svc ? t(svc.sum) : ""}>
      <Banner tone="alert" icon={<Info />}>
        <p>{t("provider_example_notice")}</p>
      </Banner>
      {BODY[id]()}
      <Link to="/bookings" className="btn btn-secondary w-full">
        {t("dr_bookings")}
      </Link>
    </Page>
  );
}
