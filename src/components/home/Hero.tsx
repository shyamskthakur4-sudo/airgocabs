import React, { useEffect, useState } from 'react';
import { BookingWidget } from './BookingWidget';

export const Hero: React.FC = () => {
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const preloader = document.getElementById('airgo-preloader');
    if (!preloader || preloader.classList.contains('is-hidden')) {
      const raf = requestAnimationFrame(() => setRevealed(true));
      return () => cancelAnimationFrame(raf);
    }

    const onPreloaderExit = () => {
      setTimeout(() => setRevealed(true), 80);
    };
    window.addEventListener('airgo:preloader-exit', onPreloaderExit);
    const fallback = setTimeout(() => setRevealed(true), 2400);

    return () => {
      window.removeEventListener('airgo:preloader-exit', onPreloaderExit);
      clearTimeout(fallback);
    };
  }, []);

  return (
    <section
      className={`bg-[#F5F5F7] pt-24 sm:pt-28 pb-12 lg:pb-16 px-3 sm:px-6 lg:px-8 ${
        revealed ? 'hero-revealed' : ''
      }`}
    >
      <div className="max-w-7xl mx-auto">
        {/* Framed Rounded Architectural Hero */}
        <div className="relative rounded-[28px] sm:rounded-[32px] min-h-[480px] sm:min-h-[540px] lg:min-h-[580px] overflow-hidden bg-[#0B0C0E] flex items-end lg:items-center">
          {/* LCP Hero Image — Explicit dimensions, fetchPriority="high", zero lazy load */}
          <img
            src="/images/hero-airport-car.jpg"
            alt="AirGo Cabs Indore Airport Terminal 1 Self-Drive and Chauffeur Fleet"
            fetchPriority="high"
            width={1920}
            height={1080}
            className="hero-photo-reveal absolute inset-0 w-full h-full object-cover object-[74%_58%] sm:object-[70%_54%]"
          />

          {/* Restrained Dark Gradient Scrim for Crisp White Editorial Typography */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#0B0C0E]/82 via-[#0B0C0E]/48 to-[#0B0C0E]/15"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#0B0C0E]/70 via-[#0B0C0E]/20 to-transparent"
          />

          {/* Editorial Headline Overlay */}
          <div className="relative z-10 w-full px-6 sm:px-12 lg:px-16 pt-16 pb-24 sm:pb-28">
            <div className="max-w-xl space-y-5">
              <h1 className="font-display font-semibold text-4xl sm:text-6xl lg:text-[64px] tracking-[-0.03em] text-white leading-[1.05]">
                <span className="hero-mask">
                  <span className="hero-reveal-line" style={{ transitionDelay: '40ms' }}>
                    Indore Mobility.
                  </span>
                </span>
                <span className="hero-mask">
                  <span className="hero-reveal-line" style={{ transitionDelay: '120ms' }}>
                    Redefined.
                  </span>
                </span>
              </h1>

              <p
                className="hero-reveal-fade text-sm sm:text-base text-white/85 font-normal leading-relaxed max-w-md"
                style={{ transitionDelay: '180ms' }}
              >
                Curated self-drive hatchbacks, sedans, and SUVs with express handover at Devi Ahilya Bai Holkar Airport (IDR) and Malwa outstation rides.
              </p>
            </div>
          </div>
        </div>

        {/* Overlapping Unified Booking Dock */}
        <div className="relative z-20 -mt-14 max-w-4xl mx-auto px-2 sm:px-0">
          <BookingWidget />
        </div>
      </div>
    </section>
  );
};
