/**
 * @file nexus-landing.tsx
 * @description Public landing experience for Nexus built around GlyphPortal and Motion.
 * @architecture Client component wrapping the page in MotionConfig (reducedMotion="user"),
 *   resolving the preloaded Sora font before configuring GlyphPortal so WebKit/Canvas ink
 *   measurement never stalls, then rendering Nexus's plain-language workflow, features,
 *   sign-up CTA, and footer.
 */
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MotionConfig, animate, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  FolderKanban,
  HardDrive,
  Heart,
  Search,
} from "lucide-react";
import GlyphPortal, {
  type GlyphPortalStyle,
} from "@/components/ui/glyph-portal";
import { Button } from "@/components/ui/button";

const FALLBACK_PORTAL_FONT = '"Arial Black", "Arial", sans-serif';

const PORTAL_THEME: GlyphPortalStyle = {
  "--gp-paper": "#F8F4FB",
  "--gp-ink": "#2D1B4E",
  "--gp-field": "#20123A",
  "--gp-foreground": "#FBF9FE",
};

const WORKFLOW_STEPS = [
  {
    step: "01",
    title: "Collect",
    body: "Save articles from the web, jot down notes, or upload PDFs and images as you find them.",
  },
  {
    step: "02",
    title: "Organize",
    body: "Group everything into clear projects and simple lists—one calm home per topic, class, or idea.",
  },
  {
    step: "03",
    title: "Read & Find",
    body: "Open documents in a clean, distraction-free reader and search across your entire library in seconds.",
  },
] as const;

const NEXUS_FEATURES = [
  {
    icon: FolderKanban,
    title: "Spaces for every topic",
    description:
      "Keep separate projects for work, study, travel, or hobbies so nothing gets buried in browser tabs.",
  },
  {
    icon: BookOpen,
    title: "Calm reading across formats",
    description:
      "Write clean notes, save web links, keep reference photos, and read PDFs with adjustable fonts and saved progress.",
  },
  {
    icon: Search,
    title: "Find anything in seconds",
    description:
      "Search across every note, link, and file at once, or star your favorites so key pages are always one click away.",
  },
  {
    icon: HardDrive,
    title: "Your files stay yours",
    description:
      "PDFs and images you upload are stored safely inside your own Google Drive, keeping your library under your control.",
  },
] as const;

const CALM_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * @desc    Verify that the preloaded Sora face is ready for GlyphPortal canvas measurement.
 * @returns {string | null} Verified font stack for GlyphPortal once ready.
 */
