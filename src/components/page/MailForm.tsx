"use client";

import { useId, useState, type FormEvent } from "react";
import { CONTACT } from "@/data/contact";
import s from "./Section.module.css";
import styles from "./MailForm.module.css";

export type Field = {
  name: string;
  label: string;
  type?: "text" | "email" | "tel" | "number" | "date" | "select" | "textarea";
  required?: boolean;
  options?: string[];
  /** Half width on wide screens. */
  half?: boolean;
  autoComplete?: string;
};

type Props = {
  fields: Field[];
  /** E-mail subject; `{field}` placeholders are filled from the form, e.g. "Event enquiry: {category}". */
  subject: string;
  submitLabel: string;
  dark?: boolean;
};

/**
 * Web3Forms access key (free, tied to museumhotelkochi@gmail.com). Set NEXT_PUBLIC_WEB3FORMS_KEY in .env.local and in
 * the host's environment variables. It is a public key by design (it only names the destination inbox). While it is
 * unset, the form falls back to opening the visitor's own e-mail app, so the site keeps working without it.
 */
const ACCESS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_KEY ?? "";

type Status = "idle" | "sending" | "sent" | "mailto" | "error";

/* Enquiry form with floating labels. Submissions are e-mailed to the hotel via Web3Forms; see ACCESS_KEY above. */
export default function MailForm({ fields, subject, submitLabel, dark = false }: Props) {
  const id = useId();
  const [status, setStatus] = useState<Status>("idle");
  const today = new Date().toISOString().slice(0, 10);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const value = (name: string) => String(data.get(name) ?? "").trim();
    const subj = subject.replace(/\{(\w+)\}/g, (_, k: string) => value(k) || "General");

    // No service key yet → fall back to the visitor's own mail app so nothing silently breaks.
    if (!ACCESS_KEY) {
      const lines = fields.map((f) => `${f.label}: ${value(f.name) || "-"}`);
      window.location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(
        lines.join("\n"),
      )}`;
      setStatus("mailto");
      return;
    }

    setStatus("sending");
    data.set("access_key", ACCESS_KEY);
    data.set("subject", subj);
    data.set("from_name", "Ginger House website");
    const replyTo = value("email");
    if (replyTo) data.set("replyto", replyTo);

    try {
      const res = await fetch("https://api.web3forms.com/submit", { method: "POST", body: data });
      const json = await res.json();
      if (json.success) {
        form.reset();
        setStatus("sent");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  const sending = status === "sending";

  return (
    <form className={`${styles.form} ${dark ? styles.dark : ""}`} onSubmit={submit}>
      {/* Honeypot: real people never tick this hidden box; bots that fill every field are rejected by Web3Forms. */}
      <input
        type="checkbox"
        name="botcheck"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ display: "none" }}
      />

      <div className={styles.grid}>
        {fields.map((f) => {
          const fid = `${id}-${f.name}`;
          const common = {
            id: fid,
            name: f.name,
            required: f.required,
            autoComplete: f.autoComplete,
            className: styles.control,
            placeholder: " ",
          };
          return (
            <div key={f.name} className={`${styles.field} ${f.half ? styles.half : ""}`}>
              {f.type === "select" ? (
                <select {...common} defaultValue="">
                  <option value="" disabled>
                    Choose…
                  </option>
                  {f.options?.map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              ) : f.type === "textarea" ? (
                <textarea {...common} rows={4} />
              ) : (
                <input
                  {...common}
                  type={f.type ?? "text"}
                  min={f.type === "date" ? today : f.type === "number" ? 1 : undefined}
                />
              )}
              <label htmlFor={fid} className={`${styles.label} ${f.type === "select" || f.type === "date" ? styles.labelUp : ""}`}>
                {f.label}
                {f.required && <span aria-hidden="true"> *</span>}
              </label>
              <span className={styles.line} aria-hidden="true" />
            </div>
          );
        })}
      </div>

      <div className={styles.footer}>
        <button
          type="submit"
          className={dark ? s.buttonGold : s.button}
          disabled={sending}
          aria-busy={sending}
          style={sending ? { opacity: 0.6, cursor: "wait" } : undefined}
        >
          {sending ? "Sending…" : submitLabel}
          {!sending && <span className={s.arrow}>→</span>}
        </button>
        <p className={styles.note} role="status" aria-live="polite">
          {status === "sent" ? (
            <>Thank you — your message has reached our team. We’ll be in touch at the e-mail you gave us.</>
          ) : status === "error" ? (
            <>
              Sorry, something went wrong sending that. Please e-mail us directly at{" "}
              <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
            </>
          ) : status === "mailto" ? (
            <>
              Your e-mail app should now open with your message ready to send. If it didn’t, write to us at{" "}
              <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
            </>
          ) : ACCESS_KEY ? (
            <>We usually reply within a day.</>
          ) : (
            <>Sends from your own e-mail app, to {CONTACT.email}.</>
          )}
        </p>
      </div>
    </form>
  );
}
