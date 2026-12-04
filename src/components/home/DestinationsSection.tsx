import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { formatINR } from '../../lib/utils';
import { useReservationDrawer, OutstationPreset } from '../../lib/reservationDrawer';

interface IconicRouteItem extends OutstationPreset {
  image: string;
}

const ICONIC_MALWA_ROUTES: IconicRouteItem[] = [
  {
    slug: 'indore-to-ujjain',
    label: 'Indore → Ujjain (Mahakaleshwar)',
    destination: 'Ujjain (Mahakaleshwar)',
    distanceKm: 55,
    duration: '1 hr 15 min',
    startingFare: 1499,
    image: '/images/destinations/mahakaleshwar-ujjain.jpg',
  },
  {
    slug: 'indore-to-omkareshwar',
    label: 'Indore → Omkareshwar',
    destination: 'Omkareshwar',
    distanceKm: 80,
    duration: '2 hr 15 min',
    startingFare: 2199,
    image: '/images/destinations/omkareshwar.jpg',
  },
  {
    slug: 'indore-to-maheshwar',
    label: 'Indore → Maheshwar',
    destination: 'Maheshwar',
    distanceKm: 95,
    duration: '2 hr 15 min',
    startingFare: 2399,
    image: '/images/destinations/maheshwar-fort.jpg',
  },
  {
    slug: 'indore-to-mandav',
    label: 'Indore → Mandu / Bhopal',
    destination: 'Mandu / Bhopal',
    distanceKm: 98,
    duration: '2 hr 30 min',
    startingFare: 2499,
    image: '/images/destinations/mandu-jahaz-mahal.jpg',
  },
];

export const DestinationsSection: React.FC = () => {
  const { openDrawer } = useReservationDrawer();

  return (
    <section className="py-16 sm:py-24 lg:py-28 bg-[#F5F5F7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2.5 max-w-xl">
            <h2 className="font-display font-semibold text-3xl sm:text-4xl tracking-[-0.03em] text-[#0B0C0E]">
              Iconic Malwa Outstation Routes
            </h2>
            <p className="text-sm sm:text-base text-[#6E6E73]">
              Direct one-way and round-trip rides from Indore across Madhya Pradesh&apos;s temple and heritage corridors.
            </p>
          </div>

          <Link
            to="/cabs/indore-to-ujjain"
            className="text-xs font-medium text-[#6E6E73] hover:text-[#0B0C0E] transition-colors inline-flex items-center gap-1.5"
          >
            <span>Compare outstation fare charts</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 4 Interactive Outstation Route Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {ICONIC_MALWA_ROUTES.map((route) => (
            <button
              key={route.slug}
              type="button"
              onClick={() =>
                openDrawer({
                  rentalType: 'Chauffeur',
                  packageDuration: '24h',
                  outstation: {
                    slug: route.slug,
                    label: route.label,
                    destination: route.destination,
                    distanceKm: route.distanceKm,
                    duration: route.duration,
                    startingFare: route.startingFare,
                  },
                })
              }
              className="group text-left bg-[#FFFFFF] rounded-3xl border border-black/[0.08] p-3 flex flex-col justify-between transition-all duration-300 ease-apple hover:shadow-[0_20px_48px_-12px_rgba(0,0,0,0.08)] hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0B0C0E]"
            >
              <div className="aspect-[16/10] w-full rounded-2xl overflow-hidden bg-[#F2F2F5]">
                <img
                  src={route.image}
                  alt={`${route.label} cab service`}
                  loading="lazy"
                  className="w-full h-full object-cover object-center transition-transform duration-[400ms] ease-apple group-hover:scale-[1.03]"
                />
              </div>

              <div className="p-3.5 pt-4 space-y-4 w-full">
                <div className="space-y-1">
                  <h3 className="font-display font-semibold text-base tracking-[-0.02em] text-[#0B0C0E]">
                    {route.label}
                  </h3>
                  <p className="text-xs text-[#6E6E73] tabular-nums">
                    {route.distanceKm} km &middot; {route.duration}
                  </p>
                </div>

                <div className="pt-3 border-t border-black/[0.08] flex items-center justify-between">
                  <div>
                    <span className="text-[11px] text-[#6E6E73] block">Starting at</span>
                    <span className="font-display font-semibold text-base text-[#0B0C0E] tabular-nums">
                      {formatINR(route.startingFare)}
                    </span>
                  </div>

                  <span className="w-8 h-8 rounded-full border border-black/[0.1] flex items-center justify-center text-[#0B0C0E] group-hover:bg-[#0B0C0E] group-hover:text-white group-hover:border-[#0B0C0E] transition-all duration-300 ease-apple">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
