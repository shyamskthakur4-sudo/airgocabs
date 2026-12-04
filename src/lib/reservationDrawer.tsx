import React, { createContext, useContext, useState } from 'react';
import { PackageDuration, Vehicle } from '../types';

export interface OutstationPreset {
  slug: string;
  label: string;
  destination: string;
  distanceKm: number;
  duration: string;
  startingFare: number;
}

export interface BookingDockState {
  rentalType: 'Self-Drive' | 'Chauffeur';
  packageDuration: PackageDuration;
  pickupLoc: string;
  pickupDate: string;
  pickupTime: string;
  returnDate: string;
  returnTime: string;
}

export interface DrawerLaunchOptions {
  vehicle?: Vehicle;
  rentalType?: 'Self-Drive' | 'Chauffeur';
  packageDuration?: PackageDuration;
  pickupLoc?: string;
  pickupDate?: string;
  pickupTime?: string;
  returnDate?: string;
  returnTime?: string;
  outstation?: OutstationPreset;
}

interface ReservationDrawerContextType {
  isOpen: boolean;
  launchOptions: DrawerLaunchOptions;
  dockState: BookingDockState;
  setDockState: React.Dispatch<React.SetStateAction<BookingDockState>>;
  openDrawer: (options?: DrawerLaunchOptions) => void;
  closeDrawer: () => void;
}

function getDefaultDates() {
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const dayAfter = new Date(tomorrow.getTime() + 24 * 60 * 60 * 1000);
  const fmt = (d: Date) => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };
  return {
    pickupDate: fmt(tomorrow),
    pickupTime: '10:00',
    returnDate: fmt(dayAfter),
    returnTime: '10:00',
  };
}

const ReservationDrawerContext = createContext<ReservationDrawerContextType | undefined>(undefined);

export const ReservationDrawerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const defaults = getDefaultDates();
  const [isOpen, setIsOpen] = useState(false);
  const [launchOptions, setLaunchOptions] = useState<DrawerLaunchOptions>({});
  const [dockState, setDockState] = useState<BookingDockState>({
    rentalType: 'Self-Drive',
    packageDuration: '24h',
    pickupLoc: 'airport-idr',
    pickupDate: defaults.pickupDate,
    pickupTime: defaults.pickupTime,
    returnDate: defaults.returnDate,
    returnTime: defaults.returnTime,
  });

  const openDrawer = (options: DrawerLaunchOptions = {}) => {
    setLaunchOptions({
      rentalType: options.rentalType ?? dockState.rentalType,
      packageDuration: options.packageDuration ?? dockState.packageDuration,
      pickupLoc: options.pickupLoc ?? dockState.pickupLoc,
      pickupDate: options.pickupDate ?? dockState.pickupDate,
      pickupTime: options.pickupTime ?? dockState.pickupTime,
      returnDate: options.returnDate ?? dockState.returnDate,
      returnTime: options.returnTime ?? dockState.returnTime,
      vehicle: options.vehicle,
      outstation: options.outstation,
    });
    setIsOpen(true);
  };

  const closeDrawer = () => {
    setIsOpen(false);
  };

  return (
    <ReservationDrawerContext.Provider
      value={{
        isOpen,
        launchOptions,
        dockState,
        setDockState,
        openDrawer,
        closeDrawer,
      }}
    >
      {children}
    </ReservationDrawerContext.Provider>
  );
};

export function useReservationDrawer() {
  const ctx = useContext(ReservationDrawerContext);
  if (!ctx) {
    throw new Error('useReservationDrawer must be used inside ReservationDrawerProvider');
  }
  return ctx;
}
