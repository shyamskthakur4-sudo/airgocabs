import { useEffect, useState } from 'react';
import { Booking, BusinessSettings, Vehicle, VehicleCategory, TransmissionType, FuelType } from '../types';
import { INITIAL_VEHICLES } from '../data/vehicles';
import { BUSINESS_SETTINGS } from '../data/settings';
import { getSupabaseClient, getActiveSupabaseCredentials } from './supabase';
import { getAdminPasshash } from './adminAuth';

const LIVE_API_BASE = 'https://api.airgocabs.com';

const VEHICLES_STORAGE_KEY = 'airgocabs_vehicles_v8';
const BOOKINGS_STORAGE_KEY = 'airgocabs_bookings_v4';
const SETTINGS_STORAGE_KEY = 'airgocabs_settings_v4';
const BROADCAST_CHANNEL_NAME = 'airgocabs_store_sync_v1';

export type SyncState = 'local-only' | 'syncing' | 'synced' | 'error';

export interface SyncStatus {
  state: SyncState;
  source: 'cloudflare-kv' | 'env' | 'runtime' | 'none';
  lastSyncedAt: string | null;
  errorMessage: string | null;
}

const DEMO_BOOKINGS: Booking[] = [
  {
    id: 'bkg-demo-1',
    bookingReference: 'AGC-26-8942A',
    rentalType: 'Self-Drive',
    packageDuration: '24h',
    vehicleId: 'veh-creta',
    vehicleName: 'Hyundai Creta',
    vehicleCategory: 'Compact SUV',
    pickupLocation: 'Devi Ahilya Bai Holkar Airport (IDR) — Terminal Pickup Hub',
    dropoffLocation: 'Vijay Nagar — Brilliant Convention Centre & C21 Zone',
    isAirportPickup: true,
    flightNumber: '6E-452',
    pickupDate: '2026-11-20',
    pickupTime: '11:30',
    returnDate: '2026-11-23',
    returnTime: '11:30',
    rentalDurationDays: 3,
    includedKm: 750,
    baseAmount: 10497,
    gstAmount: 0,
    securityDeposit: 10000,
    totalEstimatedAmount: 10497,
    customerName: 'Aarav Sharma',
    customerPhone: '+91 98260 55412',
    customerEmail: 'aarav.sharma@example.com',
    drivingLicenseNumber: 'MP09-2018-0044192',
    specialRequests: 'Child safety seat requested. Arriving on Indigo flight.',
    status: 'Confirmed',
    createdAt: '2026-11-16T10:15:00Z',
  },
  {
    id: 'bkg-demo-2',
    bookingReference: 'AGC-26-3199B',
    rentalType: 'Chauffeur',
    packageDuration: '12h',
    vehicleId: 'veh-innova',
    vehicleName: 'Toyota Innova',
    vehicleCategory: 'SUV',
    pickupLocation: 'Vijay Nagar — Brilliant Convention Centre & C21 Zone',
    dropoffLocation: 'Devi Ahilya Bai Holkar Airport (IDR) — Terminal Pickup Hub',
    isAirportPickup: false,
    pickupDate: '2026-11-22',
    pickupTime: '08:00',
    returnDate: '2026-11-22',
    returnTime: '20:00',
    rentalDurationDays: 1,
    includedKm: 150,
    driverFee: 899,
    baseAmount: 4398,
    gstAmount: 0,
    securityDeposit: 0,
    totalEstimatedAmount: 4398,
    customerName: 'Pooja Singhania',
    customerPhone: '+91 94250 88291',
    customerEmail: 'pooja.s@singhaniaholdings.in',
    specialRequests: 'Executive chauffeur required in uniform. Corporate billing invoice needed.',
    status: 'Confirmed',
    createdAt: '2026-11-17T09:00:00Z',
  },
  {
    id: 'bkg-demo-3',
    bookingReference: 'AGC-26-7420C',
    rentalType: 'Self-Drive',
    packageDuration: '24h',
    vehicleId: 'veh-swift',
    vehicleName: 'Maruti Suzuki Swift',
    vehicleCategory: 'Hatchback',
    pickupLocation: 'Indore Junction Railway Station (Main Exit Platform 1)',
    dropoffLocation: 'Super Corridor — TCS / Infosys Tech Hub Handover',
    isAirportPickup: false,
    pickupDate: '2026-11-25',
    pickupTime: '09:00',
    returnDate: '2026-11-27',
    returnTime: '09:00',
    rentalDurationDays: 2,
    includedKm: 500,
    baseAmount: 4398,
    gstAmount: 0,
    securityDeposit: 10000,
    totalEstimatedAmount: 4398,
    customerName: 'Vikram Joshi',
    customerPhone: '+91 97520 11983',
    customerEmail: 'vikram.j@outlook.com',
    drivingLicenseNumber: 'MP04-2019-0081290',
    specialRequests: 'Fastag pre-loaded with ₹500 balance requested.',
    status: 'Pending',
    createdAt: '2026-11-17T12:30:00Z',
  },
];

