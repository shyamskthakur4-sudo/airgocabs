import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Check, MapPin, MessageSquare, Plane, X } from 'lucide-react';
import { Booking, PackageDuration, Vehicle } from '../../types';
import { INDORE_LOCATIONS } from '../../data/locations';
import { store, useStoreSettings, useStoreVehicles } from '../../lib/store';
import { useReservationDrawer } from '../../lib/reservationDrawer';
import {
  calculateDuration,
  computeReturnSchedule,
  formatINR,
  generateBookingId,
  getMinAdvanceHoursForCategory,
  validatePickupAdvanceTime,
} from '../../lib/utils';
import { buildBookingWhatsAppUrl } from '../../lib/whatsapp';

export const ReservationDrawer: React.FC = () => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  const { isOpen, launchOptions, closeDrawer } = useReservationDrawer();
  const vehicles = useStoreVehicles();
  const settings = useStoreSettings();

  const [rentalType, setRentalType] = useState<'Self-Drive' | 'Chauffeur'>('Self-Drive');
  const [packageDuration, setPackageDuration] = useState<PackageDuration>('24h');
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('');
  const [pickupLoc, setPickupLoc] = useState<string>('airport-idr');
  const [customPickupNote, setCustomPickupNote] = useState<string>('');
  const [pickupDate, setPickupDate] = useState<string>('');
  const [pickupTime, setPickupTime] = useState<string>('10:00');
  const [returnDate, setReturnDate] = useState<string>('');
  const [returnTime, setReturnTime] = useState<string>('10:00');

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [flightNumber, setFlightNumber] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);

  // Sync launch options whenever drawer opens
  useEffect(() => {
    if (!isOpen) return;

    setConfirmedBooking(null);
    setFormError(null);

    const nextMode = launchOptions.outstation
      ? 'Chauffeur'
      : launchOptions.rentalType || 'Self-Drive';
    const nextPkg = launchOptions.packageDuration || '24h';
    setRentalType(nextMode);
    setPackageDuration(nextPkg);
    setPickupLoc(launchOptions.pickupLoc || 'airport-idr');

    const defaultVehicle =
      launchOptions.vehicle ||
      vehicles.find((v) => v.id === 'veh-creta') ||
      vehicles[0];
    if (defaultVehicle) {
      setSelectedVehicleId(defaultVehicle.id);
      const reqHours = getMinAdvanceHoursForCategory(defaultVehicle.category);
      const pDate = launchOptions.pickupDate || '';
      const pTime = launchOptions.pickupTime || '10:00';
      const check = validatePickupAdvanceTime(pDate, pTime, reqHours, defaultVehicle.category);
      if (check.isValid) {
        setPickupDate(pDate);
        setPickupTime(pTime);
        const ret = computeReturnSchedule(pDate, pTime, nextPkg);
        setReturnDate(launchOptions.returnDate || ret.returnDate);
        setReturnTime(launchOptions.returnTime || ret.returnTime);
      } else {
        setPickupDate(check.earliest.minDate);
        setPickupTime(check.earliest.minTime);
        const ret = computeReturnSchedule(check.earliest.minDate, check.earliest.minTime, nextPkg);
        setReturnDate(ret.returnDate);
        setReturnTime(ret.returnTime);
      }
    }
  }, [isOpen, launchOptions, vehicles]);

  // Native <dialog> open/close control + Safari fallback light-dismiss
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const onClose = () => {
      dialog.returnValue = '';
      closeDrawer();
    };
    dialog.addEventListener('close', onClose);

    // Light-dismiss fallback for browsers lacking <dialog closedby="any">
    let pressedOutside = false;
    const isOutsideSheet = (e: PointerEvent) => {
      const sheet = sheetRef.current;
      if (!sheet) return false;
      const r = sheet.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (!('closedBy' in HTMLDialogElement.prototype)) {
        pressedOutside = isOutsideSheet(e);
      }
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!('closedBy' in HTMLDialogElement.prototype) && pressedOutside && isOutsideSheet(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);

    return () => {
      dialog.removeEventListener('close', onClose);
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, [closeDrawer]);

  const selectedVehicle: Vehicle | undefined =
    vehicles.find((v) => v.id === selectedVehicleId) || vehicles[0];

  const handlePackageSwitch = (pkg: PackageDuration) => {
    setPackageDuration(pkg);
    if (pickupDate && pickupTime) {
      const next = computeReturnSchedule(pickupDate, pickupTime, pkg);
      setReturnDate(next.returnDate);
      setReturnTime(next.returnTime);
    }
  };

  const handleVehicleChange = (newId: string) => {
    setSelectedVehicleId(newId);
    const nextVeh = vehicles.find((v) => v.id === newId);
    if (nextVeh && pickupDate && pickupTime) {
      const reqHours = getMinAdvanceHoursForCategory(nextVeh.category);
      const check = validatePickupAdvanceTime(pickupDate, pickupTime, reqHours, nextVeh.category);
      if (!check.isValid) {
        setPickupDate(check.earliest.minDate);
        setPickupTime(check.earliest.minTime);
        const ret = computeReturnSchedule(check.earliest.minDate, check.earliest.minTime, packageDuration);
        setReturnDate(ret.returnDate);
        setReturnTime(ret.returnTime);
      }
    }
  };

  // Price computation with tabular consistency
  const computeTotal = () => {
    if (!selectedVehicle) {
      return { total: launchOptions.outstation?.startingFare || 2199, deposit: 0, includedKm: 250, days: 1 };
    }
    const isChauffeur = rentalType === 'Chauffeur';
    if (launchOptions.outstation) {
      const driverAddon = selectedVehicle.driverFee24h || settings.driverFee24h || 1499;
      return {
        total: Math.max(launchOptions.outstation.startingFare, selectedVehicle.price24h + driverAddon),
        deposit: 0,
        includedKm: Math.max(250, launchOptions.outstation.distanceKm * 2),
        days: 1,
      };
    }

    const duration = calculateDuration(pickupDate, pickupTime, returnDate, returnTime);
    const days = packageDuration === '12h' ? 1 : Math.max(1, duration.days || 1);

    if (packageDuration === '12h') {
      const rent = isChauffeur
        ? selectedVehicle.price12h + (selectedVehicle.driverFee12h || 899)
        : selectedVehicle.price12h;
      return {
        total: rent,
        deposit: isChauffeur ? 0 : selectedVehicle.securityDeposit || 10000,
        includedKm: selectedVehicle.kmLimit12h || 150,
        days: 1,
      };
    }

    const perDay = isChauffeur
      ? selectedVehicle.price24h + (selectedVehicle.driverFee24h || 1499)
      : selectedVehicle.price24h;
    return {
      total: perDay * days,
      deposit: isChauffeur ? 0 : selectedVehicle.securityDeposit || 10000,
      includedKm: (selectedVehicle.kmLimit24h || 250) * days,
      days,
    };
  };

  const pricing = computeTotal();
  const pickupLocObj = INDORE_LOCATIONS.find((l) => l.id === pickupLoc);
  const isAirport = pickupLoc === 'airport-idr';

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVehicle) return;

    if (!customerName.trim() || customerName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    const cleanPhone = customerPhone.replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setFormError('Please enter a valid 10-digit WhatsApp / mobile number.');
      return;
    }

    const reqHours = getMinAdvanceHoursForCategory(selectedVehicle.category);
    const advCheck = validatePickupAdvanceTime(pickupDate, pickupTime, reqHours, selectedVehicle.name);
    if (!advCheck.isValid) {
      setFormError(advCheck.errorMessage || `Minimum ${reqHours}-hour advance pre-booking required.`);
      return;
    }

    setFormError(null);
    setIsSubmitting(true);

    try {
      const pickupName = customPickupNote.trim()
        ? `${pickupLocObj?.name || pickupLoc} (${customPickupNote.trim()})`
        : pickupLocObj?.name || pickupLoc;

      const dropoffName = launchOptions.outstation
        ? `${launchOptions.outstation.destination} (${launchOptions.outstation.distanceKm} km Outstation)`
        : pickupName;

      const newBooking: Booking = {
        id: 'bkg-' + Date.now(),
        bookingReference: generateBookingId(),
        rentalType,
        packageDuration,
        vehicleId: selectedVehicle.id,
        vehicleName: selectedVehicle.name,
        vehicleCategory: selectedVehicle.category,
        pickupLocation: pickupName,
        dropoffLocation: dropoffName,
        isAirportPickup: isAirport,
        flightNumber: flightNumber.trim() ? flightNumber.trim().toUpperCase() : undefined,
        pickupDate,
        pickupTime,
        returnDate,
        returnTime,
        rentalDurationDays: packageDuration === '12h' ? 0.5 : pricing.days,
        includedKm: pricing.includedKm,
        driverFee: rentalType === 'Chauffeur' ? selectedVehicle.driverFee24h || 1499 : 0,
        baseAmount: pricing.total,
        gstAmount: 0,
        securityDeposit: pricing.deposit,
        totalEstimatedAmount: pricing.total,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerEmail: customerEmail.trim() || 'concierge@airgocabs.com',
        specialRequests: launchOptions.outstation
          ? `Outstation Circuit: ${launchOptions.outstation.label}`
          : undefined,
        status: 'Pending',
        createdAt: new Date().toISOString(),
      };

      await store.createBooking(newBooking);
      setConfirmedBooking(newBooking);

      // Launch pre-formatted WhatsApp handoff in a new tab cleanly
      const waUrl = buildBookingWhatsAppUrl(newBooking);
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    } catch {
      setFormError('Unable to process reservation right now. Please try WhatsApp directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as any)}
      aria-labelledby="drawer-heading"
      className="fixed inset-0 w-screen h-dvh max-w-none max-h-none m-0 p-0 bg-transparent overflow-hidden"
    >
      <div className="w-full h-full flex items-end md:items-stretch justify-end">
        <div
          ref={sheetRef}
          className="w-full md:max-w-md bg-[#FFFFFF] text-[#0B0C0E] rounded-t-3xl md:rounded-t-none md:rounded-l-3xl shadow-[0_20px_48px_-12px_rgba(0,0,0,0.22)] border-t md:border-t-0 md:border-l border-black/[0.08] max-h-[92dvh] md:max-h-dvh h-auto md:h-full flex flex-col overflow-hidden transition-transform duration-300 ease-apple"
        >
          {/* Drawer Header */}
          <div className="px-6 py-5 border-b border-black/[0.08] flex items-center justify-between shrink-0">
            <div>
              <span className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#6E6E73] block">
                {launchOptions.outstation ? 'Malwa Outstation Route' : 'Instant Reservation'}
              </span>
              <h1
                id="drawer-heading"
                className="font-display text-lg font-semibold tracking-[-0.03em] text-[#0B0C0E]"
              >
                {confirmedBooking
                  ? 'Reservation Confirmed'
                  : launchOptions.outstation
                  ? launchOptions.outstation.label
                  : selectedVehicle?.name || 'Reserve Vehicle'}
              </h1>
            </div>

            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close reservation drawer"
              className="w-9 h-9 rounded-full bg-[#F5F5F7] hover:bg-[#E8E8ED] text-[#0B0C0E] flex items-center justify-center transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Drawer Body */}
          {confirmedBooking ? (
            <div className="p-6 sm:p-7 overflow-y-auto space-y-6 flex-1">
              <div className="p-5 rounded-2xl bg-[#F5F5F7] border border-black/[0.06] space-y-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 text-xs font-medium text-[#0B0C0E]">
                    <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                    Booking Logged
                  </span>
                  <span className="text-xs font-medium tabular-nums text-[#6E6E73]">
                    {confirmedBooking.bookingReference}
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="text-base font-display font-semibold text-[#0B0C0E]">
                    {confirmedBooking.vehicleName}
                  </div>
                  <div className="text-xs text-[#6E6E73] tabular-nums">
                    {confirmedBooking.rentalType === 'Chauffeur' ? 'With Driver' : 'Self-Drive'} &middot;{' '}
                    {confirmedBooking.packageDuration?.toUpperCase()} ({confirmedBooking.includedKm} KM)
                  </div>
                </div>

                <div className="pt-3 border-t border-black/[0.08] space-y-1.5 text-xs text-[#6E6E73]">
                  <div className="flex justify-between">
                    <span>Pickup</span>
                    <span className="text-[#0B0C0E] font-medium tabular-nums">
                      {confirmedBooking.pickupDate} &middot; {confirmedBooking.pickupTime}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Location</span>
                    <span className="text-[#0B0C0E] font-medium text-right max-w-[200px] truncate">
                      {confirmedBooking.pickupLocation}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-black/[0.06] text-sm">
                    <span className="font-medium text-[#0B0C0E]">Total Estimate</span>
                    <span className="font-semibold text-[#0B0C0E] tabular-nums">
                      {formatINR(confirmedBooking.totalEstimatedAmount)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <a
                  href={buildBookingWhatsAppUrl(confirmedBooking)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 px-5 rounded-full bg-[#0B0C0E] hover:bg-[#1D1F24] text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Open WhatsApp Concierge</span>
                  <ArrowRight className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={() => dialogRef.current?.close()}
                  className="w-full py-3 px-5 rounded-full bg-[#F5F5F7] hover:bg-[#ECECEF] text-[#0B0C0E] text-xs font-medium transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleConfirmBooking} className="p-6 overflow-y-auto space-y-5 flex-1">
              {/* Compact Vehicle Preview + Switcher */}
              {selectedVehicle && (
                <div className="flex items-center gap-3.5 p-3 rounded-2xl bg-[#F5F5F7] border border-black/[0.06]">
                  <img
                    src={selectedVehicle.image}
                    alt={selectedVehicle.name}
                    className="w-20 h-14 object-cover rounded-xl bg-[#F2F2F5] shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <select
                      aria-label="Select vehicle"
                      value={selectedVehicleId}
                      onChange={(e) => handleVehicleChange(e.target.value)}
                      className="w-full bg-transparent text-sm font-display font-semibold text-[#0B0C0E] focus:outline-none truncate cursor-pointer"
                    >
                      {vehicles.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name} ({v.category})
                        </option>
                      ))}
                    </select>
                    <div className="text-xs text-[#6E6E73] tabular-nums mt-0.5">
                      {selectedVehicle.transmission} &middot; {selectedVehicle.fuelType} &middot; {selectedVehicle.seats} Seats
                    </div>
                  </div>
                </div>
              )}

              {/* Segmented Controls Row */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-1 rounded-full bg-[#F5F5F7] grid grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setRentalType('Self-Drive')}
                    className={`py-2 rounded-full text-xs font-medium transition-all duration-200 ${
                      rentalType === 'Self-Drive'
                        ? 'bg-[#FFFFFF] text-[#0B0C0E] shadow-sm'
                        : 'text-[#6E6E73] hover:text-[#0B0C0E]'
                    }`}
                  >
                    Self-Drive
                  </button>
                  <button
                    type="button"
                    onClick={() => setRentalType('Chauffeur')}
                    className={`py-2 rounded-full text-xs font-medium transition-all duration-200 ${
                      rentalType === 'Chauffeur'
                        ? 'bg-[#FFFFFF] text-[#0B0C0E] shadow-sm'
                        : 'text-[#6E6E73] hover:text-[#0B0C0E]'
                    }`}
                  >
                    With Driver
                  </button>
                </div>

                <div className="p-1 rounded-full bg-[#F5F5F7] grid grid-cols-2">
                  <button
                    type="button"
                    onClick={() => handlePackageSwitch('24h')}
                    className={`py-2 rounded-full text-xs font-medium tabular-nums transition-all duration-200 ${
                      packageDuration === '24h'
                        ? 'bg-[#FFFFFF] text-[#0B0C0E] shadow-sm'
                        : 'text-[#6E6E73] hover:text-[#0B0C0E]'
                    }`}
                  >
                    24H
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePackageSwitch('12h')}
                    className={`py-2 rounded-full text-xs font-medium tabular-nums transition-all duration-200 ${
                      packageDuration === '12h'
                        ? 'bg-[#FFFFFF] text-[#0B0C0E] shadow-sm'
                        : 'text-[#6E6E73] hover:text-[#0B0C0E]'
                    }`}
                  >
                    12H
                  </button>
                </div>
              </div>

              {/* Clean Customer Inputs */}
              <div className="space-y-3.5 text-sm">
                <div className="space-y-1">
                  <label htmlFor="drawer-name" className="text-xs font-medium text-[#6E6E73]">
                    Full Name
                  </label>
                  <input
                    id="drawer-name"
                    type="text"
                    required
                    autoFocus
                    autoComplete="name"
                    placeholder="Aarav Sharma"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] border border-black/[0.08] focus:bg-[#FFFFFF] focus:border-[#0B0C0E] text-sm text-[#0B0C0E] focus:outline-none transition-colors"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="drawer-phone" className="text-xs font-medium text-[#6E6E73]">
                      Mobile / WhatsApp
                    </label>
                    <input
                      id="drawer-phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      placeholder="+91 98260 00000"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] border border-black/[0.08] focus:bg-[#FFFFFF] focus:border-[#0B0C0E] text-sm text-[#0B0C0E] tabular-nums focus:outline-none transition-colors"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="drawer-email" className="text-xs font-medium text-[#6E6E73]">
                      Email (For Voucher)
                    </label>
                    <input
                      id="drawer-email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] border border-black/[0.08] focus:bg-[#FFFFFF] focus:border-[#0B0C0E] text-sm text-[#0B0C0E] focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Pickup Location + Optional Flight */}
                <div className="space-y-1">
                  <label htmlFor="drawer-pickup" className="text-xs font-medium text-[#6E6E73] flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Pickup Hub in Indore</span>
                  </label>
                  <select
                    id="drawer-pickup"
                    value={pickupLoc}
                    onChange={(e) => setPickupLoc(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] border border-black/[0.08] focus:bg-[#FFFFFF] focus:border-[#0B0C0E] text-sm text-[#0B0C0E] focus:outline-none transition-colors"
                  >
                    {INDORE_LOCATIONS.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="drawer-pdate" className="text-xs font-medium text-[#6E6E73]">
                      Pickup Date
                    </label>
                    <input
                      id="drawer-pdate"
                      type="date"
                      value={pickupDate}
                      onChange={(e) => {
                        const d = e.target.value;
                        setPickupDate(d);
                        const ret = computeReturnSchedule(d, pickupTime, packageDuration);
                        setReturnDate(ret.returnDate);
                        setReturnTime(ret.returnTime);
                      }}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#F5F5F7] border border-black/[0.08] text-xs text-[#0B0C0E] tabular-nums focus:bg-[#FFFFFF] focus:border-[#0B0C0E] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="drawer-ptime" className="text-xs font-medium text-[#6E6E73]">
                      Pickup Time
                    </label>
                    <input
                      id="drawer-ptime"
                      type="time"
                      value={pickupTime}
                      onChange={(e) => {
                        const t = e.target.value;
                        setPickupTime(t);
                        const ret = computeReturnSchedule(pickupDate, t, packageDuration);
                        setReturnDate(ret.returnDate);
                        setReturnTime(ret.returnTime);
                      }}
                      className="w-full px-3 py-2.5 rounded-xl bg-[#F5F5F7] border border-black/[0.08] text-xs text-[#0B0C0E] tabular-nums focus:bg-[#FFFFFF] focus:border-[#0B0C0E] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label htmlFor="drawer-flight" className="text-xs font-medium text-[#6E6E73] flex items-center gap-1">
                      <Plane className="w-3 h-3" />
                      <span>Flight Number (Optional)</span>
                    </label>
                    <input
                      id="drawer-flight"
                      type="text"
                      placeholder="e.g. 6E-452"
                      value={flightNumber}
                      onChange={(e) => setFlightNumber(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] border border-black/[0.08] focus:bg-[#FFFFFF] focus:border-[#0B0C0E] text-xs text-[#0B0C0E] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="drawer-address" className="text-xs font-medium text-[#6E6E73]">
                      Exact Spot / Hotel (Optional)
                    </label>
                    <input
                      id="drawer-address"
                      type="text"
                      placeholder="Terminal Bay 4 / Hotel name"
                      value={customPickupNote}
                      onChange={(e) => setCustomPickupNote(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F5F7] border border-black/[0.08] focus:bg-[#FFFFFF] focus:border-[#0B0C0E] text-xs text-[#0B0C0E] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {formError && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                  {formError}
                </div>
              )}

              {/* Bottom Summary + Primary Obsidian CTA */}
              <div className="pt-4 border-t border-black/[0.08] space-y-4">
                <div className="flex items-baseline justify-between">
                  <div>
                    <span className="text-xs text-[#6E6E73] block">
                      {packageDuration === '12h' ? '12H Package' : '24H Package'} &middot;{' '}
                      <span className="tabular-nums">{pricing.includedKm} KM</span>
                    </span>
                    <span className="text-[11px] text-[#6E6E73] tabular-nums">
                      {rentalType === 'Self-Drive'
                        ? `Refundable deposit ${formatINR(pricing.deposit)} at handover`
                        : 'Zero security deposit'}
                    </span>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-display font-semibold text-[#0B0C0E] tabular-nums">
                      {formatINR(pricing.total)}
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3.5 px-6 rounded-full bg-[#0B0C0E] hover:bg-[#1D1F24] disabled:opacity-60 text-white text-sm font-medium flex items-center justify-center gap-2 transition-all duration-300 ease-apple"
                >
                  <Check className="w-4 h-4" />
                  <span>
                    {isSubmitting ? 'Confirming Reservation...' : 'Confirm via WhatsApp Concierge'}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </dialog>
  );
};
