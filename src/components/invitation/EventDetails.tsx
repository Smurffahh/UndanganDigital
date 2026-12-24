"use client";

import { useState } from "react";
import { Calendar, Clock, MapPin, CalendarPlus, ExternalLink, Sparkles, Lock } from "lucide-react";
import NumberFlow from "@number-flow/react";
import { FloralCornerAccent, WayangDivider, SongketRibbon } from "./Ornaments";
import {
  formatGoogleCalendarUrl,
  parseEventDate,
  formatEventDateRange,
  formatTasyakuranCalendarUrl,
} from "@/lib/dateFormat";
import { ScrollLinkedItem } from "./ScrollLinkedItem";
import { JavaneseScriptAccent } from "./JavaneseScriptAccent";
import { sanitizeSafeHref } from "@/lib/urlUtils";
import type { FontTheme } from "@/lib/fontThemes";

interface EventDetailsProps {
  akadTime: string;
  resepsiTime: string;
  venueName: string;
  venueAddress: string;
  venuePlusCode: string;
  googleMapsUrl: string;
  googleMapsEmbed: string;
  weddingDateIso?: string;
  eventDateLabel?: string;
  showTasyakuran?: boolean;
  tasyakuranTitle?: string;
  tasyakuranStartDate?: string;
  tasyakuranEndDate?: string;
  tasyakuranTime?: string;
  tasyakuranSameLocation?: boolean;
  tasyakuranVenue?: string;
  tasyakuranAddress?: string;
  tasyakuranMapsUrl?: string;
  tasyakuranMapsEmbed?: string;
  isVerifiedGuest?: boolean;
  fontTheme?: FontTheme;
  isGroomSide?: boolean;
}

const INDONESIAN_DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const INDONESIAN_MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

const GOOGLE_MAPS_ALLOWED_HOSTS = new Set([
  "maps.app.goo.gl",
  "goo.gl",
  "maps.google.com",
  "www.google.com",
  "google.com",
]);

function isSafeGoogleMapsHost(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return GOOGLE_MAPS_ALLOWED_HOSTS.has(lower) || lower.endsWith(".google.com");
}

