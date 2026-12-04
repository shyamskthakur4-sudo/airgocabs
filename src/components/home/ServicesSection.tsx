import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { useReservationDrawer } from '../../lib/reservationDrawer';

export const ServicesSection: React.FC = () => {
  const { openDrawer } = useReservationDrawer();

  return (
    <section className="py-16 sm:py-24 lg:py-28 bg-[#F5F5F7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-2.5 max-w-xl">
          <h2 className="font-display font-semibold text-3xl sm:text-4xl tracking-[-0.03em] text-[#0B0C0E]">
            Crafted for Effortless Arrivals
          </h2>
          <p className="text-sm sm:text-base text-[#6E6E73]">
            Two signature experiences designed around Indore Airport and executive road mobility.
          </p>
        </div>

        {/* Clean 2-Column Architectural Bento Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Card 1: Terminal 1 Bay 4 Express Handover */}
          <div className="group bg-[#FFFFFF] rounded-3xl border border-black/[0.08] p-8 sm:p-10 flex flex-col justify-between space-y-8 transition-all duration-300 ease-apple hover:shadow-[0_20px_48px_-12px_rgba(0,0,0,0.08)]">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-2 text-xs font-medium text-[#6E6E73]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                Indore Airport (IDR)
              </span>

              <h3 className="font-display font-semibold text-2xl sm:text-[28px] tracking-[-0.03em] text-[#0B0C0E] leading-tight">
                Terminal 1 &middot; Bay 4 Express Handover
              </h3>

              <p className="text-sm sm:text-[15px] text-[#6E6E73] leading-relaxed max-w-md">
                Zero-wait Indore Airport curbside delivery synced with incoming flight arrival times. Complete a 3-minute digital verification and drive away immediately.
              </p>
            </div>

            <div className="space-y-6">
              <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-[#F2F2F5]">
                <img
                  src="https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=80"
                  alt="Terminal 1 Bay 4 Express Handover at Devi Ahilya Bai Holkar Airport Indore"
                  loading="lazy"
                  className="w-full h-full object-cover object-center transition-transform duration-[400ms] ease-apple group-hover:scale-[1.03]"
                />
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-black/[0.08]">
                <span className="text-xs text-[#6E6E73] tabular-nums">
                  Flight-synced 24/7 dispatch
                </span>
                <button
                  type="button"
                  onClick={() => openDrawer({ pickupLoc: 'airport-idr', rentalType: 'Self-Drive' })}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0B0C0E] hover:opacity-75 transition-opacity"
                >
                  <span>Reserve Airport Pickup</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Card 2: Executive Chauffeur Service */}
          <div className="group bg-[#FFFFFF] rounded-3xl border border-black/[0.08] p-8 sm:p-10 flex flex-col justify-between space-y-8 transition-all duration-300 ease-apple hover:shadow-[0_20px_48px_-12px_rgba(0,0,0,0.08)]">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-2 text-xs font-medium text-[#6E6E73]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0B0C0E]" />
                With Driver &middot; Zero Deposit
              </span>

              <h3 className="font-display font-semibold text-2xl sm:text-[28px] tracking-[-0.03em] text-[#0B0C0E] leading-tight">
                Executive Chauffeur Service
              </h3>

              <p className="text-sm sm:text-[15px] text-[#6E6E73] leading-relaxed max-w-md">
                Background-verified uniformed drivers, sanitized cabins, and transparent corporate billing for airport arrivals, city meetings, and Malwa circuits.
              </p>
            </div>

            <div className="space-y-6">
              <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-[#F2F2F5]">
                <img
                  src="/images/chauffeur-service.jpg"
                  alt="AirGo Cabs Executive Chauffeur Driven SUV in Indore"
                  loading="lazy"
                  className="w-full h-full object-cover object-[center_65%] transition-transform duration-[400ms] ease-apple group-hover:scale-[1.03]"
                />
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-black/[0.08]">
                <span className="text-xs text-[#6E6E73] tabular-nums">
                  From +₹899 (12H) / +₹1,499 (24H)
                </span>
                <button
                  type="button"
                  onClick={() => openDrawer({ rentalType: 'Chauffeur', packageDuration: '24h' })}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0B0C0E] hover:opacity-75 transition-opacity"
                >
                  <span>Book Chauffeur</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
