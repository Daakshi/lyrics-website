"use client";

import Container from './Container';

const Hero = ({ search, ...listProps }) => {
  const containerStyle = { maxWidth: '1280px', width: '100%', marginLeft: 'auto', marginRight: 'auto' };

  return (
    <div className="w-full bg-transparent overflow-hidden">
      {/* ── 1. Hero Main Section ── */}
      {!search && (
        <section className="w-full bg-transparent">
          <div
            style={{ ...containerStyle, paddingTop: '5rem' }}
            className="px-6 sm:px-10 lg:px-16 pb-20 md:pb-28 grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-20 items-center"
          >
            {/* Left Column: Typography & CTAs */}
            <div className="lg:col-span-7 flex flex-col items-start text-left animate-fadeInUp">
              
              {/* Eyebrow tag with horizontal dash */}
              <div className="flex items-center gap-4" style={{ marginBottom: '3rem' }}>
                <span className="w-10 h-[1.5px] bg-[#C07A2B]" />
                <span className="font-sans text-[11px] md:text-xs tracking-[0.25em] uppercase font-semibold text-[#C07A2B]">
                  A LITTLE PEACE, EVERY DAY
                </span>
              </div>

              {/* Main Heading */}
              <h1
                className="font-serif text-[#4A1010] text-5xl sm:text-6xl lg:text-[76px] font-bold tracking-tight"
                style={{ lineHeight: '1.25', marginBottom: '2.5rem' }}
              >
                Find your stillness <br />
                <span className="italic font-semibold text-[#C07A2B]">
                  in every verse.
                </span>
              </h1>

              {/* Subtext */}
              <p
                className="font-sans text-[#8A7E72] text-base md:text-[17px] max-w-lg"
                style={{ lineHeight: '1.8', marginBottom: '3rem' }}
              >
                A gentle collection of Krishna bhajans, sacred lyrics, and timeless stories to bring devotion closer to home.
              </p>

              {/* Action Buttons */}
              <div className="flex items-center gap-7 flex-wrap" style={{ marginBottom: '3.5rem' }}>
                <a
                  href="/#lyrics"
                  className="bg-[#6B1A1A] hover:bg-[#4A1010] text-white font-sans text-sm font-medium rounded-xl transition-all duration-200 flex items-center shadow-sm hover:shadow-md cursor-pointer overflow-hidden"
                  style={{ height: '52px' }}
                >
                  <span style={{ padding: '0 1.5rem' }}>Explore the collection</span>
                  <span className="h-full border-l border-white/20 flex items-center justify-center font-bold" style={{ padding: '0 1.2rem' }}>
                    →
                  </span>
                </a>

                <a
                  href="https://youtube.com/@vibewithkrishna-z4z"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#4A1010] hover:text-[#C07A2B] font-sans text-sm font-medium flex items-center gap-4 transition-colors cursor-pointer group"
                >
                  <span className="w-11 h-11 rounded-full border-2 border-[#6B1A1A]/30 flex items-center justify-center text-[#6B1A1A] shrink-0 transition-all group-hover:border-[#C07A2B] group-hover:text-[#C07A2B]">
                    <span className="translate-x-[1px] text-xs">▶</span>
                  </span>
                  <span>Listen now</span>
                </a>
              </div>

            </div>

            {/* Right Column: Decorative Disc Graphic */}
            <div className="lg:col-span-5 flex items-center justify-center relative min-h-[420px] md:min-h-[480px] animate-fadeIn">
              
              {/* Background Concentric Orbital Rings */}
              <div className="absolute w-[380px] h-[380px] md:w-[460px] md:h-[460px] rounded-full border border-[#6B1A1A]/10 pointer-events-none animate-pulse-ring" />
              <div className="absolute w-[300px] h-[300px] md:w-[370px] md:h-[370px] rounded-full border border-dashed border-[#6B1A1A]/15 pointer-events-none" />

              {/* Floating Pill Top Right */}
              <div className="absolute top-8 right-0 sm:right-4 bg-white/90 backdrop-blur-sm border border-[#6B1A1A]/8 rounded-lg flex items-center gap-2.5 z-10 shadow-lg shadow-black/5" style={{ padding: '0.6rem 1rem' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#C07A2B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
                <span className="font-sans text-xs font-medium text-[#4A1010]">Sacred sounds</span>
              </div>

              {/* Floating Pill Bottom Left */}
              <div className="absolute bottom-10 left-0 sm:left-4 bg-white/90 backdrop-blur-sm border border-[#6B1A1A]/8 rounded-lg flex items-center gap-2.5 z-10 shadow-lg shadow-black/5" style={{ padding: '0.6rem 1rem' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C07A2B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                  <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />
                </svg>
                <span className="font-sans text-xs font-medium text-[#4A1010]">Read along</span>
              </div>

              {/* Main Central Maroon Disc */}
              <div className="w-[240px] h-[240px] md:w-[270px] md:h-[270px] rounded-full bg-[#6B1A1A] shadow-[0_25px_60px_rgba(107,26,26,0.35)] flex items-center justify-center p-4 relative z-0 animate-float">
                <div className="w-full h-full rounded-full border border-[#C07A2B]/40 flex flex-col items-center justify-center gap-1 bg-gradient-to-b from-[#6B1A1A] to-[#4A1010]">
                  
                  {/* Stylized Devanagari क Symbol with Flute Motif */}
                  <svg
                    viewBox="0 0 100 100"
                    className="w-24 h-24 text-[#C07A2B]"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {/* Flute Top Line */}
                    <line x1="15" y1="35" x2="85" y2="35" strokeWidth="4" />
                    {/* Flute Details (left tassels) */}
                    <path d="M18,35 C14,42 12,48 10,50" strokeWidth="2.5" />
                    <path d="M18,35 C16,45 15,52 14,55" strokeWidth="2.5" />
                    {/* Vertical Stem */}
                    <line x1="50" y1="20" x2="50" y2="78" strokeWidth="4.5" />
                    {/* Left closed loop */}
                    <path d="M50,48 C32,48 32,35 50,35" fill="none" />
                    {/* Right open loop */}
                    <path d="M50,48 C65,48 68,68 55,75" fill="none" />
                  </svg>

                  {/* Devanagari Subtext */}
                  <span className="font-serif text-xs md:text-sm text-white/80 tracking-widest mt-1">
                    श्री कृष्ण
                  </span>
                </div>
              </div>
            </div>

          </div>
        </section>
      )}

      {/* ── 2. The Journal Banner Section ── */}
      {!search && (
        <section
          className="w-full bg-[#F2EBE0]/40 backdrop-blur-xs"
          style={{ borderTop: '1px solid rgba(107,26,26,0.1)', borderBottom: '1px solid rgba(107,26,26,0.1)' }}
        >
          <div
            style={{ ...containerStyle, paddingTop: '2.5rem', paddingBottom: '2.5rem' }}
            className="px-6 sm:px-10 lg:px-16 grid grid-cols-1 md:grid-cols-12 items-center"
          >
            {/* Journal Left Title */}
            <div className="md:col-span-4 flex flex-col justify-center" style={{ paddingRight: '2rem' }}>
              <span
                className="font-sans uppercase font-semibold text-[#C07A2B] block"
                style={{ fontSize: '11px', letterSpacing: '0.22em', marginBottom: '0.75rem' }}
              >
                THE VIBE JOURNAL
              </span>
              <h2
                className="font-serif font-bold text-[#4A1010]"
                style={{ fontSize: 'clamp(1.75rem, 3vw, 2.25rem)', lineHeight: '1.3' }}
              >
                Let devotion find you.
              </h2>
            </div>

            {/* Journal Right Content */}
            <div className="md:col-span-8 flex items-center justify-between" style={{ gap: '2rem' }}>
              <p
                className="font-sans text-[#6B5D5D]"
                style={{ fontSize: '15px', lineHeight: '1.7', maxWidth: '540px' }}
              >
                Some songs are not just heard. They are felt — quietly, deeply, and one line at a time.
              </p>
              <a
                href="https://youtube.com/@vibewithkrishna-z4z"
                target="_blank"
                rel="noreferrer"
                aria-label="Vibe with Krishna on YouTube"
                className="rounded-full border border-[#6B1A1A]/20 flex items-center justify-center text-[#6B1A1A] hover:bg-[#6B1A1A] hover:text-white transition-all duration-300 shrink-0"
                style={{ width: '48px', height: '48px', fontSize: '18px' }}
              >
                →
              </a>
            </div>

          </div>
        </section>
      )}

      {/* ── 3. Bhajan Lyrics Collection Section ── */}
      <section id="lyrics" className="w-full bg-transparent">
        <div
          style={{ ...containerStyle, paddingTop: '5rem', paddingBottom: '5rem' }}
          className="px-6 sm:px-10 lg:px-16"
        >
          <Container search={search} {...listProps} />
        </div>
      </section>
    </div>
  );
};

export default Hero;