function extractGoogleMapsEmbed(rawUrl: string, fallbackUrl: string): string {
  const candidate = rawUrl?.trim() || fallbackUrl?.trim() || "";
  if (!candidate) return "";

  try {
    const url = new URL(candidate);
    if (url.protocol !== "https:" || !isSafeGoogleMapsHost(url.hostname)) {
      return "";
    }

    const path = url.pathname.toLowerCase();
    const searchParams = url.searchParams;
    let lat: string | null = null;
    let lng: string | null = null;

    const searchMatch = path.match(/\/search\/.*?\/(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/i);
    if (searchMatch) {
      lat = searchMatch[1];
      lng = searchMatch[2];
    }

    if (!lat || !lng) {
      const atMatch = path.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/i);
      if (atMatch) {
        lat = atMatch[1];
        lng = atMatch[2];
      }
    }

    if (!lat || !lng) {
      const q = searchParams.get("q") || searchParams.get("query") || searchParams.get("ll");
      if (q) {
        const qMatch = q.match(/(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/);
        if (qMatch) {
          lat = qMatch[1];
          lng = qMatch[2];
        }
      }
    }

    if (lat && lng) {
      return `https://maps.google.com/maps?q=${lat},${lng}&z=17&output=embed`;
    }

    return `https://maps.google.com/maps?q=${encodeURIComponent(url.toString())}&z=17&output=embed`;
  } catch {
    return "";
  }
}

export function EventDetails({
  akadTime,
  resepsiTime,
  venueName,
  venueAddress,
  venuePlusCode,
  googleMapsUrl,
  googleMapsEmbed,
  weddingDateIso = "2027-01-03T08:00:00+07:00",
  eventDateLabel,
  showTasyakuran = true,
  tasyakuranTitle = "Tasyakuran",
  tasyakuranStartDate = "2027-01-01",
  tasyakuranEndDate = "2027-01-02",
  tasyakuranTime = "",
  tasyakuranSameLocation = true,
  tasyakuranVenue = "",
  tasyakuranAddress = "",
  tasyakuranMapsUrl = "",
  tasyakuranMapsEmbed = "",
  isVerifiedGuest = false,
  fontTheme = "classic",
  isGroomSide = false,
}: EventDetailsProps) {
  const dateObj = parseEventDate(weddingDateIso);
  const dayNumber = dateObj.getDate();
  const dayName = INDONESIAN_DAYS[dateObj.getDay()];
  const monthName = INDONESIAN_MONTHS[dateObj.getMonth()];
  const yearNumber = dateObj.getFullYear();

  const isTasyakuranActive = showTasyakuran !== false;

  const effectiveTasyakuranVenue =
    tasyakuranSameLocation !== false || !tasyakuranVenue?.trim()
      ? venueName
      : tasyakuranVenue;

  const effectiveTasyakuranAddress =
    tasyakuranSameLocation !== false || !tasyakuranAddress?.trim()
      ? venueAddress
      : tasyakuranAddress;

  const effectiveTasyakuranMapsUrl = sanitizeSafeHref(
    isGroomSide
      ? tasyakuranMapsUrl
      : tasyakuranSameLocation !== false || !tasyakuranMapsUrl?.trim()
        ? googleMapsUrl
        : tasyakuranMapsUrl,
    ""
  );
  const safeGoogleMapsUrl = sanitizeSafeHref(googleMapsUrl, "");
  const safeGoogleMapsEmbed = sanitizeSafeHref(googleMapsEmbed, "");
  const safeOwnTasyakuranMapsUrl = sanitizeSafeHref(
    tasyakuranSameLocation !== false || !tasyakuranMapsUrl?.trim()
      ? ""
      : tasyakuranMapsUrl,
    ""
  );
  const safeTasyakuranMapsEmbed = sanitizeSafeHref(
    tasyakuranSameLocation !== false || !tasyakuranMapsEmbed?.trim()
      ? ""
      : tasyakuranMapsEmbed,
    ""
  );

  // Embed pria dibangun dari URL maps pria sendiri (koordinat/query/short-link),
  // bukan diwarisi embed lokasi wanita.
  const groomTasyakuranMapsEmbed =
    safeTasyakuranMapsEmbed ||
    extractGoogleMapsEmbed(safeOwnTasyakuranMapsUrl, safeGoogleMapsUrl);

  const hasBrideMap = Boolean(safeGoogleMapsEmbed || safeGoogleMapsUrl);
  const hasTasyakuranMap = Boolean(groomTasyakuranMapsEmbed);
  // Sisi wanita: hanya satu blok maps Akad & Resepsi, tanpa toggle Tasyakuran.
  const groomWantsTasyakuranMap = isGroomSide && isTasyakuranActive;
  const bothMapsAvailable = groomWantsTasyakuranMap && hasBrideMap && hasTasyakuranMap;
  const [activeMapTab, setActiveMapTab] = useState<"akad" | "tasyakuran">(
    groomWantsTasyakuranMap ? "tasyakuran" : "akad"
  );
  const isTasyakuranMapTab = activeMapTab === "tasyakuran";
  const activeMapsEmbed = isTasyakuranMapTab
    ? groomTasyakuranMapsEmbed
    : safeGoogleMapsEmbed || extractGoogleMapsEmbed(safeGoogleMapsUrl, "");
  const activeMapsUrl = isTasyakuranMapTab
    ? (isGroomSide ? effectiveTasyakuranMapsUrl : safeGoogleMapsUrl)
    : safeGoogleMapsUrl;
  const activeVenueName = isTasyakuranMapTab ? effectiveTasyakuranVenue : venueName;

  const tasyakuranStartObj = parseEventDate(tasyakuranStartDate);
  const tasyakuranEndObj = parseEventDate(tasyakuranEndDate);
  const isMultiDayTasyakuran =
    tasyakuranStartDate !== tasyakuranEndDate && tasyakuranEndDate;

  const tasyakuranDayHeader = isMultiDayTasyakuran
    ? `${INDONESIAN_DAYS[tasyakuranStartObj.getDay()]} – ${INDONESIAN_DAYS[tasyakuranEndObj.getDay()]}`
    : INDONESIAN_DAYS[tasyakuranStartObj.getDay()];

  const tasyakuranDateNumbers = isMultiDayTasyakuran
    ? `${String(tasyakuranStartObj.getDate()).padStart(2, "0")} – ${String(tasyakuranEndObj.getDate()).padStart(2, "0")}`
    : String(tasyakuranStartObj.getDate()).padStart(2, "0");

  const tasyakuranMonthYear = `${INDONESIAN_MONTHS[tasyakuranStartObj.getMonth()]} ${tasyakuranStartObj.getFullYear()}`;

  const googleCalendarUrl = formatGoogleCalendarUrl({
    weddingDateIso,
    venueName,
    venueAddress,
    akadTime,
    resepsiTime,
    coupleNames: "Fauzan & Sinta",
  });

  const tasyakuranCalendarUrl = formatTasyakuranCalendarUrl({
    title: tasyakuranTitle,
    startDate: tasyakuranStartDate,
    endDate: tasyakuranEndDate,
    time: tasyakuranTime,
    venueName: effectiveTasyakuranVenue,
    venueAddress: effectiveTasyakuranAddress,
    coupleNames: "Fauzan & Sinta",
  });

  return (
    <section id="acara" className="py-20 relative bg-transparent" aria-label="Detail Acara dan Lokasi">
      <div className="w-[min(100%-2.75rem,560px)] md:w-[min(100%-2.75rem,880px)] mx-auto">
        <header className="text-center mb-10">
          <ScrollLinkedItem direction="down" offsetY={22}>
            <JavaneseScriptAccent section="event" fontTheme={fontTheme} className="mb-1.5 text-base sm:text-lg" />
            <span className="inline-block px-4 py-1 rounded-full border border-[#C59B6D]/45 bg-[#FBF7F2]/90 typo-eyebrow text-[#C59B6D] tracking-[0.22em] uppercase shadow-xs mb-3">
              Save The Date
            </span>
          </ScrollLinkedItem>

          <ScrollLinkedItem offsetY={36}>
            <h2 className="typo-section-title text-[#6B1222]">
              Waktu &amp; Tempat
            </h2>
            <WayangDivider />
          </ScrollLinkedItem>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 mb-8">
          {/* KARTU 1: TASYAKURAN (KRONOLOGIS PERTAMA) */}
          {isTasyakuranActive && (
            <ScrollLinkedItem
              direction="down"
              stage={1}
              className="md:col-span-2 max-w-[560px] mx-auto w-full"
            >
              <article className="rounded-t-[999px] rounded-b-[120px] border-2 border-[#C59B6D]/65 bg-[#FBF7F2]/92 backdrop-blur-sm shadow-sm p-7 sm:p-10 text-center relative overflow-hidden group hover:shadow-md transition-[box-shadow] duration-300">
                <div className="w-14 h-14 rounded-full bg-[#6B1222]/10 border border-[#C59B6D]/40 text-[#6B1222] mx-auto mt-4 mb-3 grid place-items-center shadow-xs">
                  <Sparkles className="w-6 h-6 stroke-[1.6]" />
                </div>

                <h3 className="typo-card-title text-2xl sm:text-3xl text-[#6B1222]">
                  {tasyakuranTitle || "Tasyakuran"}
                </h3>

                <div className="my-5 flex flex-col items-center justify-center">
                  <span className="typo-eyebrow text-[#C59B6D] tracking-[0.25em] uppercase text-xs mb-1">
                    {tasyakuranDayHeader}
                  </span>
                  <div className="flex items-baseline justify-center">
                    <span className="typo-countdown-num text-4xl sm:text-5xl font-bold tabular-nums text-[#6B1222] tracking-tight">
                      {tasyakuranDateNumbers}
                    </span>
                  </div>
                  <span className="typo-eyebrow text-[#6E4A50] tracking-[0.2em] uppercase text-xs mt-1">
                    {tasyakuranMonthYear}
                  </span>
                </div>

                {tasyakuranTime && tasyakuranTime.trim() ? (
                  <p className="font-sans text-[15px] sm:text-base font-semibold tabular-nums text-[#6B1222] flex items-center justify-center gap-1.5 mb-3">
                    <Clock className="w-4 h-4 text-[#C59B6D] stroke-[1.8]" />
                    {tasyakuranTime.trim()}
                  </p>
                ) : null}

                <SongketRibbon className="w-28 my-3 mx-auto" />

                <p className="font-sans text-base font-semibold text-[#3B1A20]">
                  {effectiveTasyakuranVenue}
                </p>
                {isVerifiedGuest && effectiveTasyakuranAddress ? (
                  <p className="mt-1 typo-body text-center mx-auto text-[#3B1A20] max-w-[340px]">
                    {effectiveTasyakuranAddress}
                  </p>
                ) : !isVerifiedGuest ? (
                  <div className="mt-3 p-3.5 rounded-xl border border-[#6B1222]/15 bg-[#FBF7F2]/80 flex items-start gap-2.5 text-left max-w-[340px] mx-auto shadow-xs">
                    <MapPin className="w-4 h-4 text-[#6B1222] shrink-0 mt-0.5 stroke-[1.75]" />
                    <div className="space-y-0.5">
                      <p className="font-sans text-xs font-semibold text-[#6B1222]">Lokasi bersifat privat</p>
                      <p className="font-sans text-[11px] text-[#6E4A50] leading-relaxed">
                        Alamat lengkap dan petunjuk arah hanya ditampilkan melalui tautan undangan pribadi.
                      </p>
                    </div>
                  </div>
                ) : null}

                <div className="mt-6 flex justify-center">
                  <a
                    href={tasyakuranCalendarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="typo-button inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-2.5 rounded-full border border-[#C59B6D]/50 bg-[#FBF7F2] text-[#6B1222] hover:bg-[#6B1222]/10 active:scale-[0.96] transition-transform duration-150 shadow-sm min-h-11 cursor-pointer"
                  >
                    <CalendarPlus className="w-3.5 h-3.5 text-[#C59B6D]" />
                    <span className="text-xs tracking-wider uppercase font-semibold">Simpan ke Kalender</span>
                  </a>
                </div>

                <div className="mt-6 flex justify-center pb-2">
                  <FloralCornerAccent className="w-28 opacity-80" />
                </div>
              </article>
            </ScrollLinkedItem>
          )}

          {/* KARTU 2: AKAD NIKAH */}
          <ScrollLinkedItem
            direction="left"
            stage={1}
          >
            <article className="h-full rounded-t-[999px] rounded-b-[120px] border-2 border-[#C59B6D]/65 bg-[#FBF7F2]/92 backdrop-blur-sm shadow-sm p-7 sm:p-10 text-center relative overflow-hidden group hover:shadow-md transition-[box-shadow] duration-300 flex flex-col justify-between">
              <div>
                <div className="w-14 h-14 rounded-full bg-[#6B1222]/10 border border-[#C59B6D]/40 text-[#6B1222] mx-auto mt-4 mb-3 grid place-items-center shadow-xs">
                  <Calendar className="w-6 h-6 stroke-[1.6]" />
                </div>

                <h3 className="typo-card-title text-2xl sm:text-3xl text-[#6B1222]">
                  Akad Nikah
                </h3>

                <div className="my-5 flex flex-col items-center justify-center">
                  <span className="typo-eyebrow text-[#C59B6D] tracking-[0.25em] uppercase text-xs mb-1">
                    {dayName}
                  </span>
                  <div className="flex items-baseline justify-center">
                    <NumberFlow
                      value={dayNumber}
                      format={{ minimumIntegerDigits: 2 }}
                      className="typo-countdown-num text-5xl sm:text-6xl font-bold tabular-nums text-[#6B1222]"
                    />
                  </div>
                  <span className="typo-eyebrow text-[#6E4A50] tracking-[0.2em] uppercase text-xs mt-1">
                    {monthName} {yearNumber}
                  </span>
                </div>

                <p className="font-sans text-[15px] sm:text-base font-semibold tabular-nums text-[#6B1222] flex items-center justify-center gap-1.5 mb-3">
                  <Clock className="w-4 h-4 text-[#C59B6D] stroke-[1.8]" />
                  {akadTime}
                </p>

                <SongketRibbon className="w-28 my-3 mx-auto" />

                <p className="font-sans text-base font-semibold text-[#3B1A20]">
                  {venueName}
                </p>
                {isVerifiedGuest && venueAddress ? (
                  <p className="mt-1 typo-body text-center mx-auto text-[#3B1A20] max-w-[320px]">
                    {venueAddress}
                    {venuePlusCode && (
                      <>
                        <br />
                        <span className="text-xs text-[#6E4A50]">{venuePlusCode}</span>
                      </>
                    )}
                  </p>
                ) : !isVerifiedGuest ? (
                  <div className="mt-3 p-3.5 rounded-xl border border-[#6B1222]/15 bg-[#FBF7F2]/80 flex items-start gap-2.5 text-left max-w-[320px] mx-auto shadow-xs">
                    <MapPin className="w-4 h-4 text-[#6B1222] shrink-0 mt-0.5 stroke-[1.75]" />
                    <div className="space-y-0.5">
                      <p className="font-sans text-xs font-semibold text-[#6B1222]">Lokasi bersifat privat</p>
                      <p className="font-sans text-[11px] text-[#6E4A50] leading-relaxed">
                        Alamat lengkap dan petunjuk arah hanya ditampilkan melalui tautan undangan pribadi.
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>

              <div>
                <div className="mt-6 flex justify-center">
                  <a
                    href={googleCalendarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="typo-button inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-2.5 rounded-full border border-[#C59B6D]/50 bg-[#FBF7F2] text-[#6B1222] hover:bg-[#6B1222]/10 active:scale-[0.96] transition-transform duration-150 shadow-sm min-h-11 cursor-pointer"
                  >
                    <CalendarPlus className="w-3.5 h-3.5 text-[#C59B6D]" />
                    <span className="text-xs tracking-wider uppercase font-semibold">Simpan ke Kalender</span>
                  </a>
                </div>

                <div className="mt-6 flex justify-center pb-2">
                  <FloralCornerAccent className="w-28 opacity-80" />
                </div>
              </div>
            </article>
          </ScrollLinkedItem>

          {/* KARTU 3: RESEPSI */}
          <ScrollLinkedItem
            direction="right"
            stage={2}
          >
            <article className="h-full rounded-t-[999px] rounded-b-[120px] border-2 border-[#C59B6D]/65 bg-[#FBF7F2]/92 backdrop-blur-sm shadow-sm p-7 sm:p-10 text-center relative overflow-hidden group hover:shadow-md transition-[box-shadow] duration-300 flex flex-col justify-between">
              <div>
                <div className="w-14 h-14 rounded-full bg-[#6B1222]/10 border border-[#C59B6D]/40 text-[#6B1222] mx-auto mt-4 mb-3 grid place-items-center shadow-xs">
                  <Calendar className="w-6 h-6 stroke-[1.6]" />
                </div>

                <h3 className="typo-card-title text-2xl sm:text-3xl text-[#6B1222]">
                  Resepsi
                </h3>

                <div className="my-5 flex flex-col items-center justify-center">
                  <span className="typo-eyebrow text-[#C59B6D] tracking-[0.25em] uppercase text-xs mb-1">
                    {dayName}
                  </span>
                  <div className="flex items-baseline justify-center">
                    <NumberFlow
                      value={dayNumber}
                      format={{ minimumIntegerDigits: 2 }}
                      className="typo-countdown-num text-5xl sm:text-6xl font-bold tabular-nums text-[#6B1222]"
                    />
                  </div>
                  <span className="typo-eyebrow text-[#6E4A50] tracking-[0.2em] uppercase text-xs mt-1">
                    {monthName} {yearNumber}
                  </span>
                </div>

                <p className="font-sans text-[15px] sm:text-base font-semibold tabular-nums text-[#6B1222] flex items-center justify-center gap-1.5 mb-3">
                  <Clock className="w-4 h-4 text-[#C59B6D] stroke-[1.8]" />
                  {resepsiTime}
                </p>

                <SongketRibbon className="w-28 my-3 mx-auto" />

                <p className="font-sans text-base font-semibold text-[#3B1A20]">
                  {venueName}
                </p>
                {isVerifiedGuest && venueAddress ? (
                  <p className="mt-1 typo-body text-center mx-auto text-[#3B1A20] max-w-[320px]">
                    {venueAddress}
                    {venuePlusCode && (
                      <>
                        <br />
                        <span className="text-xs text-[#6E4A50]">{venuePlusCode}</span>
                      </>
                    )}
                  </p>
                ) : !isVerifiedGuest ? (
                  <div className="mt-3 p-3.5 rounded-xl border border-[#6B1222]/15 bg-[#FBF7F2]/80 flex items-start gap-2.5 text-left max-w-[320px] mx-auto shadow-xs">
                    <MapPin className="w-4 h-4 text-[#6B1222] shrink-0 mt-0.5 stroke-[1.75]" />
                    <div className="space-y-0.5">
                      <p className="font-sans text-xs font-semibold text-[#6B1222]">Lokasi bersifat privat</p>
                      <p className="font-sans text-[11px] text-[#6E4A50] leading-relaxed">
                        Alamat lengkap dan petunjuk arah hanya ditampilkan melalui tautan undangan pribadi.
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>

              <div>
                <div className="mt-6 flex justify-center">
                  <a
                    href={googleCalendarUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="typo-button inline-flex items-center justify-center gap-2 w-full sm:w-auto px-5 py-2.5 rounded-full border border-[#C59B6D]/50 bg-[#FBF7F2] text-[#6B1222] hover:bg-[#6B1222]/10 active:scale-[0.96] transition-transform duration-150 shadow-sm min-h-11 cursor-pointer"
                  >
                    <CalendarPlus className="w-3.5 h-3.5 text-[#C59B6D]" />
                    <span className="text-xs tracking-wider uppercase font-semibold">Simpan ke Kalender</span>
                  </a>
                </div>

                <div className="mt-6 flex justify-center pb-2">
                  <FloralCornerAccent className="w-28 opacity-80" />
                </div>
              </div>
            </article>
          </ScrollLinkedItem>
        </div>

        {/* MAPS EMBED */}
        {isVerifiedGuest && (
          hasBrideMap ||
          (groomWantsTasyakuranMap && (hasTasyakuranMap || !!effectiveTasyakuranMapsUrl))
        ) && (
          <ScrollLinkedItem offsetY={36} stage={3}>
            <div className="card-ornament bg-[#FBF7F2]/95 border border-[#6B1222]/16 rounded-2xl shadow-xs p-5 sm:p-6 text-center">

              {bothMapsAvailable && (
                <div className="inline-flex rounded-full border border-[#C59B6D]/50 bg-[#FBF7F2] mb-4 p-0.5">
                  <button
                    type="button"
                    onClick={() => setActiveMapTab("akad")}
                    className={`typo-button inline-flex min-h-11 whitespace-nowrap items-center justify-center text-xs tracking-wider uppercase font-semibold px-5 py-2 rounded-full transition-colors duration-150 cursor-pointer ${
                      activeMapTab === "akad"
                        ? "bg-[#6B1222] text-[#FBF7F2] shadow-sm"
                        : "text-[#6B1222] hover:bg-[#6B1222]/10"
                    }`}
                  >
                    Akad &amp; Resepsi
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveMapTab("tasyakuran")}
                    className={`typo-button inline-flex min-h-11 whitespace-nowrap items-center justify-center text-xs tracking-wider uppercase font-semibold px-5 py-2 rounded-full transition-colors duration-150 cursor-pointer ${
                      activeMapTab === "tasyakuran"
                        ? "bg-[#6B1222] text-[#FBF7F2] shadow-sm"
                        : "text-[#6B1222] hover:bg-[#6B1222]/10"
                    }`}
                  >
                    Tasyakuran Pria
                  </button>
                </div>
              )}

              {activeMapsEmbed ? (
                <div className="w-full aspect-[16/10] sm:aspect-[16/9] rounded-xl overflow-hidden border border-[#C59B6D]/30 mb-4 shadow-inner">
                  <iframe
                    src={activeMapsEmbed}
                    title={`Peta Lokasi ${activeVenueName}`}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="w-full h-full border-0"
                  />
                </div>
              ) : (
                <p className="typo-body text-sm text-[#6B1222]/70 mb-4">
                  Peta interaktif {activeVenueName} belum tersedia — gunakan tombol di bawah untuk membuka arah di Google Maps.
                </p>
              )}

              {activeMapsUrl && (
                <a
                  href={activeMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="typo-button inline-flex min-h-11 items-center justify-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-[#6B1222] via-[#8C2D3E] to-[#6B1222] hover:from-[#520D1A] hover:to-[#520D1A] text-[#FBF7F2] uppercase shadow-[0_12px_24px_-8px_rgba(107,18,34,0.4)] active:scale-[0.96] transition-transform duration-150 cursor-pointer"
                >
                  <MapPin className="w-4 h-4" />
                  <span>Buka Google Maps</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-80" />
                </a>
              )}
            </div>
          </ScrollLinkedItem>
        )}
      </div>
    </section>
  );
}