function mapVehicleToRow(v: Vehicle) {
  return {
    id: v.id,
    name: v.name,
    brand: v.brand,
    model: v.model,
    category: v.category,
    transmission: v.transmission,
    seats: v.seats,
    luggage: v.luggage,
    fuel_type: v.fuelType,
    mileage: v.mileage,
    image: v.image,
    features: v.features,
    self_drive_available: v.selfDriveAvailable,
    chauffeur_available: v.chauffeurAvailable,
    price_24h: v.price24h,
    price_12h: v.price12h,
    km_limit_24h: v.kmLimit24h,
    km_limit_12h: v.kmLimit12h,
    driver_fee_24h: v.driverFee24h,
    driver_fee_12h: v.driverFee12h,
    self_drive_price_per_day: v.selfDrivePricePerDay,
    chauffeur_price_per_day: v.chauffeurPricePerDay,
    security_deposit: v.securityDeposit,
    km_limit_per_day: v.kmLimitPerDay,
    extra_km_rate: v.extraKmRate,
    extra_km_rate_with_driver: v.extraKmRateWithDriver,
    is_available: v.isAvailable,
    rating: v.rating,
    trips_completed: v.tripsCompleted,
    is_popular: v.isPopular,
    is_airport_special: v.isAirportSpecial,
    tagline: v.tagline,
    updated_at: new Date().toISOString(),
  };
}

function mapRowToVehicle(row: Record<string, any>): Vehicle {
  const p24 = Number(row.price_24h ?? row.self_drive_price_per_day ?? 2999);
  const p12 = Number(row.price_12h ?? Math.round(p24 * 0.72));
  const dFee24 = Number(row.driver_fee_24h ?? 1499);
  const dFee12 = Number(row.driver_fee_12h ?? 899);
  const km24 = Number(row.km_limit_24h ?? row.km_limit_per_day ?? 250);
  const km12 = Number(row.km_limit_12h ?? 150);

  return {
    id: String(row.id),
    name: String(row.name),
    brand: String(row.brand),
    model: String(row.model || row.name),
    category: (row.category as VehicleCategory) || 'Sedan',
    transmission: (row.transmission as TransmissionType) || 'Manual',
    seats: Number(row.seats ?? 5),
    luggage: Number(row.luggage ?? 3),
    fuelType: (row.fuel_type as FuelType) || 'Petrol',
    mileage: String(row.mileage || '18.0 km/l'),
    image: String(row.image || '/images/cars/swift.jpg'),
    features: Array.isArray(row.features) ? row.features : ['AC', 'Sanitized Cabin', 'FASTag Active'],
    selfDriveAvailable: Boolean(row.self_drive_available ?? true),
    chauffeurAvailable: Boolean(row.chauffeur_available ?? true),
    price24h: p24,
    price12h: p12,
    kmLimit24h: km24,
    kmLimit12h: km12,
    driverFee24h: dFee24,
    driverFee12h: dFee12,
    selfDrivePricePerDay: Number(row.self_drive_price_per_day ?? p24),
    chauffeurPricePerDay: Number(row.chauffeur_price_per_day ?? p24 + dFee24),
    securityDeposit: Number(row.security_deposit ?? 10000),
    kmLimitPerDay: Number(row.km_limit_per_day ?? km24),
    extraKmRate: Number(row.extra_km_rate ?? 6),
    extraKmRateWithDriver: Number(row.extra_km_rate_with_driver ?? 8),
    isAvailable: Boolean(row.is_available ?? true),
    rating: Number(row.rating ?? 4.8),
    tripsCompleted: Number(row.trips_completed ?? 0),
    isPopular: Boolean(row.is_popular ?? false),
    isAirportSpecial: Boolean(row.is_airport_special ?? true),
    tagline: row.tagline ? String(row.tagline) : undefined,
  };
}

