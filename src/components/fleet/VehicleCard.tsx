import React from 'react';
import { Vehicle, PackageDuration } from '../../types';
import { formatINR } from '../../lib/utils';

interface VehicleCardProps {
  vehicle: Vehicle;
  onReserve?: (vehicle: Vehicle) => void;
  onOpenDetails?: (vehicle: Vehicle) => void;
  selectedRentalType?: 'Self-Drive' | 'Chauffeur';
  selectedPackage?: PackageDuration;
}

export const VehicleCard: React.FC<VehicleCardProps> = ({
  vehicle,
  onReserve,
  onOpenDetails,
  selectedRentalType = 'Self-Drive',
  selectedPackage = '24h',
}) => {
  const isChauffeur = selectedRentalType === 'Chauffeur';
  const price24h = isChauffeur
    ? vehicle.price24h + (vehicle.driverFee24h || 1499)
    : vehicle.price24h;
  const price12h = isChauffeur
    ? vehicle.price12h + (vehicle.driverFee12h || 899)
    : vehicle.price12h;

  const activePrice = selectedPackage === '12h' ? price12h : price24h;

  return (
    <article className="group bg-[#FFFFFF] rounded-3xl border border-black/[0.08] overflow-hidden flex flex-col justify-between transition-all duration-300 ease-apple hover:shadow-[0_20px_48px_-12px_rgba(0,0,0,0.08)]">
      {/* 1. Clean 16:10 Image Stage */}
      <button
        type="button"
        onClick={() => (onOpenDetails ? onOpenDetails(vehicle) : onReserve?.(vehicle))}
        aria-label={`Inspect ${vehicle.name}`}
        className="block m-3 mb-0 aspect-[16/10] rounded-2xl overflow-hidden bg-[#F2F2F5] focus:outline-none"
      >
        <img
          src={vehicle.image}
          alt={`${vehicle.name} rental in Indore`}
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-[400ms] ease-apple group-hover:scale-[1.03]"
        />
      </button>

      {/* 2. Title + Single Subtle Dot-Separated Spec Line */}
      <div className="p-6 pt-5 flex-1 flex flex-col justify-between space-y-5">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-[18px] font-semibold tracking-[-0.02em] text-[#0B0C0E] leading-snug">
              {vehicle.name}
            </h3>
            {vehicle.isAvailable && (
              <span
                title="Available"
                className="w-2 h-2 rounded-full bg-[#10B981] shrink-0"
              />
            )}
          </div>
          <p className="text-[13px] text-[#6E6E73] font-normal tabular-nums">
            {vehicle.transmission} &middot; {vehicle.fuelType} &middot; {vehicle.seats} Seats
          </p>
        </div>

        {/* 3. Hairline Footer Row: Tabular INR Price & Reserve Pill */}
        <div className="pt-4 border-t border-black/[0.08] flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-1">
            <span className="font-display text-[18px] font-semibold text-[#0B0C0E] tabular-nums">
              {formatINR(activePrice)}
            </span>
            <span className="text-xs text-[#6E6E73] tabular-nums">
              / {selectedPackage === '12h' ? '12H' : '24H'}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onReserve?.(vehicle)}
            className="px-5 py-2 rounded-full border border-black/[0.12] bg-transparent text-[#0B0C0E] text-xs font-medium hover:bg-[#0B0C0E] hover:text-white hover:border-[#0B0C0E] transition-all duration-300 ease-apple"
          >
            Reserve
          </button>
        </div>
      </div>
    </article>
  );
};
