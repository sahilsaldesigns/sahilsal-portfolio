import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false, follow: true },
};

const BUTTON_BASE =
  "inline-flex items-center justify-center px-6 py-2 rounded-xl border-2 text-[16px] leading-[30px] md:text-[18px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2";

export default function NotFound() {
  return (
    <section className="relative overflow-hidden">
      <div className="relative z-2 flex flex-col items-center text-center px-4 pt-16 pb-24 md:pt-24 md:pb-32 bg-[radial-gradient(circle,white_0%,rgba(255,255,255,0)_80%)]">
        {/* 4 [logo] 4 — the logo tile stands in for the zero */}
        <p
          aria-hidden="true"
          className="nf-fade flex items-center gap-3 md:gap-5 font-[family-name:var(--font-lustria)] text-[#111011] text-[88px] leading-none md:text-[160px]"
        >
          <span>4</span>
          <Image
            src="/uploads/img/header-logo.svg"
            alt=""
            width={48}
            height={48}
            priority
            className="nf-logo w-[64px] h-[64px] md:w-[116px] md:h-[116px]"
          />
          <span>4</span>
        </p>

        <h1
          style={{ animationDelay: "120ms" }}
          className="nf-fade mt-8 md:mt-12 max-w-[605px] text-[#111011] text-[24px] leading-[30px] tracking-[-0.02em] md:text-[44px] md:leading-[52px]"
        >
          This Page Took A Wrong Turn
        </h1>

        <p
          style={{ animationDelay: "220ms" }}
          className="nf-fade mt-4 md:mt-6 max-w-[520px] text-[#757575] text-[14px] leading-[23px] md:text-[18px] md:leading-[30px]"
        >
          The page you&apos;re looking for doesn&apos;t exist or may have moved.
          Let&apos;s get you back on track.
        </p>

        <div
          style={{ animationDelay: "320ms" }}
          className="nf-fade mt-8 md:mt-10 flex flex-col sm:flex-row items-center gap-3 sm:gap-4"
        >
          <Link
            href="/"
            className={`${BUTTON_BASE} border-black bg-black text-white hover:bg-white hover:text-black`}
          >
            Back to Home
          </Link>
          <Link
            href="/about"
            className={`${BUTTON_BASE} border-gray-300 text-black hover:border-black hover:bg-black hover:text-white`}
          >
            About Me
          </Link>
        </div>
      </div>

      {/* Side line art — same pieces and reveal as the home hero, desktop only */}
      <div className="hidden md:block absolute left-0 top-8 max-w-[440px] w-1/2 overflow-hidden pointer-events-none select-none">
        <div className="bg-reveal-edge bg-reveal-left" />
        <Image src="/uploads/img/home-desk-left-line.svg" alt="" width={800} height={500} className="w-full" />
      </div>
      <div className="hidden md:block absolute right-0 bottom-16 max-w-[440px] w-1/2 overflow-hidden ml-auto pointer-events-none select-none">
        <div className="bg-reveal-edge bg-reveal-right" />
        <Image src="/uploads/img/home-desk-right-line.svg" alt="" width={800} height={500} className="w-full" />
      </div>
    </section>
  );
}