function useVerifiedSoraFont(): string | null {
  const [fontStack, setFontStack] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const resolveFont = async () => {
      try {
        await document.fonts.ready;
        const bodyFont = getComputedStyle(document.body).fontFamily;
        const candidates =
          bodyFont.match(/(?:[^,"']+|"[^"]*"|'[^']*')+/g) ?? [];
        const verified = candidates.filter((family) => {
          try {
            return document.fonts.check(`800 100px ${family.trim()}`, "NEXUS");
          } catch {
            return false;
          }
        });

        if (!cancelled) {
          setFontStack(
            verified.length > 0
              ? `${verified.join(",")}, ${FALLBACK_PORTAL_FONT}`
              : FALLBACK_PORTAL_FONT,
          );
        }
      } catch {
        if (!cancelled) {
          setFontStack(FALLBACK_PORTAL_FONT);
        }
      }
    };

    const timeoutId = window.setTimeout(() => {
      if (!cancelled) {
        setFontStack((prev) => prev ?? FALLBACK_PORTAL_FONT);
      }
    }, 1400);

    void resolveFont();

    return () => {
      cancelled = true;
      window.clearTimeout(timeoutId);
    };
  }, []);

  return fontStack;
}

/**
 * @desc    Full public landing page composition for Nexus.
 * @returns {JSX.Element}
 */
export function NexusLanding() {
  const portalFont = useVerifiedSoraFont();
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = rootRef.current;
    if (!container) return;

    let activeScroll: ReturnType<typeof animate> | null = null;

    const stopScroll = () => {
      if (activeScroll) {
        activeScroll.stop();
        activeScroll = null;
      }
    };

    const handleClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      const anchor = target?.closest<HTMLAnchorElement>(
        "[data-gp-enter], a[href='#features'], a[href='/#features']",
      );
      if (!anchor) return;

      const section = container.querySelector<HTMLElement>(
        "section[aria-label]",
      );
      if (!section) return;

      event.preventDefault();
      // Blur the link so neither it nor [data-gp-content] traps focus-within.
      anchor.blur();
      stopScroll();

      const pin = section.querySelector<HTMLElement>("[data-gp-pin]");
      const height =
        parseFloat(getComputedStyle(section).getPropertyValue("--gp-height")) ||
        pin?.clientHeight ||
        window.innerHeight;
      const length =
        parseFloat(getComputedStyle(section).getPropertyValue("--gp-length")) ||
        2.4;
      const sectionTop = window.scrollY + section.getBoundingClientRect().top;
      const targetY = Math.max(0, sectionTop + height * length * 0.98);

      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      if (reduced) {
        window.scrollTo({ top: targetY, behavior: "auto" });
        return;
      }

      activeScroll = animate(window.scrollY, targetY, {
        duration: 1.25,
        ease: [0.32, 0.08, 0.24, 1],
        onUpdate: (latest) => {
          window.scrollTo(0, latest);
        },
        onComplete: () => {
          activeScroll = null;
        },
      });
    };

    const handleKeyCancel = (event: KeyboardEvent) => {
      if (
        [
          "ArrowUp",
          "ArrowDown",
          "PageUp",
          "PageDown",
          "Home",
          "End",
          " ",
        ].includes(event.key)
      ) {
        stopScroll();
      }
    };

    container.addEventListener("click", handleClick);
    window.addEventListener("wheel", stopScroll, { passive: true });
    window.addEventListener("touchstart", stopScroll, { passive: true });
    window.addEventListener("keydown", handleKeyCancel);

    return () => {
      stopScroll();
      container.removeEventListener("click", handleClick);
      window.removeEventListener("wheel", stopScroll);
      window.removeEventListener("touchstart", stopScroll);
      window.removeEventListener("keydown", handleKeyCancel);
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={rootRef}
        data-nexus-landing
        className="min-h-screen bg-[#F8F4FB] text-[#2D1B4E] antialiased selection:bg-[#6247AA] selection:text-white"
      >
        <style>{`
          [data-nexus-landing] [data-gp-pin] {
            container-type: size;
          }
          [data-nexus-landing] [data-gp-caption] {
            inset: calc(var(--gp-word-bottom, 62%) + clamp(72px, 9.5vh, 96px)) 24px auto;
            justify-content: center;
          }
          [data-nexus-landing] [data-gp-hint] {
            display: none;
          }
          [data-nexus-landing] [data-gp-enter] {
            min-height: 46px;
            padding: 0 22px;
            gap: 18px;
            background: #2D1B4E;
            border: 1px solid #2D1B4E;
            border-radius: 9999px;
            color: #FBF9FE;
            font-family: var(--font-sora), Arial, sans-serif;
            font-size: 13px;
            font-weight: 500;
            letter-spacing: 0.01em;
            box-shadow: 0 6px 20px rgba(45, 27, 78, 0.16);
            transition: background-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
          }
          [data-nexus-landing] [data-gp-enter]:hover {
            background: #6247AA;
            border-color: #6247AA;
            transform: translateY(-1px);
            box-shadow: 0 10px 24px rgba(98, 71, 170, 0.24);
          }
          [data-nexus-landing] [data-gp-enter]:focus-visible {
            outline: 2px solid #6247AA;
            outline-offset: 4px;
            background: #2D1B4E;
            color: #FBF9FE;
            padding: 0 22px;
            margin: 0;
          }
          [data-nexus-landing] [data-gp-touch-picker] {
            top: auto;
            bottom: 18px;
            left: 50%;
          }
          [data-nexus-landing] [data-gp-select] {
            border-color: rgba(45, 27, 78, 0.18);
            border-radius: 9999px;
            font-family: var(--font-sora), Arial, sans-serif;
            font-size: 12px;
            color: #2D1B4E;
            background: rgba(248, 244, 251, 0.92);
          }
          [data-nexus-landing] [data-gp-content] {
            padding: clamp(4.5rem, 8vh, 6.5rem) clamp(1.25rem, 5vw, 4.5rem) clamp(5rem, 9vh, 7.5rem);
            font-family: var(--font-sora), Arial, sans-serif;
          }
          [data-nexus-eyebrow] {
            position: absolute;
            inset: auto 24px calc(100% - var(--gp-word-top, 30%) + clamp(14px, 2.8vh, 26px));
          }
          [data-nexus-support] {
            position: absolute;
            inset: calc(var(--gp-word-bottom, 62%) + clamp(14px, 2.8vh, 24px)) 24px auto;
          }
          [data-nexus-scroll-note] {
            position: absolute;
            inset: auto 24px clamp(20px, 4vh, 36px);
          }
          @media (any-pointer: coarse) {
            [data-nexus-scroll-note] {
              bottom: 72px;
            }
          }
          @media (max-width: 639px) {
            [data-nexus-landing] [data-gp-caption] {
              top: calc(var(--gp-word-bottom, 62%) + 88px);
            }
          }
          @media (max-height: 520px) {
            [data-nexus-eyebrow] {
              bottom: calc(100% - var(--gp-word-top, 30%) + 10px);
            }
            [data-nexus-support] {
              top: calc(var(--gp-word-bottom, 62%) + 10px);
            }
            [data-nexus-landing] [data-gp-caption] {
              top: calc(var(--gp-word-bottom, 62%) + 44px);
            }
            [data-nexus-scroll-note] {
              display: none;
            }
          }
        `}</style>

        <main>
          <GlyphPortal
            word="NEXUS"
            focusChar="X"
            interactive
            scrollLength={2.4}
            fontFamily={portalFont ?? FALLBACK_PORTAL_FONT}
            fontWeight={800}
            enterLabel="Step inside"
            style={PORTAL_THEME}
            background={
              <div className="absolute inset-0 scale-[var(--gp-field-scale,1)] overflow-hidden bg-[#20123A]">
                <Image
                  src="https://images.unsplash.com/photo-1568667256549-094345857637?auto=format&fit=crop&w=1800&q=80"
                  alt=""
                  fill
                  priority
                  sizes="100vw"
                  className="object-cover object-center opacity-45 saturate-50"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(circle at 20% 15%, rgba(129, 90, 192, 0.42), transparent 45%), radial-gradient(circle at 80% 82%, rgba(98, 71, 170, 0.32), transparent 48%), linear-gradient(180deg, rgba(32, 18, 58, 0.78) 0%, rgba(32, 18, 58, 0.90) 65%, #20123A 100%)",
                  }}
                />
              </div>
            }
            front={
              <div className="relative h-full w-full">
                <motion.header
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: CALM_EASE }}
                  className="absolute inset-x-6 top-6 flex items-center justify-between gap-4 sm:inset-x-10 sm:top-8 lg:inset-x-14"
                >
                  <Link
                    href="/"
                    className="inline-flex items-center gap-2.5 rounded-full py-1 pr-2 text-[#2D1B4E] transition-opacity hover:opacity-80"
                  >
                    <Image
                      src="/nexus-icon-128x128.png"
                      alt="Nexus logo"
                      width={28}
                      height={28}
                      className="size-7 rounded-lg object-contain"
                    />
                    <span className="text-lg font-semibold tracking-tight">
                      nexus.
                    </span>
                  </Link>

                  <Link
                    href="/signin"
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#2D1B4E]/15 bg-white/75 px-4 text-xs font-medium text-[#2D1B4E] backdrop-blur-sm transition-colors hover:border-[#6247AA]/40 hover:bg-white sm:text-sm"
                  >
                    <span>Sign in</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </motion.header>

                <motion.p
                  data-nexus-eyebrow
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.08, ease: CALM_EASE }}
                  className="m-0 text-center text-xs font-medium tracking-[0.04em] text-[#6247AA] sm:text-sm"
                >
                  A quiet home for your research and learning
                </motion.p>

                <motion.p
                  data-nexus-support
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.14, ease: CALM_EASE }}
                  className="mx-auto my-0 max-w-md text-center text-sm font-normal text-[#2D1B4E]/75 sm:max-w-xl sm:text-base"
                >
                  Projects, reading notes, links, and PDFs—organized in one calm
                  place.
                </motion.p>

                <p
                  data-nexus-scroll-note
                  className="m-0 text-center text-[11px] font-medium tracking-wide text-[#2D1B4E]/55"
                >
                  Hover or tap any letter in NEXUS, then scroll to step inside ↓
                </p>
              </div>
            }
          >
            <div
              id="features"
              className="mx-auto flex w-full max-w-6xl flex-col gap-12 sm:gap-16"
            >
              {/* Editorial Thesis */}
              <div className="max-w-3xl space-y-4">
                <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#DEC9E9]/85">
                  Inside Nexus
                </p>
                <h2
                  className="m-0 text-3xl font-normal leading-[1.12] tracking-[-0.025em] text-[#FBF9FE] sm:text-5xl"
                  style={{ fontFamily: '"Gambetta", Georgia, serif' }}
                >
                  One quiet place for everything you’re learning.
                </h2>
                <p className="max-w-2xl text-base leading-relaxed text-[#DEC9E9]/85 sm:text-lg">
                  Instead of scattered bookmarks, forgotten downloads, and ten
                  different apps, Nexus gives your ideas a clear, peaceful
                  structure you can actually return to.
                </p>
              </div>

              {/* 3-Step User Journey */}
              <div className="grid grid-cols-1 gap-6 border-t border-[#DEC9E9]/20 pt-8 md:grid-cols-3 md:gap-10">
                {WORKFLOW_STEPS.map((item) => (
                  <div key={item.step} className="space-y-2">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-xs font-medium tracking-widest text-[#DEC9E9]/70">
                        {item.step}
                      </span>
                      <h3 className="text-lg font-medium tracking-tight text-[#FBF9FE]">
                        {item.title}
                      </h3>
                    </div>
                    <p className="text-sm leading-relaxed text-[#DEC9E9]/80 sm:text-[15px]">
                      {item.body}
                    </p>
                  </div>
                ))}
              </div>

              {/* 4 Plain-English Feature Cards */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5">
                {NEXUS_FEATURES.map((feature) => {
                  const Icon = feature.icon;
                  return (
                    <motion.article
                      key={feature.title}
                      whileHover={{ y: -3 }}
                      transition={{
                        type: "spring",
                        stiffness: 320,
                        damping: 28,
                      }}
                      className="group rounded-2xl border border-[#DEC9E9]/18 bg-[#2D1B4E]/55 p-6 backdrop-blur-md transition-colors hover:border-[#DEC9E9]/35 hover:bg-[#2D1B4E]/75"
                    >
                      <div className="mb-4 inline-flex size-10 items-center justify-center rounded-xl border border-[#DEC9E9]/20 bg-[#6247AA]/30 text-[#DEC9E9]">
                        <Icon className="size-5" aria-hidden="true" />
                      </div>
                      <h3 className="text-lg font-medium tracking-tight text-[#FBF9FE]">
                        {feature.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#DEC9E9]/80 sm:text-[15px]">
                        {feature.description}
                      </p>
                    </motion.article>
                  );
                })}
              </div>
            </div>
          </GlyphPortal>

          {/* Clean Archival CTA Section */}
          <section
            id="get-started"
            aria-labelledby="cta-heading"
            className="relative overflow-hidden bg-[#F8F4FB] px-6 py-24 text-[#2D1B4E] sm:px-10 sm:py-32"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 size-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#DEC9E9]/45 blur-[120px]"
            />

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.5, ease: CALM_EASE }}
              className="relative mx-auto flex max-w-2xl flex-col items-center text-center"
            >
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#6247AA]">
                Start in seconds
              </p>
              <h2
                id="cta-heading"
                className="mt-3 text-4xl font-normal leading-[1.1] tracking-[-0.025em] text-[#2D1B4E] sm:text-6xl"
                style={{ fontFamily: '"Gambetta", Georgia, serif' }}
              >
                Ready to build your Nexus?
              </h2>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-[#2D1B4E]/75 sm:text-lg">
                Sign in with your account to create your first project, save
                what matters, and enjoy a calmer way to read.
              </p>

              <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
                <motion.div
                  whileHover={{ y: -2, scale: 1.01 }}
                  whileTap={{ scale: 0.985 }}
                  transition={{ type: "spring", stiffness: 360, damping: 26 }}
                >
                  <Button
                    size="lg"
                    className="h-13 rounded-full bg-[#6247AA] px-8 text-base font-medium text-white shadow-lg shadow-[#6247AA]/20 hover:bg-[#533a96]"
                    nativeButton={false}
                    render={<Link href="/signin" />}
                  >
                    Get started — it’s free
                    <ArrowRight className="ml-2 size-4" aria-hidden="true" />
                  </Button>
                </motion.div>

                <Link
                  href="/signin"
                  className="inline-flex min-h-[44px] items-center rounded-full px-5 text-sm font-medium text-[#2D1B4E]/80 transition-colors hover:text-[#6247AA]"
                >
                  Already have an account? Sign in
                </Link>
              </div>
            </motion.div>
          </section>
        </main>

        {/* Minimal Editorial Footer */}
        <NexusFooter />
      </div>
    </MotionConfig>
  );
}

