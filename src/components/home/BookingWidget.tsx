import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { INDORE_LOCATIONS } from '../../data/locations';
import { useReservationDrawer } from '../../lib/reservationDrawer';
import { computeReturnSchedule } from '../../lib/utils';

interface BookingWidgetProps {
  initialRentalType?: 'Self-Drive' | 'Chauffeur';
  className?: string;
  onExploreClick?: () => void;
  navigateOnSubmit?: boolean;
}

export const BookingWidget: React.FC<BookingWidgetProps> = ({
  initialRentalType,
  className = '',
  onExploreClick,
  navigateOnSubmit = false,
}) => {
  const navigate = useNavigate();
  const { dockState, setDockState } = useReservationDrawer();

  useEffect(() => {
    if (initialRentalType) {
      setDockState((prev) => ({ ...prev, rentalType: initialRentalType }));
    }
  }, [initialRentalType, setDockState]);

  const updateDock = (patch: Partial<typeof dockState>) => {
    setDockState((prev) => {
      const next = { ...prev, ...patch };
      if (patch.packageDuration || patch.pickupDate || patch.pickupTime) {
        const ret = computeReturnSchedule(
          next.pickupDate,
          next.pickupTime,
          next.packageDuration
        );
        next.returnDate = ret.returnDate;
        next.returnTime = ret.returnTime;
      }
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onExploreClick) {
      onExploreClick();
      return;
    }

    const fleetEl = document.getElementById('curated-fleet');
    if (fleetEl && !navigateOnSubmit) {
      fleetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    navigate(
      `/fleet?type=${dockState.rentalType}&pkg=${dockState.packageDuration}`
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`glass-pill rounded-3xl p-4 sm:p-5 space-y-4 ${className}`}
    >
      {/* Top Bar: Dual iOS-style Sliding Segmented Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Control 1: Service Mode */}
          <div
            role="group"
            aria-label="Service Mode"
            className="relative grid grid-cols-2 w-full sm:w-[228px] p-1 rounded-full bg-black/[0.05]"
          >
            <span
              aria-hidden="true"
              className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-[#FFFFFF] shadow-sm transition-transform duration-300 ease-apple ${
                dockState.rentalType === 'Chauffeur' ? 'translate-x-full' : 'translate-x-0'
              }`}
            />
            <button
              type="button"
              onClick={() => updateDock({ rentalType: 'Self-Drive' })}
              className={`relative z-10 py-1.5 text-xs font-medium text-center transition-colors duration-200 ${
                dockState.rentalType === 'Self-Drive' ? 'text-[#0B0C0E]' : 'text-[#6E6E73]'
              }`}
            >
              Self-Drive
            </button>
            <button
              type="button"
              onClick={() => updateDock({ rentalType: 'Chauffeur' })}
              className={`relative z-10 py-1.5 text-xs font-medium text-center transition-colors duration-200 ${
                dockState.rentalType === 'Chauffeur' ? 'text-[#0B0C0E]' : 'text-[#6E6E73]'
              }`}
            >
              With Driver
            </button>
          </div>

          {/* Control 2: Package Duration */}
          <div
            role="group"
            aria-label="Package Duration"
            className="relative grid grid-cols-2 w-full sm:w-[148px] p-1 rounded-full bg-black/[0.05]"
          >
            <span
              aria-hidden="true"
              className={`absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full bg-[#FFFFFF] shadow-sm transition-transform duration-300 ease-apple ${
                dockState.packageDuration === '12h' ? 'translate-x-full' : 'translate-x-0'
              }`}
            />
            <button
              type="button"
              onClick={() => updateDock({ packageDuration: '24h' })}
              className={`relative z-10 py-1.5 text-xs font-medium tabular-nums text-center transition-colors duration-200 ${
                dockState.packageDuration === '24h' ? 'text-[#0B0C0E]' : 'text-[#6E6E73]'
              }`}
            >
              24H
            </button>
            <button
              type="button"
              onClick={() => updateDock({ packageDuration: '12h' })}
              className={`relative z-10 py-1.5 text-xs font-medium tabular-nums text-center transition-colors duration-200 ${
                dockState.packageDuration === '12h' ? 'text-[#0B0C0E]' : 'text-[#6E6E73]'
              }`}
            >
              12H
            </button>
          </div>
        </div>

        <span className="hidden md:inline-flex items-center gap-2 text-xs text-[#6E6E73] tabular-nums pr-1">
          <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
          {dockState.packageDuration === '12h' ? '150 KM Included' : '250 KM Included'}
        </span>
      </div>

      {/* Inline Hairline Fields Row */}
      <div className="bg-[#FFFFFF] rounded-2xl border border-black/[0.08] p-2 sm:p-2.5 flex flex-col lg:flex-row lg:items-center gap-2 lg:gap-0">
        <div className="flex-1 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-black/[0.08]">
          {/* Field 1: Pickup Hub */}
          <div className="px-3 py-1.5">
            <label
              htmlFor="dock-pickup"
              className="block text-[11px] font-medium text-[#6E6E73] mb-0.5"
            >
              Pickup Location
            </label>
            <select
              id="dock-pickup"
              value={dockState.pickupLoc}
              onChange={(e) => updateDock({ pickupLoc: e.target.value })}
              className="w-full bg-transparent text-sm font-medium text-[#0B0C0E] focus:outline-none truncate cursor-pointer"
            >
              {INDORE_LOCATIONS.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.id === 'airport-idr'
                    ? 'Indore Airport (IDR) · Terminal 1 Bay 4'
                    : loc.name}
                </option>
              ))}
            </select>
          </div>

          {/* Field 2: Pickup Date & Time */}
          <div className="px-3 py-1.5">
            <label
              htmlFor="dock-pdate"
              className="block text-[11px] font-medium text-[#6E6E73] mb-0.5"
            >
              Pickup Date &amp; Time
            </label>
            <div className="flex items-center gap-2">
              <input
                id="dock-pdate"
                type="date"
                aria-label="Pickup date"
                value={dockState.pickupDate}
                onChange={(e) => updateDock({ pickupDate: e.target.value })}
                className="bg-transparent text-xs sm:text-sm font-medium text-[#0B0C0E] tabular-nums focus:outline-none w-full min-w-0"
              />
              <input
                type="time"
                aria-label="Pickup time"
                value={dockState.pickupTime}
                onChange={(e) => updateDock({ pickupTime: e.target.value })}
                className="bg-transparent text-xs sm:text-sm font-medium text-[#0B0C0E] tabular-nums focus:outline-none shrink-0"
              />
            </div>
          </div>

          {/* Field 3: Drop / Return */}
          <div className="px-3 py-1.5">
            <label
              htmlFor="dock-rdate"
              className="block text-[11px] font-medium text-[#6E6E73] mb-0.5"
            >
              Return Schedule
            </label>
            <div className="flex items-center gap-2">
              <input
                id="dock-rdate"
                type="date"
                aria-label="Return date"
                value={dockState.returnDate}
                onChange={(e) => updateDock({ returnDate: e.target.value })}
                className="bg-transparent text-xs sm:text-sm font-medium text-[#0B0C0E] tabular-nums focus:outline-none w-full min-w-0"
              />
              <span className="text-xs text-[#6E6E73] tabular-nums shrink-0">
                {dockState.returnTime}
              </span>
            </div>
          </div>
        </div>

        {/* Primary Action: Explore Fleet */}
        <div className="lg:pl-2 shrink-0">
          <button
            type="submit"
            className="w-full lg:w-auto px-6 py-3.5 rounded-full bg-[#0B0C0E] hover:bg-[#1D1F24] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-all duration-300 ease-apple"
          >
            <span>Explore Fleet</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </form>
  );
};