function mapBookingToRow(b: Booking) {
  return {
    id: b.id,
    booking_reference: b.bookingReference,
    rental_type: b.rentalType,
    package_duration: b.packageDuration,
    vehicle_id: b.vehicleId,
    vehicle_name: b.vehicleName,
    vehicle_category: b.vehicleCategory,
    pickup_location: b.pickupLocation,
    dropoff_location: b.dropoffLocation,
    is_airport_pickup: b.isAirportPickup,
    flight_number: b.flightNumber || null,
    pickup_date: b.pickupDate,
    pickup_time: b.pickupTime,
    return_date: b.returnDate,
    return_time: b.returnTime,
    rental_duration_days: b.rentalDurationDays,
    included_km: b.includedKm,
    driver_fee: b.driverFee || 0,
    base_amount: b.baseAmount,
    gst_amount: b.gstAmount,
    security_deposit: b.securityDeposit,
    total_estimated_amount: b.totalEstimatedAmount,
    customer_name: b.customerName,
    customer_phone: b.customerPhone,
    customer_email: b.customerEmail,
    driving_license_number: b.drivingLicenseNumber || null,
    special_requests: b.specialRequests || null,
    status: b.status,
    created_at: b.createdAt,
  };
}

function mapRowToBooking(row: Record<string, any>): Booking {
  return {
    id: String(row.id),
    bookingReference: String(row.booking_reference),
    rentalType: row.rental_type === 'Chauffeur' ? 'Chauffeur' : 'Self-Drive',
    packageDuration: row.package_duration === '12h' ? '12h' : '24h',
    vehicleId: String(row.vehicle_id || ''),
    vehicleName: String(row.vehicle_name),
    vehicleCategory: (row.vehicle_category as VehicleCategory) || 'Sedan',
    pickupLocation: String(row.pickup_location),
    dropoffLocation: String(row.dropoff_location),
    isAirportPickup: Boolean(row.is_airport_pickup),
    flightNumber: row.flight_number ? String(row.flight_number) : undefined,
    pickupDate: String(row.pickup_date),
    pickupTime: String(row.pickup_time),
    returnDate: String(row.return_date),
    returnTime: String(row.return_time),
    rentalDurationDays: Number(row.rental_duration_days ?? 1),
    includedKm: Number(row.included_km ?? 250),
    driverFee: row.driver_fee ? Number(row.driver_fee) : undefined,
    baseAmount: Number(row.base_amount ?? 0),
    gstAmount: Number(row.gst_amount ?? 0),
    securityDeposit: Number(row.security_deposit ?? 0),
    totalEstimatedAmount: Number(row.total_estimated_amount ?? 0),
    customerName: String(row.customer_name),
    customerPhone: String(row.customer_phone),
    customerEmail: String(row.customer_email),
    drivingLicenseNumber: row.driving_license_number ? String(row.driving_license_number) : undefined,
    specialRequests: row.special_requests ? String(row.special_requests) : undefined,
    status: (row.status as Booking['status']) || 'Pending',
    createdAt: String(row.created_at || new Date().toISOString()),
  };
}

class StoreService {
  private vehicles: Vehicle[] = [];
  private bookings: Booking[] = [];
  private settings: BusinessSettings = BUSINESS_SETTINGS;
  private listeners: (() => void)[] = [];
  private broadcastChannel: BroadcastChannel | null = null;
  private cloudHasVehicles = false;
  private syncStatus: SyncStatus = {
    state: 'syncing',
    source: 'cloudflare-kv',
    lastSyncedAt: null,
    errorMessage: null,
  };

  constructor() {
    this.initStore();
    this.setupCrossTabSync();
    void this.syncFromCloud();
  }