/**
 * @desc    Shared editorial footer used across the landing, terms, and privacy pages.
 * @returns {JSX.Element}
 */
export function NexusFooter() {
  return (
    <footer className="border-t border-[#DEC9E9]/15 bg-[#20123A] px-6 py-14 text-[#FBF9FE] sm:px-10">
      <div className="mx-auto flex w-full max-w-6xl flex-col justify-between gap-12 md:flex-row">
        <div className="max-w-sm space-y-4">
          <div className="flex items-center gap-3">
            <Image
              src="/DarkIcon.png"
              alt="Nexus Icon"
              width={44}
              height={44}
              className="size-11 rounded-xl object-contain"
            />
            <span
              className="text-3xl font-normal tracking-tight text-[#FBF9FE]"
              style={{ fontFamily: '"Gambetta", Georgia, serif' }}
            >
              Nexus
            </span>
          </div>
          <p className="text-sm leading-relaxed text-[#DEC9E9]/75 sm:text-base">
            Your personal knowledge workspace—a quiet home for research,
            reading, and ideas.
          </p>
        </div>

        <div className="flex gap-14 sm:gap-20">
          <div className="flex flex-col gap-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#DEC9E9]/60">
              Platform
            </h3>
            <Link
              href="/signin"
              className="text-sm text-[#DEC9E9]/85 transition-colors hover:text-white"
            >
              Sign in
            </Link>
            <Link
              href="/signin"
              className="text-sm text-[#DEC9E9]/85 transition-colors hover:text-white"
            >
              Get started
            </Link>
            <Link
              href="/#features"
              className="text-sm text-[#DEC9E9]/85 transition-colors hover:text-white"
            >
              Features
            </Link>
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-[#DEC9E9]/60">
              Legal
            </h3>
            <Link
              href="/terms"
              className="text-sm text-[#DEC9E9]/85 transition-colors hover:text-white"
            >
              Terms
            </Link>
            <Link
              href="/policy"
              className="text-sm text-[#DEC9E9]/85 transition-colors hover:text-white"
            >
              Privacy
            </Link>
            <a
              href="mailto:reetabrata.bhandari@gmail.com"
              className="text-sm text-[#DEC9E9]/85 transition-colors hover:text-white"
            >
              Contact
            </a>
          </div>
        </div>
      </div>

      <div className="mx-auto mt-12 flex w-full max-w-6xl flex-col items-center justify-between gap-4 border-t border-[#DEC9E9]/15 pt-8 text-xs text-[#DEC9E9]/55 sm:flex-row">
        <p>
          © {new Date().getFullYear()} Nexus Workspace. All rights reserved.
        </p>
        <div className="flex items-center gap-1.5">
          <span>Made with</span>
          <Heart
            className="size-3.5 fill-rose-500 text-rose-500"
            aria-hidden="true"
          />
          <span>by</span>
          <a
            href="https://jimfleax.in"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#DEC9E9]/85 transition-colors hover:text-white"
          >
            Reetabrata
          </a>
        </div>
      </div>
    </footer>
  );
}

/**
 * @desc    Shared light-themed editorial layout for public legal documents (/terms, /policy).
 * @returns {JSX.Element}
 */
export function NexusLegalLayout({
  title,
  summary,
  activePage,
  lastUpdated,
  children,
}: {
  title: string;
  summary: string;
  activePage: "terms" | "policy";
  lastUpdated: string;
  children: React.ReactNode;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col bg-[#F8F4FB] text-[#2D1B4E] antialiased selection:bg-[#6247AA] selection:text-white">
        <header className="sticky top-0 z-40 border-b border-[#2D1B4E]/10 bg-[#F8F4FB]/85 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-6 sm:px-10">
            <div className="flex items-center gap-4">
              <Link
                href="/"
                className="group inline-flex items-center gap-2 rounded-full py-1.5 pr-3 text-sm font-medium text-[#2D1B4E]/80 transition-colors hover:text-[#6247AA]"
              >
                <ArrowLeft
                  className="size-4 transition-transform group-hover:-translate-x-0.5"
                  aria-hidden="true"
                />
                <span>Back to Home</span>
              </Link>
              <span
                aria-hidden="true"
                className="hidden h-4 w-px bg-[#2D1B4E]/15 sm:inline-block"
              />
              <Link
                href="/"
                className="hidden items-center gap-2 text-[#2D1B4E] transition-opacity hover:opacity-80 sm:inline-flex"
              >
                <Image
                  src="/nexus-icon-128x128.png"
                  alt="Nexus logo"
                  width={22}
                  height={22}
                  className="size-5.5 rounded-md object-contain"
                />
                <span className="text-base font-semibold tracking-tight">
                  nexus.
                </span>
              </Link>
            </div>

            <nav
              aria-label="Legal navigation"
              className="flex items-center gap-2"
            >
              <Link
                href="/terms"
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                  activePage === "terms"
                    ? "bg-[#6247AA] text-white"
                    : "text-[#2D1B4E]/75 hover:bg-[#2D1B4E]/5 hover:text-[#2D1B4E]"
                }`}
              >
                Terms
              </Link>
              <Link
                href="/policy"
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                  activePage === "policy"
                    ? "bg-[#6247AA] text-white"
                    : "text-[#2D1B4E]/75 hover:bg-[#2D1B4E]/5 hover:text-[#2D1B4E]"
                }`}
              >
                Privacy
              </Link>
              <Link
                href="/signin"
                className="ml-1 hidden min-h-[36px] items-center rounded-full border border-[#2D1B4E]/15 bg-white/80 px-4 text-xs font-medium text-[#2D1B4E] transition-colors hover:border-[#6247AA]/40 hover:bg-white sm:inline-flex sm:text-sm"
              >
                Sign in
              </Link>
            </nav>
          </div>
        </header>

        <main className="relative flex-1 px-4 py-12 sm:px-8 sm:py-16 lg:py-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-24 size-[32rem] -translate-x-1/2 rounded-full bg-[#DEC9E9]/45 blur-[130px]"
          />

          <motion.article
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: CALM_EASE }}
            className="relative mx-auto w-full max-w-3xl rounded-3xl border border-[#2D1B4E]/10 bg-white p-7 shadow-[0_12px_40px_rgba(45,27,78,0.06)] sm:p-12 md:p-14"
          >
            <header className="border-b border-[#2D1B4E]/10 pb-8">
              <p className="text-xs font-medium uppercase tracking-[0.16em] text-[#6247AA]">
                Legal · Nexus Workspace
              </p>
              <h1
                className="mt-3 text-4xl font-normal leading-[1.1] tracking-[-0.025em] text-[#2D1B4E] sm:text-5xl"
                style={{ fontFamily: '"Gambetta", Georgia, serif' }}
              >
                {title}
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#2D1B4E]/75 sm:text-lg">
                {summary}
              </p>
              <p className="mt-4 text-xs font-medium tracking-wide text-[#2D1B4E]/50">
                Last updated: {lastUpdated}
              </p>
            </header>

            <div className="mt-9 space-y-9 text-[15px] leading-[1.75] text-[#2D1B4E]/80 sm:text-base sm:leading-[1.8]">
              {children}
            </div>
          </motion.article>
        </main>

        <NexusFooter />
      </div>
    </MotionConfig>
  );
}

/**
 * @desc    Shared numbered section block for legal documents (/terms, /policy).
 * @returns {JSX.Element}
 */
export function NexusLegalSection({
  number,
  title,
  first = false,
  children,
}: {
  number: string;
  title: string;
  first?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      className={`space-y-2.5 ${first ? "" : "border-t border-[#2D1B4E]/8 pt-7"}`}
    >
      <div className="flex items-baseline gap-3">
        <span className="font-mono text-xs font-medium tracking-widest text-[#6247AA]">
          {number}
        </span>
        <h2 className="text-lg font-semibold tracking-tight text-[#2D1B4E] sm:text-xl">
          {title}
        </h2>
      </div>
      <div className="space-y-3 pl-0 sm:pl-8">{children}</div>
    </section>
  );
}
