import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Vehicle } from '../../types';
import { VehicleCard } from '../fleet/VehicleCard';
import { VehicleDetailModal } from '../fleet/VehicleDetailModal';
import { useStoreVehicles } from '../../lib/store';
import { useReservationDrawer } from '../../lib/reservationDrawer';

type FleetFilterTab = 'All' | 'SUV' | 'Sedan' | 'Hatchback';

const CURATED_ALL_IDS = [
  'veh-xuv-700',
  'veh-creta',
  'veh-verna',
  'veh-slavia',
  'veh-swift',
  'veh-baleno',
];

export const FleetSection: React.FC = () => {
  const [selectedTab, setSelectedTab] = useState<FleetFilterTab>('All');
  const [modalVehicle, setModalVehicle] = useState<Vehicle | null>(null);

  const vehicles = useStoreVehicles();
  const { dockState, openDrawer } = useReservationDrawer();

  const tabs: FleetFilterTab[] = ['All', 'SUV', 'Sedan', 'Hatchback'];

  const curatedVehicles = (() => {
    if (selectedTab === 'All') {
      const picked = CURATED_ALL_IDS.map((id) => vehicles.find((v) => v.id === id)).filter(
        Boolean
      ) as Vehicle[];
      if (picked.length >= 6) return picked.slice(0, 6);
      return vehicles.slice(0, 6);
    }

    if (selectedTab === 'SUV') {
      return vehicles
        .filter((v) => v.category === 'SUV' || v.category === 'Compact SUV')
        .slice(0, 6);
    }

    return vehicles.filter((v) => v.category === selectedTab).slice(0, 6);
  })();

  const modeLabel = dockState.rentalType === 'Chauffeur' ? 'With Driver' : 'Self-Drive';
  const pkgLabel = dockState.packageDuration === '12h' ? '12H' : '24H';

  return (
    <section id="curated-fleet" className="py-16 sm:py-24 lg:py-28 bg-[#F5F5F7]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2.5">
            <h2 className="font-display font-semibold text-3xl sm:text-4xl tracking-[-0.03em] text-[#0B0C0E]">
              Curated Indore Fleet
            </h2>
            <p className="text-sm sm:text-base text-[#6E6E73] max-w-lg">
              Inspected cabins, transparent packages, and instant Airport or citywide handover.
            </p>
          </div>

          {/* Live Dynamic Package Status Pill */}
          <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-[#FFFFFF] border border-black/[0.08] text-xs font-medium text-[#0B0C0E] tabular-nums self-start lg:self-auto shadow-subtle">
            <span className="w-2 h-2 rounded-full bg-[#10B981]" />
            <span>
              Live Rates: {modeLabel} &middot; {pkgLabel}
            </span>
          </div>
        </div>

        {/* Category Filter Pills + Secondary Catalog Link */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {tabs.map((tab) => {
              const active = selectedTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setSelectedTab(tab)}
                  className={`px-5 py-2 rounded-full text-xs font-medium transition-all duration-300 ease-apple ${
                    active
                      ? 'bg-[#0B0C0E] text-white'
                      : 'bg-[#FFFFFF] text-[#6E6E73] hover:text-[#0B0C0E] border border-black/[0.08]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          <Link
            to="/fleet"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6E6E73] hover:text-[#0B0C0E] transition-colors tabular-nums"
          >
            <span>Explore all {vehicles.length} models</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* 3-Column Curated Fleet Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {curatedVehicles.map((vehicle) => (
            <VehicleCard
              key={vehicle.id}
              vehicle={vehicle}
              selectedRentalType={dockState.rentalType}
              selectedPackage={dockState.packageDuration}
              onOpenDetails={(v) => setModalVehicle(v)}
              onReserve={(v) =>
                openDrawer({
                  vehicle: v,
                  rentalType: dockState.rentalType,
                  packageDuration: dockState.packageDuration,
                })
              }
            />
          ))}
        </div>
      </div>

      {/* Specs Inspection Modal */}
      <VehicleDetailModal
        vehicle={modalVehicle}
        onClose={() => setModalVehicle(null)}
        selectedRentalType={dockState.rentalType}
        selectedPackage={dockState.packageDuration}
      />
    </section>
  );
};