  private initStore() {
    try {
      const storedVehicles = localStorage.getItem(VEHICLES_STORAGE_KEY);
      if (storedVehicles) {
        this.vehicles = JSON.parse(storedVehicles);
      } else {
        this.vehicles = [...INITIAL_VEHICLES];
        localStorage.setItem(VEHICLES_STORAGE_KEY, JSON.stringify(this.vehicles));
      }

      const storedBookings = localStorage.getItem(BOOKINGS_STORAGE_KEY);
      if (storedBookings) {
        this.bookings = JSON.parse(storedBookings);
      } else {
        this.bookings = [...DEMO_BOOKINGS];
        localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(this.bookings));
      }

      const storedSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (storedSettings) {
        this.settings = { ...BUSINESS_SETTINGS, ...JSON.parse(storedSettings) };
      }
    } catch {
      this.vehicles = [...INITIAL_VEHICLES];
      this.bookings = [...DEMO_BOOKINGS];
      this.settings = BUSINESS_SETTINGS;
    }
  }

  private setupCrossTabSync() {
    if (typeof window === 'undefined') return;

    window.addEventListener('storage', (e) => {
      if (
        e.key === VEHICLES_STORAGE_KEY ||
        e.key === BOOKINGS_STORAGE_KEY ||
        e.key === SETTINGS_STORAGE_KEY
      ) {
        this.initStore();
        this.notify();
      }
    });

    if ('BroadcastChannel' in window) {
      try {
        this.broadcastChannel = new BroadcastChannel(BROADCAST_CHANNEL_NAME);
        this.broadcastChannel.onmessage = () => {
          this.initStore();
          this.notify();
        };
      } catch {
        this.broadcastChannel = null;
      }
    }
  }

  private notify(broadcast = false) {
    this.listeners.forEach((l) => l());
    if (broadcast && this.broadcastChannel) {
      try {
        this.broadcastChannel.postMessage({ updatedAt: Date.now() });
      } catch {
        // Ignore closed channel
      }
    }
  }

  public subscribe(listener: () => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  public getSyncStatus(): SyncStatus {
    return { ...this.syncStatus };
  }

  /**
   * Pulls live vehicles, settings, and (if authenticated) bookings from Cloudflare Edge KV
   * and optional Supabase.
   */
  public async syncFromCloud(): Promise<SyncStatus> {
    this.syncStatus = {
      ...this.syncStatus,
      state: 'syncing',
      errorMessage: null,
    };
    this.notify();

    // 1. Primary: Cloudflare Edge KV Live API (https://api.airgocabs.com)
    try {
      const res = await fetch(`${LIVE_API_BASE}/api/live-data`, {
        method: 'GET',
        cache: 'no-store',
      });
      if (!res.ok) {
        throw new Error(`Edge API returned HTTP ${res.status}`);
      }
      const data = await res.json();

      if (Array.isArray(data.vehicles) && data.vehicles.length > 0) {
        this.vehicles = data.vehicles;
        this.cloudHasVehicles = true;
        localStorage.setItem(VEHICLES_STORAGE_KEY, JSON.stringify(this.vehicles));
      } else {
        this.cloudHasVehicles = false;
      }

      if (data.settings && typeof data.settings === 'object') {
        this.settings = { ...BUSINESS_SETTINGS, ...data.settings };
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(this.settings));
      }

      // If admin session is active, also pull live bookings
      const passhash = getAdminPasshash();
      if (passhash) {
        try {
          const bRes = await fetch(`${LIVE_API_BASE}/api/admin/bookings`, {
            method: 'GET',
            headers: { 'X-Admin-Passhash': passhash },
            cache: 'no-store',
          });
          if (bRes.ok) {
            const bData = await bRes.json();
            if (Array.isArray(bData.bookings) && bData.bookings.length > 0) {
              this.bookings = bData.bookings;
              localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(this.bookings));
            }
          }
        } catch {
          // Non-fatal if bookings fetch fails
        }
      }

      this.syncStatus = {
        state: 'synced',
        source: 'cloudflare-kv',
        lastSyncedAt: data.updatedAt || new Date().toISOString(),
        errorMessage: null,
      };
      this.notify(true);
      return this.getSyncStatus();
    } catch (edgeErr: any) {
      // Fall back to optional Supabase if configured
      const client = getSupabaseClient();
      const creds = getActiveSupabaseCredentials();
      if (client) {
        try {
          const [vehiclesRes, settingsRes, bookingsRes] = await Promise.all([
            client.from('vehicles').select('*'),
            client.from('business_settings').select('data').eq('id', 'default').maybeSingle(),
            client.from('bookings').select('*').order('created_at', { ascending: false }),
          ]);
          if (vehiclesRes.error) throw new Error(vehiclesRes.error.message);
          if (settingsRes.error) throw new Error(settingsRes.error.message);
          if (bookingsRes.error) throw new Error(bookingsRes.error.message);

          if (Array.isArray(vehiclesRes.data) && vehiclesRes.data.length > 0) {
            this.vehicles = vehiclesRes.data.map(mapRowToVehicle);
            localStorage.setItem(VEHICLES_STORAGE_KEY, JSON.stringify(this.vehicles));
          }
          if (settingsRes.data?.data) {
            this.settings = { ...BUSINESS_SETTINGS, ...settingsRes.data.data };
            localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(this.settings));
          }
          if (Array.isArray(bookingsRes.data) && bookingsRes.data.length > 0) {
            this.bookings = bookingsRes.data.map(mapRowToBooking);
            localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(this.bookings));
          }

          this.syncStatus = {
            state: 'synced',
            source: creds.source,
            lastSyncedAt: new Date().toISOString(),
            errorMessage: null,
          };
          this.notify(true);
          return this.getSyncStatus();
        } catch (supaErr: any) {
          this.syncStatus = {
            state: 'error',
            source: creds.source,
            lastSyncedAt: this.syncStatus.lastSyncedAt,
            errorMessage: supaErr?.message || 'Cloud sync failed.',
          };
          this.notify();
          return this.getSyncStatus();
        }
      }

      this.syncStatus = {
        state: 'error',
        source: 'cloudflare-kv',
        lastSyncedAt: this.syncStatus.lastSyncedAt,
        errorMessage: edgeErr?.message || 'Unable to reach api.airgocabs.com',
      };
      this.notify();
      return this.getSyncStatus();
    }
  }

  /**
   * Pushes all local vehicles, settings, and bookings to Cloudflare Edge KV (and Supabase if configured).
   */
  public async pushAllToCloud(): Promise<{ ok: boolean; error?: string }> {
    const passhash = getAdminPasshash();
    if (!passhash) {
      return { ok: false, error: 'Admin session required to publish changes.' };
    }

    this.syncStatus = { ...this.syncStatus, state: 'syncing', errorMessage: null };
    this.notify();

    try {
      const res = await fetch(`${LIVE_API_BASE}/api/admin/sync-all`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Admin-Passhash': passhash,
        },
        body: JSON.stringify({
          vehicles: this.vehicles,
          settings: this.settings,
          bookings: this.bookings,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);

      this.cloudHasVehicles = true;
      this.syncStatus = {
        state: 'synced',
        source: 'cloudflare-kv',
        lastSyncedAt: data.updatedAt || new Date().toISOString(),
        errorMessage: null,
      };
      this.notify(true);

      // Optional Supabase mirror if configured
      const client = getSupabaseClient();
      if (client) {
        await client.from('vehicles').upsert(this.vehicles.map(mapVehicleToRow));
        await client.from('business_settings').upsert({
          id: 'default',
          data: this.settings,
          updated_at: new Date().toISOString(),
        });
      }

      return { ok: true };
    } catch (err: any) {
      const msg = err?.message || 'Failed to publish to Cloudflare Edge KV.';
      this.syncStatus = {
        state: 'error',
        source: 'cloudflare-kv',
        lastSyncedAt: this.syncStatus.lastSyncedAt,
        errorMessage: msg,
      };
      this.notify();
      return { ok: false, error: msg };
    }
  }

  // Vehicles
  public getVehicles(): Vehicle[] {
    return [...this.vehicles];
  }

  public getVehicleById(id: string): Vehicle | undefined {
    return this.vehicles.find((v) => v.id === id);
  }

  public async saveVehicle(vehicle: Vehicle): Promise<{ synced: boolean; error?: string }> {
    const idx = this.vehicles.findIndex((v) => v.id === vehicle.id);
    if (idx >= 0) {
      this.vehicles[idx] = vehicle;
    } else {
      this.vehicles.unshift(vehicle);
    }
    localStorage.setItem(VEHICLES_STORAGE_KEY, JSON.stringify(this.vehicles));

    let synced = false;
    let errorMsg: string | undefined;
    const passhash = getAdminPasshash();

    if (passhash) {
      try {
        if (!this.cloudHasVehicles) {
          const allRes = await this.pushAllToCloud();
          synced = allRes.ok;
          errorMsg = allRes.error;
        } else {
          const res = await fetch(`${LIVE_API_BASE}/api/admin/vehicles`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
              'X-Admin-Passhash': passhash,
            },
            body: JSON.stringify(vehicle),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
          synced = true;
          this.syncStatus = {
            state: 'synced',
            source: 'cloudflare-kv',
            lastSyncedAt: data.updatedAt || new Date().toISOString(),
            errorMessage: null,
          };
        }
      } catch (err: any) {
        errorMsg = err?.message || 'Edge KV save failed';
        this.syncStatus = {
          state: 'error',
          source: 'cloudflare-kv',
          lastSyncedAt: this.syncStatus.lastSyncedAt,
          errorMessage: errorMsg || null,
        };
      }
    }

    const client = getSupabaseClient();
    if (client) {
      const { error } = await client.from('vehicles').upsert(mapVehicleToRow(vehicle));
      if (error && !synced) errorMsg = error.message;
    }

    this.notify(true);
    return { synced, error: errorMsg };
  }

  public async deleteVehicle(id: string): Promise<{ synced: boolean; error?: string }> {
    this.vehicles = this.vehicles.filter((v) => v.id !== id);
    localStorage.setItem(VEHICLES_STORAGE_KEY, JSON.stringify(this.vehicles));

    let synced = false;
    let errorMsg: string | undefined;
    const passhash = getAdminPasshash();

    if (passhash) {
      try {
        if (!this.cloudHasVehicles) {
          const allRes = await this.pushAllToCloud();
          synced = allRes.ok;
          errorMsg = allRes.error;
        } else {
          const res = await fetch(`${LIVE_API_BASE}/api/admin/vehicles/${encodeURIComponent(id)}`, {
            method: 'DELETE',
            headers: { 'X-Admin-Passhash': passhash },
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
          synced = true;
          this.syncStatus = {
            state: 'synced',
            source: 'cloudflare-kv',
            lastSyncedAt: data.updatedAt || new Date().toISOString(),
            errorMessage: null,
          };
        }
      } catch (err: any) {
        errorMsg = err?.message || 'Edge KV delete failed';
        this.syncStatus = {
          state: 'error',
          source: 'cloudflare-kv',
          lastSyncedAt: this.syncStatus.lastSyncedAt,
          errorMessage: errorMsg || null,
        };
      }
    }

    const client = getSupabaseClient();
    if (client) {
      await client.from('vehicles').delete().eq('id', id);
    }

    this.notify(true);
    return { synced, error: errorMsg };
  }

  public async toggleVehicleAvailability(id: string): Promise<void> {
    const v = this.vehicles.find((item) => item.id === id);
    if (v) {
      await this.saveVehicle({ ...v, isAvailable: !v.isAvailable });
    }
  }

  // Bookings
  public getBookings(): Booking[] {
    return [...this.bookings];
  }

  public getBookingByReference(reference: string): Booking | undefined {
    return this.bookings.find(
      (b) => b.bookingReference.toLowerCase() === reference.trim().toLowerCase()
    );
  }

  public async createBooking(booking: Booking): Promise<Booking> {
    this.bookings.unshift(booking);
    localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(this.bookings));

    try {
      await fetch(`${LIVE_API_BASE}/api/bookings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(booking),
      });
    } catch {
      // Non-fatal: still persisted locally & WhatsApp flow continues
    }

    const client = getSupabaseClient();
    if (client) {
      await client.from('bookings').insert(mapBookingToRow(booking));
    }

    this.notify(true);
    return booking;
  }

  public async updateBookingStatus(id: string, status: Booking['status']): Promise<void> {
    const b = this.bookings.find((item) => item.id === id);
    if (!b) return;

    b.status = status;
    localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(this.bookings));

    const passhash = getAdminPasshash();
    if (passhash) {
      try {
        await fetch(`${LIVE_API_BASE}/api/admin/bookings/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'X-Admin-Passhash': passhash,
          },
          body: JSON.stringify({ status }),
        });
      } catch {
        // Non-fatal
      }
    }

    const client = getSupabaseClient();
    if (client) {
      await client.from('bookings').update({ status }).eq('id', id);
    }

    this.notify(true);
  }

  // Settings
  public getSettings(): BusinessSettings {
    return { ...this.settings };
  }

  public async updateSettings(
    newSettings: Partial<BusinessSettings>
  ): Promise<{ synced: boolean; error?: string }> {
    this.settings = { ...this.settings, ...newSettings };
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(this.settings));

    let synced = false;
    let errorMsg: string | undefined;
    const passhash = getAdminPasshash();

    if (passhash) {
      try {
        const res = await fetch(`${LIVE_API_BASE}/api/admin/settings`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'X-Admin-Passhash': passhash,
          },
          body: JSON.stringify(this.settings),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
        synced = true;
        this.syncStatus = {
          state: 'synced',
          source: 'cloudflare-kv',
          lastSyncedAt: data.updatedAt || new Date().toISOString(),
          errorMessage: null,
        };
      } catch (err: any) {
        errorMsg = err?.message || 'Edge KV settings update failed';
        this.syncStatus = {
          state: 'error',
          source: 'cloudflare-kv',
          lastSyncedAt: this.syncStatus.lastSyncedAt,
          errorMessage: errorMsg || null,
        };
      }
    }

    const client = getSupabaseClient();
    if (client) {
      const { error } = await client.from('business_settings').upsert({
        id: 'default',
        data: this.settings,
        updated_at: new Date().toISOString(),
      });
      if (error && !synced) errorMsg = error.message;
    }

    this.notify(true);
    return { synced, error: errorMsg };
  }

  public resetToDefaults() {
    this.vehicles = [...INITIAL_VEHICLES];
    this.bookings = [...DEMO_BOOKINGS];
    this.settings = BUSINESS_SETTINGS;
    localStorage.setItem(VEHICLES_STORAGE_KEY, JSON.stringify(this.vehicles));
    localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(this.bookings));
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(this.settings));
    this.notify(true);
    if (getAdminPasshash()) {
      void this.pushAllToCloud();
    }
  }

  public exportSnapshot(): string {
    return JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        vehicles: this.vehicles,
        settings: this.settings,
        bookings: this.bookings,
      },
      null,
      2
    );
  }

  public importSnapshot(jsonText: string): { ok: boolean; error?: string } {
    try {
      const parsed = JSON.parse(jsonText);
      if (Array.isArray(parsed.vehicles)) {
        this.vehicles = parsed.vehicles;
        localStorage.setItem(VEHICLES_STORAGE_KEY, JSON.stringify(this.vehicles));
      }
      if (parsed.settings && typeof parsed.settings === 'object') {
        this.settings = { ...BUSINESS_SETTINGS, ...parsed.settings };
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(this.settings));
      }
      if (Array.isArray(parsed.bookings)) {
        this.bookings = parsed.bookings;
        localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(this.bookings));
      }
      this.notify(true);
      if (getAdminPasshash()) {
        void this.pushAllToCloud();
      }
      return { ok: true };
    } catch (err: any) {
      return { ok: false, error: err?.message || 'Invalid JSON snapshot file.' };
    }
  }
}

export const store = new StoreService();

export function useStoreVehicles(): Vehicle[] {
  const [vehicles, setVehicles] = useState<Vehicle[]>(() => store.getVehicles());
  useEffect(() => {
    setVehicles(store.getVehicles());
    return store.subscribe(() => setVehicles(store.getVehicles()));
  }, []);
  return vehicles;
}

export function useStoreSettings(): BusinessSettings {
  const [settings, setSettings] = useState<BusinessSettings>(() => store.getSettings());
  useEffect(() => {
    setSettings(store.getSettings());
    return store.subscribe(() => setSettings(store.getSettings()));
  }, []);
  return settings;
}

export function useStoreBookings(): Booking[] {
  const [bookings, setBookings] = useState<Booking[]>(() => store.getBookings());
  useEffect(() => {
    setBookings(store.getBookings());
    return store.subscribe(() => setBookings(store.getBookings()));
  }, []);
  return bookings;
}

export function useStoreSyncStatus(): SyncStatus {
  const [status, setStatus] = useState<SyncStatus>(() => store.getSyncStatus());
  useEffect(() => {
    setStatus(store.getSyncStatus());
    return store.subscribe(() => setStatus(store.getSyncStatus()));
  }, []);
  return status;
}
