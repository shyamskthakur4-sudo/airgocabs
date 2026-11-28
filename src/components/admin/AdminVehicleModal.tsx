import React, { useState } from 'react';
import { X, Save, Car } from 'lucide-react';
import {
  Vehicle,
  VehicleCategory,
  TransmissionType,
  FuelType,
} from '../../types';

interface AdminVehicleModalProps {
  initialVehicle: Partial<Vehicle>;
  onClose: () => void;
  onSave: (vehicle: Vehicle) => Promise<void>;
}

export const AdminVehicleModal: React.FC<AdminVehicleModalProps> = ({
  initialVehicle,
  onClose,
  onSave,
}) => {
  const [formData, setFormData] = useState<Partial<Vehicle>>(initialVehicle);
  const [featuresText, setFeaturesText] = useState<string>(
    (initialVehicle.features || [
      'AC & Climate Control',
      'FASTag Active',
      'Sanitized Cabin',
      '24/7 Roadside Support',
    ]).join(', ')
  );
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim() || !formData.brand?.trim()) return;

    setIsSaving(true);
    try {
      const p24 = Number(formData.price24h || formData.selfDrivePricePerDay) || 2999;
      const p12 = Number(formData.price12h) || 1999;
      const dFee24 = Number(formData.driverFee24h ?? 1499);
      const dFee12 = Number(formData.driverFee12h ?? 899);
      const km24 = Number(formData.kmLimit24h) || 250;
      const km12 = Number(formData.kmLimit12h) || 150;

      const parsedFeatures = featuresText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const vehicleToSave: Vehicle = {
        id: formData.id || `veh-${Date.now()}`,
        name: formData.name.trim(),
        brand: formData.brand.trim(),
        model: formData.model?.trim() || formData.name.trim(),
        category: (formData.category as VehicleCategory) || 'Sedan',
        transmission: (formData.transmission as TransmissionType) || 'Manual',
        seats: Number(formData.seats) || 5,
        luggage: Number(formData.luggage) || 3,
        fuelType: (formData.fuelType as FuelType) || 'Petrol',
        mileage: formData.mileage || '18.0 km/l',
        image: formData.image?.trim() || '/images/cars/swift.jpg',
        features: parsedFeatures.length > 0 ? parsedFeatures : ['AC', 'FASTag Active', 'Sanitized Cabin'],
        selfDriveAvailable: formData.selfDriveAvailable ?? true,
        chauffeurAvailable: formData.chauffeurAvailable ?? true,
        price24h: p24,
        price12h: p12,
        kmLimit24h: km24,
        kmLimit12h: km12,
        driverFee24h: dFee24,
        driverFee12h: dFee12,
        selfDrivePricePerDay: p24,
        chauffeurPricePerDay: p24 + dFee24,
        securityDeposit: Number(formData.securityDeposit ?? 10000),
        kmLimitPerDay: km24,
        extraKmRate: Number(formData.extraKmRate ?? 6),
        extraKmRateWithDriver: Number(formData.extraKmRateWithDriver ?? 8),
        isAvailable: formData.isAvailable ?? true,
        rating: Number(formData.rating ?? 4.9),
        tripsCompleted: Number(formData.tripsCompleted ?? 10),
        isPopular: formData.isPopular ?? false,
        isAirportSpecial: formData.isAirportSpecial ?? true,
        tagline: formData.tagline || 'Indore verified fleet',
      };

      await onSave(vehicleToSave);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="relative w-full max-w-3xl rounded-[8px] bg-white border border-[#E7E7E5] shadow-2xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#111318] text-white shrink-0">
          <div className="flex items-center gap-2.5">
            <Car className="w-4 h-4 text-[#286BFF]" />
            <h3 className="font-display text-base font-bold tracking-tight">
              {formData.id ? `Edit Vehicle — ${formData.name}` : 'Add New Vehicle to Fleet'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-[4px] text-[#9CA3AF] hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5 text-xs">
          {/* Identity Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-1 sm:col-span-2">
              <label className="font-mono text-[#666666] uppercase text-[10px] font-semibold">
                Vehicle Display Name *
              </label>
              <input
                type="text"
                required
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Maruti Suzuki Swift"
                className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2.5 text-[#111318] focus:border-[#286BFF] focus:outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="font-mono text-[#666666] uppercase text-[10px] font-semibold">
                Brand *
              </label>
              <input
                type="text"
                required
                value={formData.brand || ''}
                onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                placeholder="e.g. Maruti Suzuki"
                className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2.5 text-[#111318] focus:border-[#286BFF] focus:outline-none"
              />
            </div>
          </div>

          {/* Specs Row */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="space-y-1">
              <label className="font-mono text-[#666666] uppercase text-[10px] font-semibold">Category</label>
              <select
                value={formData.category || 'Sedan'}
                onChange={(e) => setFormData({ ...formData, category: e.target.value as VehicleCategory })}
                className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2.5 text-[#111318]"
              >
                <option value="Hatchback">Hatchback</option>
                <option value="Compact SUV">Compact SUV</option>
                <option value="Sedan">Sedan</option>
                <option value="SUV">SUV</option>
                <option value="Premium">Premium</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-mono text-[#666666] uppercase text-[10px] font-semibold">Gearbox</label>
              <select
                value={formData.transmission || 'Manual'}
                onChange={(e) => setFormData({ ...formData, transmission: e.target.value as TransmissionType })}
                className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2.5 text-[#111318]"
              >
                <option value="Manual">Manual</option>
                <option value="Automatic">Automatic</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-mono text-[#666666] uppercase text-[10px] font-semibold">Fuel Type</label>
              <select
                value={formData.fuelType || 'Petrol'}
                onChange={(e) => setFormData({ ...formData, fuelType: e.target.value as FuelType })}
                className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2.5 text-[#111318]"
              >
                <option value="Petrol">Petrol</option>
                <option value="Diesel">Diesel</option>
                <option value="CNG + Petrol">CNG + Petrol</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Electric">Electric</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-mono text-[#666666] uppercase text-[10px] font-semibold">Seats</label>
              <input
                type="number"
                min={2}
                max={16}
                value={formData.seats ?? 5}
                onChange={(e) => setFormData({ ...formData, seats: Number(e.target.value) })}
                className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2.5 text-[#111318] font-mono"
              />
            </div>

            <div className="space-y-1">
              <label className="font-mono text-[#666666] uppercase text-[10px] font-semibold">Bags</label>
              <input
                type="number"
                min={1}
                max={10}
                value={formData.luggage ?? 3}
                onChange={(e) => setFormData({ ...formData, luggage: Number(e.target.value) })}
                className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2.5 text-[#111318] font-mono"
              />
            </div>
          </div>

          {/* Pricing Section */}
          <div className="p-4 rounded-[6px] bg-[#F7F7F5] border border-[#E7E7E5] space-y-3">
            <div className="text-[10px] font-mono uppercase tracking-wider text-[#286BFF] font-bold">
              Package Pricing & Limits (INR)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="space-y-1">
                <label className="font-mono text-[#666666] uppercase text-[10px]">24H Rate (₹) *</label>
                <input
                  type="number"
                  required
                  value={formData.price24h ?? ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      price24h: Number(e.target.value),
                      selfDrivePricePerDay: Number(e.target.value),
                    })
                  }
                  className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2 text-[#111318] font-mono font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-mono text-[#666666] uppercase text-[10px]">12H Rate (₹) *</label>
                <input
                  type="number"
                  required
                  value={formData.price12h ?? ''}
                  onChange={(e) => setFormData({ ...formData, price12h: Number(e.target.value) })}
                  className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2 text-[#111318] font-mono font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="font-mono text-[#666666] uppercase text-[10px]">Driver Fee 24H (₹)</label>
                <input
                  type="number"
                  value={formData.driverFee24h ?? 1499}
                  onChange={(e) => setFormData({ ...formData, driverFee24h: Number(e.target.value) })}
                  className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2 text-[#111318] font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="font-mono text-[#666666] uppercase text-[10px]">Driver Fee 12H (₹)</label>
                <input
                  type="number"
                  value={formData.driverFee12h ?? 899}
                  onChange={(e) => setFormData({ ...formData, driverFee12h: Number(e.target.value) })}
                  className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2 text-[#111318] font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="font-mono text-[#666666] uppercase text-[10px]">24H KM Limit</label>
                <input
                  type="number"
                  value={formData.kmLimit24h ?? 250}
                  onChange={(e) => setFormData({ ...formData, kmLimit24h: Number(e.target.value) })}
                  className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2 text-[#111318] font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="font-mono text-[#666666] uppercase text-[10px]">12H KM Limit</label>
                <input
                  type="number"
                  value={formData.kmLimit12h ?? 150}
                  onChange={(e) => setFormData({ ...formData, kmLimit12h: Number(e.target.value) })}
                  className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2 text-[#111318] font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="font-mono text-[#666666] uppercase text-[10px]">Extra KM (SD/Drv)</label>
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="number"
                    value={formData.extraKmRate ?? 6}
                    onChange={(e) => setFormData({ ...formData, extraKmRate: Number(e.target.value) })}
                    title="Self-Drive Extra KM Rate"
                    className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2 text-[#111318] font-mono"
                  />
                  <input
                    type="number"
                    value={formData.extraKmRateWithDriver ?? 8}
                    onChange={(e) =>
                      setFormData({ ...formData, extraKmRateWithDriver: Number(e.target.value) })
                    }
                    title="With-Driver Extra KM Rate"
                    className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2 text-[#111318] font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-mono text-[#666666] uppercase text-[10px]">Deposit (₹)</label>
                <input
                  type="number"
                  value={formData.securityDeposit ?? 10000}
                  onChange={(e) => setFormData({ ...formData, securityDeposit: Number(e.target.value) })}
                  className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2 text-[#111318] font-mono"
                />
              </div>
            </div>
          </div>

          {/* Image & Availability Flags */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
            <div className="sm:col-span-8 space-y-1">
              <label className="font-mono text-[#666666] uppercase text-[10px] font-semibold">
                Vehicle Image Path / URL
              </label>
              <input
                type="text"
                value={formData.image || ''}
                onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                placeholder="/images/cars/swift.jpg or https://..."
                className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2.5 text-[#111318] font-mono"
              />
            </div>
            <div className="sm:col-span-4 h-20 rounded-[4px] bg-[#F7F7F5] border border-[#E7E7E5] overflow-hidden flex items-center justify-center">
              {formData.image ? (
                <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <span className="text-[10px] font-mono text-[#999999]">NO PREVIEW</span>
              )}
            </div>
          </div>

          <div className="space-y-1">
            <label className="font-mono text-[#666666] uppercase text-[10px] font-semibold">
              Features (Comma-separated)
            </label>
            <input
              type="text"
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2.5 text-[#111318]"
            />
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap items-center gap-5 pt-1">
            {[
              { key: 'isAvailable', label: 'Available for Booking' },
              { key: 'selfDriveAvailable', label: 'Self-Drive Enabled' },
              { key: 'chauffeurAvailable', label: 'With-Driver Enabled' },
              { key: 'isPopular', label: 'Featured / Popular' },
            ].map((flag) => (
              <label key={flag.key} className="inline-flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={Boolean((formData as any)[flag.key] ?? true)}
                  onChange={(e) => setFormData({ ...formData, [flag.key]: e.target.checked })}
                  className="w-4 h-4 accent-[#286BFF] rounded"
                />
                <span className="text-xs text-[#333333] font-medium">{flag.label}</span>
              </label>
            ))}
          </div>

          {/* Footer Buttons */}
          <div className="pt-4 flex justify-end gap-3 border-t border-[#E7E7E5]">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-[4px] bg-[#F7F7F5] text-[#111318] hover:bg-[#EAEAEA] text-xs font-medium uppercase tracking-wider"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 rounded-[4px] bg-[#111318] hover:bg-[#286BFF] text-white font-semibold text-xs uppercase tracking-wider flex items-center gap-2 transition-colors disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? 'Saving...' : 'Save & Sync Vehicle'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
