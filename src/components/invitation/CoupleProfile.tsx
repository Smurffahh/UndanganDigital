"use client";

import { SongketRibbon } from "./Ornaments";
import { GununganWayang } from "./GununganWayang";
import { ScrollLinkedItem } from "./ScrollLinkedItem";
import { ScrollReveal } from "./ScrollReveal";
import { CoupleCharacterSvg } from "./CoupleCharacterSvg";
import type { CoupleVisualMode, SvgCharacterPreset } from "@/lib/db/seed-data";
import { JavaneseScriptAccent } from "./JavaneseScriptAccent";
import { sanitizeSafeMediaSrc } from "@/lib/urlUtils";
import type { FontTheme } from "@/lib/fontThemes";

interface CoupleProfileProps {
  brideName: string;
  brideBio: string;
  bridePhotoUrl: string;
  groomName: string;
  groomBio: string;
  groomPhotoUrl: string;
  coupleVisualMode?: CoupleVisualMode;
  svgCharacterPreset?: SvgCharacterPreset;
  groomChildOrder?: string;
  groomParents?: string;
  brideChildOrder?: string;
  brideParents?: string;
  loveStoryText?: string;
  storyHashtag?: string;
  fontTheme?: FontTheme;
}

export function CoupleProfile({
  brideName,
  brideBio,
  bridePhotoUrl,
  groomName,
  groomBio,
  groomPhotoUrl,
  coupleVisualMode = "svg",
  svgCharacterPreset = "javanese-royal",
  groomChildOrder,
  groomParents,
  brideChildOrder,
  brideParents,
  loveStoryText,
  storyHashtag,
  fontTheme = "classic",
}: CoupleProfileProps) {
  const isSvgMode = coupleVisualMode === "svg";
  const safeGroomPhotoUrl = sanitizeSafeMediaSrc(groomPhotoUrl, "");
  const safeBridePhotoUrl = sanitizeSafeMediaSrc(bridePhotoUrl, "");

  const groomOrderText = groomChildOrder
    ? groomChildOrder.toLowerCase().includes("dari")
      ? groomChildOrder
      : `${groomChildOrder} dari Pasangan`
    : "Putra dari Pasangan";

  const brideOrderText = brideChildOrder
    ? brideChildOrder.toLowerCase().includes("dari")
      ? brideChildOrder
      : `${brideChildOrder} dari Pasangan`
    : "Putri dari Pasangan";

  return (
    <section id="mempelai" className="py-20 relative bg-transparent" aria-label="Profil Mempelai">
      <div className="w-[min(100%-2.75rem,980px)] mx-auto">
        <header className="text-center mb-12">
          <ScrollLinkedItem direction="down" offsetY={22}>
            <JavaneseScriptAccent section="couple" fontTheme={fontTheme} className="mb-1.5 text-base sm:text-lg" />
            <span className="inline-block px-4 py-1 rounded-full border border-[#C59B6D]/45 bg-[#FBF7F2]/90 typo-eyebrow text-[#C59B6D] tracking-[0.22em] uppercase shadow-xs mb-3">
              Mempelai
            </span>
          </ScrollLinkedItem>

          <ScrollLinkedItem offsetY={36}>
            <h2 className="typo-section-title text-[#6B1222] mb-1">
              Mempelai
            </h2>
            <p className="typo-body text-xs sm:text-sm text-[#6E4A50]">
              Dengan Memohon Rahmat &amp; Ridho Allah SWT
            </p>
            <SongketRibbon />
          </ScrollLinkedItem>

          <ScrollLinkedItem offsetY={36}>
            <div className="mt-5 max-w-[540px] mx-auto px-5 py-4 rounded-2xl bg-[#FBF7F2]/90 backdrop-blur-md border border-[#6B1222]/16 shadow-[0_12px_24px_-10px_rgba(67,10,20,0.12)]">
              <p className="typo-body italic text-center mx-auto text-[#3B1A20] text-balance">
                &ldquo;{loveStoryText || "Berawal dari jalan dan doa masing-masing, hingga waktu mempertemukan kami perlahan. Sejak itu kami percaya, pertemuan ini adalah jawaban yang telah lama dituliskan-Nya."}&rdquo;
              </p>
              <div className="mt-2.5 flex items-center justify-center gap-2">
                <span className="w-6 h-px bg-[#C59B6D]/50" />
                <span className="font-sans text-xs sm:text-sm font-semibold tracking-wide normal-case text-[#6B1222]">
                  {storyHashtag || "#SINgkatceritaFAUZAN"}
                </span>
                <span className="w-6 h-px bg-[#C59B6D]/50" />
              </div>
            </div>
          </ScrollLinkedItem>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-10 md:gap-6">
          <ScrollReveal direction="left" stage={1}>
            <article className="text-center p-4 sm:p-6 flex flex-col items-center">
              <ScrollLinkedItem offsetY={36} stage={2} className="mb-5">
                <span className="inline-block px-5 py-1.5 border border-[#C59B6D]/50 rounded-full bg-[#FBF7F2]/95 typo-eyebrow text-[#C59B6D] shadow-xs">
                  Mempelai Pria
                </span>
              </ScrollLinkedItem>

              <ScrollLinkedItem offsetY={36} stage={3} className="w-44 h-56 sm:w-52 sm:h-64 p-1.5 rounded-t-full rounded-b-2xl border border-[#6B1222]/25 shadow-lg bg-[#FBF7F2]/95 relative z-10 mb-6">
                <div className="w-full h-full rounded-t-full rounded-b-xl overflow-hidden border border-[#C59B6D]/45 flex items-end justify-center bg-gradient-to-b from-[#FBF7F2] via-[#F8EFE4] to-[#F1E0CE] pt-6 pb-2 px-4">
                  {isSvgMode || !safeGroomPhotoUrl ? (
                    <CoupleCharacterSvg
                      preset={svgCharacterPreset}
                      variant="groom"
                      className="w-full h-full"
                    />
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={safeGroomPhotoUrl}
                      alt={`${groomName} - Mempelai Pria`}
                      className="w-full h-full object-cover rounded-t-full rounded-b-xl outline outline-1 -outline-offset-1 outline-black/10"
                      loading="lazy"
                    />
                  )}
                </div>
              </ScrollLinkedItem>

              <ScrollLinkedItem offsetY={36} stage={4} className="text-center">
                <span className="font-script text-3xl sm:text-4xl text-[#6B1222] block mt-2 mb-0.5 leading-none">
                  Fauzan
                </span>
                <h3 className="typo-card-title mt-1 text-[#6B1222]">
                  {groomName}
                </h3>
                <p className="mt-2 text-xs sm:text-sm font-serif italic text-[#6E4A50]">
                  {groomOrderText}
                </p>
                {groomParents?.trim() ? (
                  <p className="text-xs sm:text-sm font-medium text-[#3B1A20] mt-0.5">
                    {groomParents}
                  </p>
                ) : null}
              </ScrollLinkedItem>

              {groomBio?.trim() ? (
                <ScrollLinkedItem offsetY={36} stage={5} className="mt-4 w-full max-w-[340px]">
                  <div className="p-4 rounded-2xl bg-[#FBF7F2]/90 backdrop-blur-sm border border-[#6B1222]/16 shadow-xs relative overflow-hidden">
                    <p className="typo-body text-center mx-auto text-[#3B1A20] relative z-10">
                      {groomBio}
                    </p>
                  </div>
                </ScrollLinkedItem>
              ) : null}
            </article>
          </ScrollReveal>

          {/* Center Divider Gunungan & Ampersand */}
          <div className="flex items-center justify-center gap-2 sm:gap-3.5 my-4 md:my-0">
            <ScrollReveal direction="left" stage={2}>
              <ScrollLinkedItem offsetY={24} stage={2}>
                <div className="-rotate-12 w-10 sm:w-12 h-14 sm:h-16 flex items-center justify-center opacity-85">
                  <GununganWayang variant="royal-solid" tone="gold-harmony" />
                </div>
              </ScrollLinkedItem>
            </ScrollReveal>

            <ScrollReveal direction="center-scale" stage={2}>
              <ScrollLinkedItem offsetY={36} stage={2}>
                <span className="font-script text-5xl sm:text-6xl text-[#C59B6D] drop-shadow-sm select-none leading-none animate-gold-sheen">
                  &amp;
                </span>
              </ScrollLinkedItem>
            </ScrollReveal>

            <ScrollReveal direction="right" stage={2}>
              <ScrollLinkedItem offsetY={24} stage={2}>
                <div className="rotate-12 w-10 sm:w-12 h-14 sm:h-16 flex items-center justify-center opacity-85">
                  <GununganWayang variant="royal-solid" tone="gold-harmony" flipHorizontal />
                </div>
              </ScrollLinkedItem>
            </ScrollReveal>
          </div>

          <ScrollReveal direction="right" stage={1}>
            <article className="text-center p-4 sm:p-6 flex flex-col items-center">
              <ScrollLinkedItem offsetY={36} stage={2} className="mb-5">
                <span className="inline-block px-5 py-1.5 border border-[#C59B6D]/50 rounded-full bg-[#FBF7F2]/95 typo-eyebrow text-[#C59B6D] shadow-xs">
                  Mempelai Wanita
                </span>
              </ScrollLinkedItem>

              <ScrollLinkedItem offsetY={36} stage={3} className="w-44 h-56 sm:w-52 sm:h-64 p-1.5 rounded-t-full rounded-b-2xl border border-[#6B1222]/25 shadow-lg bg-[#FBF7F2]/95 relative z-10 mb-6">
                <div className="w-full h-full rounded-t-full rounded-b-xl overflow-hidden border border-[#C59B6D]/45 flex items-end justify-center bg-gradient-to-b from-[#FBF7F2] via-[#F8EFE4] to-[#F1E0CE] pt-6 pb-2 px-4">
                  {isSvgMode || !safeBridePhotoUrl ? (
                    <CoupleCharacterSvg
                      preset={svgCharacterPreset}
                      variant="bride"
                      className="w-full h-full"
                    />
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={safeBridePhotoUrl}
                      alt={`${brideName} - Mempelai Wanita`}
                      className="w-full h-full object-cover rounded-t-full rounded-b-xl outline outline-1 -outline-offset-1 outline-black/10"
                      loading="lazy"
                    />
                  )}
                </div>
              </ScrollLinkedItem>

              <ScrollLinkedItem offsetY={36} stage={4} className="text-center">
                <span className="font-script text-3xl sm:text-4xl text-[#6B1222] block mt-2 mb-0.5 leading-none">
                  Sinta
                </span>
                <h3 className="typo-card-title mt-1 text-[#6B1222]">
                  {brideName}
                </h3>
                <p className="mt-2 text-xs sm:text-sm font-serif italic text-[#6E4A50]">
                  {brideOrderText}
                </p>
                {brideParents?.trim() ? (
                  <p className="text-xs sm:text-sm font-medium text-[#3B1A20] mt-0.5">
                    {brideParents}
                  </p>
                ) : null}
              </ScrollLinkedItem>

              {brideBio?.trim() ? (
                <ScrollLinkedItem offsetY={36} stage={5} className="mt-4 w-full max-w-[340px]">
                  <div className="p-4 rounded-2xl bg-[#FBF7F2]/90 backdrop-blur-sm border border-[#6B1222]/16 shadow-xs relative overflow-hidden">
                    <p className="typo-body text-center mx-auto text-[#3B1A20] relative z-10">
                      {brideBio}
                    </p>
                  </div>
                </ScrollLinkedItem>
              ) : null}
            </article>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
