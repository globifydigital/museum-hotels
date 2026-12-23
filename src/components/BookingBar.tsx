"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import { BOOKING_URL, MANAGE_RESERVATIONS_URL } from "@/data/site";
import styles from "./BookingBar.module.css";

const pad = (n: number) => String(n).padStart(2, "0");
/** yyyy-mm-dd, the value format of <input type="date">. */
const toIso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/** dd/mm/yyyy, the display format used in the design ("04/11/2026"). */
const toDisplay = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};
const addDays = (iso: string, days: number) => {
  const [y, m, d] = iso.split("-").map(Number);
  return toIso(new Date(y, m - 1, d + days));
};
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** dd-Mmm-yyyy ("20-Dec-2026"), the date format the eGlobe booking engine expects. */
const toEglobe = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return `${d}-${MONTHS[Number(m) - 1]}-${y}`;
};
const nightsBetween = (from: string, to: string) => {
  const [a, b] = [from, to].map((iso) => {
    const [y, m, d] = iso.split("-").map(Number);
    return Date.UTC(y, m - 1, d);
  });
  return Math.round((b - a) / 86_400_000);
};

/* Sends the stay to the booking engine the way its own widget does: a top-level form POST. */
const postToBookingEngine = (fields: Record<string, string>) => {
  const form = document.createElement("form");
  form.method = "post";
  form.action = BOOKING_URL;
  for (const [name, value] of Object.entries(fields)) {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = name;
    input.value = value;
    form.appendChild(input);
  }
  document.body.appendChild(form);
  form.submit();
};

type DateFieldProps = { label: string; placeholder: string; value: string; min?: string; onChange: (v: string) => void };

function DateField({ label, placeholder, value, min, onChange }: DateFieldProps) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <div className={`${styles.control} ${styles.date}`}>
        <span aria-hidden="true">{value ? toDisplay(value) : placeholder}</span>
        <input
          id={id}
          type="date"
          className={styles.dateInput}
          value={value}
          min={min}
          onChange={(e) => onChange(e.target.value)}
          onClick={(e) => {
            try {
              e.currentTarget.showPicker?.();
            } catch {
              /* Not supported everywhere; the native input still works. */
            }
          }}
        />
      </div>
    </div>
  );
}

/*
 * Figma node 213:168: frosted booking panel at the bottom of the hero.
 * Only the dates are sent: eGlobe confirmed its engine cannot receive adults, children or rooms, so guests choose
 * those on the booking page itself (the hotel's own eGlobe widget has no guest fields either).
 */
export default function BookingBar() {
  const [today, setToday] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [message, setMessage] = useState("");

  // Set on the client so the server render never disagrees about "today".
  useEffect(() => {
    const iso = toIso(new Date());
    setToday(iso);
    setCheckIn(iso);
  }, []);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!checkIn) return setMessage("Please choose a check-in date.");
    if (!checkOut) return setMessage("Please choose a check-out date.");
    if (checkOut <= checkIn) return setMessage("Check-out must be after check-in.");
    setMessage("Taking you to our secure booking page…");
    postToBookingEngine({
      checkIn: toEglobe(checkIn),
      ch_out: toEglobe(checkOut),
      nights: String(nightsBetween(checkIn, checkOut)),
    });
  };

  return (
    <form className={styles.panel} id="booking" onSubmit={onSubmit} noValidate aria-label="Check availability">
      <div className={styles.row}>
        <DateField
          label="CHECK-IN DATE"
          placeholder="CHECK IN"
          value={checkIn}
          min={today}
          onChange={(v) => {
            setCheckIn(v);
            if (checkOut && v && checkOut <= v) setCheckOut("");
            setMessage("");
          }}
        />
        <DateField
          label="CHECK-OUT DATE"
          placeholder="CHECK OUT"
          value={checkOut}
          min={checkIn ? addDays(checkIn, 1) : today}
          onChange={(v) => {
            setCheckOut(v);
            setMessage("");
          }}
        />
        <div className={styles.buttons}>
          <button type="submit" className={styles.button}>
            BOOK NOW
          </button>
          <a href={MANAGE_RESERVATIONS_URL} className={styles.button}>
            MANAGE RESERVATIONS
          </a>
        </div>
      </div>
      <p className={styles.message} role="status" aria-live="polite">
        {message}
      </p>
    </form>
  );
}
