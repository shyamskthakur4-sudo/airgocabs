import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Car,
  Calendar,
  Plus,
  Edit3,
  Trash2,
  Power,
  RefreshCw,
  Save,
  Search,
  MessageSquare,
  DollarSign,
  Check,
  X,
  Image as ImageIcon,
  Cloud,
  ExternalLink,
  AlertTriangle,
  CheckCircle2,
  Sliders,
  LayoutDashboard,
} from 'lucide-react';
import {
  store,
  useStoreBookings,
  useStoreSettings,
  useStoreSyncStatus,
  useStoreVehicles,
} from '../lib/store';
import { Booking, Vehicle, BusinessSettings, VehicleCategory } from '../types';
import { formatINR } from '../lib/utils';
import { SeoHead } from '../components/common/SeoHead';
import { buildBookingWhatsAppUrl } from '../lib/whatsapp';
import {
  clearAdminSession,
  getActiveAdminSession,
  refreshAdminSession,
} from '../lib/adminAuth';
import { AdminLoginGate } from '../components/admin/AdminLoginGate';
import { AdminVehicleModal } from '../components/admin/AdminVehicleModal';
import { AdminCloudSyncTab } from '../components/admin/AdminCloudSyncTab';

type AdminTab = 'overview' | 'bookings' | 'fleet' | 'settings' | 'sync';

export const AdminPage: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    Boolean(getActiveAdminSession())
  );

  // Active Tab
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');

  // Reactive Store Subscriptions
  const bookings = useStoreBookings();
  const vehicles = useStoreVehicles();
  const liveSettings = useStoreSettings();
  const syncStatus = useStoreSyncStatus();

  // Editable settings form state synced from store
  const [settingsForm, setSettingsForm] = useState<BusinessSettings>(liveSettings);
  useEffect(() => {
    setSettingsForm(liveSettings);
  }, [liveSettings]);

  // Keep session alive on active tab switches and verify expiry
  useEffect(() => {
    if (!isAuthenticated) return;
    if (!getActiveAdminSession()) {
      setIsAuthenticated(false);
      return;
    }
    refreshAdminSession();
  }, [activeTab, isAuthenticated]);

  // Bookings filter state
  const [bookingSearch, setBookingSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [selectedBookingDetails, setSelectedBookingDetails] = useState<Booking | null>(null);

  // Fleet search & category filter
  const [fleetSearch, setFleetSearch] = useState('');
  const [fleetCategory, setFleetCategory] = useState<VehicleCategory | 'All'>('All');
  const [editingVehicleData, setEditingVehicleData] = useState<Partial<Vehicle> | null>(null);

  // Toast feedback
  const [toast, setToast] = useState<{ type: 'ok' | 'warn'; message: string } | null>(null);

  const showToast = (type: 'ok' | 'warn', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const handleLogout = () => {
    clearAdminSession();
    setIsAuthenticated(false);
  };

  const handleStatusChange = async (bookingId: string, newStatus: Booking['status']) => {
    await store.updateBookingStatus(bookingId, newStatus);
    if (selectedBookingDetails && selectedBookingDetails.id === bookingId) {
      setSelectedBookingDetails({ ...selectedBookingDetails, status: newStatus });
    }
    showToast('ok', `Reservation marked as ${newStatus}.`);
  };

  const handleSaveVehicle = async (vehicleToSave: Vehicle) => {
    const res = await store.saveVehicle(vehicleToSave);
    setEditingVehicleData(null);
    if (res.error) {
      showToast('warn', `Saved locally, but cloud sync failed: ${res.error}`);
    } else if (res.synced) {
      showToast('ok', `${vehicleToSave.name} saved & synced to live cloud database!`);
    } else {
      showToast(
        'ok',
        `${vehicleToSave.name} updated across your browser. Connect Supabase in Cloud Sync for multi-device publishing.`
      );
    }
  };

  const handleDeleteVehicle = async (id: string, name: string) => {
    if (!confirm(`Remove "${name}" from the active fleet?`)) return;
    const res = await store.deleteVehicle(id);
    if (res.error) {
      showToast('warn', `Removed locally, cloud sync error: ${res.error}`);
    } else {
      showToast('ok', `${name} removed from fleet.`);
    }
  };

  const handleToggleAvailability = async (id: string) => {
    await store.toggleVehicleAvailability(id);
    showToast('ok', 'Vehicle availability status updated.');
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await store.updateSettings(settingsForm);
    if (res.error) {
      showToast('warn', `Settings saved locally, cloud sync error: ${res.error}`);
    } else if (res.synced) {
      showToast('ok', 'Business settings updated & synced to live website!');
    } else {
      showToast('ok', 'Business settings updated live across your browser!');
    }
  };

  // Overview KPI calculations
  const totalBookingsCount = bookings.length;
  const pendingCount = bookings.filter((b) => b.status === 'Pending').length;
  const confirmedCount = bookings.filter((b) => b.status === 'Confirmed').length;
  const activeCount = bookings.filter((b) => b.status === 'Active').length;
  const availableVehiclesCount = vehicles.filter((v) => v.isAvailable).length;
  const totalRevenue = bookings
    .filter((b) => b.status !== 'Cancelled')
    .reduce((sum, b) => sum + (b.baseAmount || 0), 0);

  // Filtered bookings
  const filteredBookings = bookings.filter((b) => {
    if (statusFilter !== 'All' && b.status !== statusFilter) return false;
    if (bookingSearch.trim()) {
      const q = bookingSearch.toLowerCase();
      return (
        b.bookingReference.toLowerCase().includes(q) ||
        b.customerName.toLowerCase().includes(q) ||
        b.customerPhone.includes(q) ||
        b.vehicleName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Filtered fleet
  const filteredVehicles = vehicles.filter((v) => {
    if (fleetCategory !== 'All' && v.category !== fleetCategory) return false;
    if (fleetSearch.trim()) {
      const q = fleetSearch.toLowerCase();
      return (
        v.name.toLowerCase().includes(q) ||
        v.brand.toLowerCase().includes(q) ||
        v.fuelType.toLowerCase().includes(q)
      );
    }
    return true;
  });

  if (!isAuthenticated) {
    return (
      <>
        <SeoHead
          title="Restricted Console | AIRGOCABS"
          description="Restricted administrative operations portal."
          canonicalPath="/admin"
          noindex={true}
        />
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <AdminLoginGate
            onAuthenticated={() => {
              setIsAuthenticated(true);
              void store.syncFromCloud();
            }}
          />
        </div>
      </>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: React.FC<{ className?: string }>; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'bookings', label: 'Reservations', icon: Calendar, badge: pendingCount || undefined },
    { id: 'fleet', label: `Fleet (${vehicles.length})`, icon: Car },
    { id: 'settings', label: 'Settings', icon: Sliders },
    { id: 'sync', label: 'Cloud Sync', icon: Cloud },
  ];

  return (
    <div className="pt-24 sm:pt-28 pb-20 bg-[#F4F5F7] min-h-screen text-[#111318]">
      <SeoHead
        title="Operations Console | AIRGOCABS"
        description="AIRGOCABS administrative fleet and reservation console."
        canonicalPath="/admin"
        noindex={true}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Top Executive Bar */}
        <div className="bg-[#111318] text-white rounded-[8px] p-5 sm:p-6 shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[3px] bg-[#286BFF]/20 border border-[#286BFF]/40 text-[10px] font-mono uppercase tracking-widest text-[#60A5FA] font-semibold">
                <ShieldCheck className="w-3 h-3" />
                Secured Session
              </span>

              {syncStatus.state === 'synced' ? (
                <button
                  type="button"
                  onClick={() => setActiveTab('sync')}
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[3px] bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-mono text-emerald-300 hover:bg-emerald-500/25 transition-colors"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Live Edge Sync Active
                </button>
              ) : syncStatus.state === 'syncing' ? (
                <button
                  type="button"
                  onClick={() => setActiveTab('sync')}
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[3px] bg-blue-500/15 border border-blue-500/30 text-[10px] font-mono text-blue-300"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                  Syncing Live Data...
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setActiveTab('sync')}
                  className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[3px] bg-amber-500/15 border border-amber-500/30 text-[10px] font-mono text-amber-300 hover:bg-amber-500/25 transition-colors"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                  Check Cloud Sync &rarr;
                </button>
              )}
            </div>

            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white">
              AIRGOCABS Operations Control
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3.5 py-2 rounded-[5px] bg-white/10 hover:bg-white/15 border border-white/10 text-xs font-medium text-white flex items-center gap-1.5 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#60A5FA]" />
              <span>Preview Live Site</span>
            </a>

            <button
              type="button"
              onClick={() => {
                if (confirm('Reset fleet, bookings, and settings back to factory defaults?')) {
                  store.resetToDefaults();
                  showToast('ok', 'Data reset to default catalog.');
                }
              }}
              className="px-3.5 py-2 rounded-[5px] bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-[#D1D5DB] flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset Defaults</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="px-3.5 py-2 rounded-[5px] bg-red-600 hover:bg-red-700 text-white text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5 transition-colors"
            >
              <Power className="w-3.5 h-3.5" />
              <span>Lock Console</span>
            </button>
          </div>
        </div>

        {/* Toast Notification */}
        {toast && (
          <div
            className={`p-3.5 rounded-[6px] border text-xs flex items-center justify-between gap-3 shadow-sm ${
              toast.type === 'ok'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-amber-50 border-amber-200 text-amber-800'
            }`}
          >
            <div className="flex items-center gap-2">
              {toast.type === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              )}
              <span className="font-medium">{toast.message}</span>
            </div>
            <button onClick={() => setToast(null)} className="p-1 opacity-70 hover:opacity-100">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Executive Workspace Grid: Sidebar + Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Navigation Sidebar */}
          <aside className="lg:col-span-3 bg-white border border-[#E7E7E5] rounded-[8px] p-2.5 shadow-subtle lg:sticky lg:top-24">
            <nav className="flex lg:flex-col gap-1 overflow-x-auto scrollbar-none">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-[6px] text-xs font-medium whitespace-nowrap transition-all ${
                      active
                        ? 'bg-[#111318] text-white shadow-sm'
                        : 'text-[#555555] hover:bg-[#F7F7F5] hover:text-[#111318]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${active ? 'text-[#286BFF]' : 'text-[#777777]'}`} />
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                          active ? 'bg-[#286BFF] text-white' : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Quick Telemetry Box on Desktop */}
            <div className="hidden lg:block mt-4 pt-4 border-t border-[#E7E7E5] px-2 space-y-2 text-[11px] font-mono text-[#666666]">
              <div className="flex justify-between">
                <span>Active Hotline</span>
                <span className="text-[#111318] font-semibold">{liveSettings.primaryPhone}</span>
              </div>
              <div className="flex justify-between">
                <span>Available Fleet</span>
                <span className="text-emerald-600 font-semibold">
                  {availableVehiclesCount} / {vehicles.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Airport Hub</span>
                <span className="text-[#111318] font-semibold">{liveSettings.airportCode} T1 Bay 4</span>
              </div>
            </div>
          </aside>

          {/* Main Workspace Area */}
          <div className="lg:col-span-9 space-y-6 min-w-0">
            {/* TAB 1: OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* 4 KPI Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  <div className="p-5 bg-white border border-[#E7E7E5] rounded-[8px] shadow-subtle space-y-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#777777] block">
                      Total Reservations
                    </span>
                    <div className="font-display text-3xl font-extrabold text-[#111318]">
                      {totalBookingsCount}
                    </div>
                    <p className="text-[11px] text-[#666666]">Self-Drive & Chauffeur</p>
                  </div>

                  <div className="p-5 bg-white border border-[#E7E7E5] rounded-[8px] shadow-subtle space-y-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-amber-600 font-semibold block">
                      Pending Dispatch
                    </span>
                    <div className="font-display text-3xl font-extrabold text-amber-600">
                      {pendingCount}
                    </div>
                    <p className="text-[11px] text-[#666666]">Awaiting confirmation</p>
                  </div>

                  <div className="p-5 bg-white border border-[#E7E7E5] rounded-[8px] shadow-subtle space-y-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-600 font-semibold block">
                      Confirmed & Active
                    </span>
                    <div className="font-display text-3xl font-extrabold text-emerald-600">
                      {confirmedCount + activeCount}
                    </div>
                    <p className="text-[11px] text-[#666666]">
                      {availableVehiclesCount}/{vehicles.length} vehicles ready
                    </p>
                  </div>

                  <div className="p-5 bg-white border border-[#E7E7E5] rounded-[8px] shadow-subtle space-y-1.5">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#286BFF] font-semibold block">
                      Estimated Revenue
                    </span>
                    <div className="font-display text-3xl font-extrabold text-[#111318]">
                      {formatINR(totalRevenue)}
                    </div>
                    <p className="text-[11px] text-[#666666]">Net fare (excl. deposits)</p>
                  </div>
                </div>

                {/* Recent Bookings Snapshot */}
                <div className="bg-white border border-[#E7E7E5] rounded-[8px] p-6 shadow-subtle space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="font-display text-base font-bold text-[#111318]">
                        Live Dispatch Queue
                      </h2>
                      <p className="text-xs text-[#666666]">Latest client reservations across Indore</p>
                    </div>
                    <button
                      onClick={() => setActiveTab('bookings')}
                      className="text-xs font-mono uppercase tracking-wider text-[#286BFF] hover:underline font-semibold"
                    >
                      Manage All &rarr;
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#F7F7F5] border-b border-[#E7E7E5] text-[#666666] uppercase text-[10px] font-mono tracking-wider">
                        <tr>
                          <th className="p-3">Ref ID</th>
                          <th className="p-3">Customer</th>
                          <th className="p-3">Vehicle</th>
                          <th className="p-3">Pickup</th>
                          <th className="p-3">Amount</th>
                          <th className="p-3">Status</th>
                          <th className="p-3 text-right">Inspect</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F0F0ED]">
                        {bookings.slice(0, 6).map((b) => (
                          <tr key={b.id} className="hover:bg-[#FAFAF9] transition-colors">
                            <td className="p-3 font-mono font-semibold text-[#286BFF]">
                              {b.bookingReference}
                            </td>
                            <td className="p-3">
                              <span className="font-semibold text-[#111318] block">{b.customerName}</span>
                              <span className="text-[10px] text-[#777777] font-mono">{b.customerPhone}</span>
                            </td>
                            <td className="p-3">
                              <span className="font-medium text-[#111318] block">{b.vehicleName}</span>
                              <span className="text-[10px] text-[#777777]">{b.rentalType}</span>
                            </td>
                            <td className="p-3 font-mono text-[#555555]">
                              {b.pickupDate} ({b.rentalDurationDays}d)
                            </td>
                            <td className="p-3 font-mono font-bold text-[#111318]">
                              {formatINR(b.totalEstimatedAmount)}
                            </td>
                            <td className="p-3">
                              <span
                                className={`px-2 py-0.5 rounded-[3px] text-[10px] font-mono uppercase tracking-wider font-semibold ${
                                  b.status === 'Confirmed'
                                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                    : b.status === 'Pending'
                                    ? 'bg-amber-50 text-amber-700 border border-amber-200'
                                    : b.status === 'Cancelled'
                                    ? 'bg-red-50 text-red-700 border border-red-200'
                                    : 'bg-blue-50 text-blue-700 border border-blue-200'
                                }`}
                              >
                                {b.status}
                              </span>
                            </td>
                            <td className="p-3 text-right">
                              <button
                                onClick={() => {
                                  setSelectedBookingDetails(b);
                                  setActiveTab('bookings');
                                }}
                                className="px-2.5 py-1 rounded-[4px] bg-[#F7F7F5] hover:bg-[#111318] hover:text-white text-[#111318] border border-[#E7E7E5] text-[11px] font-medium transition-colors"
                              >
                                Details
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: RESERVATIONS */}
            {activeTab === 'bookings' && (
              <div className="space-y-5">
                <div className="bg-white rounded-[8px] p-4 sm:p-5 border border-[#E7E7E5] shadow-subtle flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="relative w-full sm:w-72">
                    <Search className="w-4 h-4 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Search ref, name, phone, car..."
                      value={bookingSearch}
                      onChange={(e) => setBookingSearch(e.target.value)}
                      className="w-full bg-white border border-[#E7E7E5] rounded-[4px] pl-9 pr-3 py-2 text-xs text-[#111318] focus:outline-none focus:border-[#286BFF]"
                    />
                  </div>

                  <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto scrollbar-none">
                    {['All', 'Pending', 'Confirmed', 'Active', 'Completed', 'Cancelled'].map((st) => (
                      <button
                        key={st}
                        onClick={() => setStatusFilter(st)}
                        className={`px-3 py-1.5 rounded-[4px] text-[11px] font-mono uppercase tracking-wider transition-colors whitespace-nowrap ${
                          statusFilter === st
                            ? 'bg-[#111318] text-white font-semibold'
                            : 'bg-[#F7F7F5] text-[#666666] hover:text-[#111318] border border-[#E7E7E5]'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-[8px] p-5 border border-[#E7E7E5] shadow-subtle overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-[#F7F7F5] border-b border-[#E7E7E5] text-[#666666] uppercase text-[10px] font-mono tracking-wider">
                        <tr>
                          <th className="p-3">Ref ID</th>
                          <th className="p-3">Customer</th>
                          <th className="p-3">Vehicle</th>
                          <th className="p-3">Itinerary</th>
                          <th className="p-3">Amount</th>
                          <th className="p-3">Status</th>
                          <th className="p-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F0F0ED]">
                        {filteredBookings.map((b) => (
                          <tr key={b.id} className="hover:bg-[#FAFAF9] transition-colors">
                            <td className="p-3 font-mono font-semibold text-[#286BFF]">
                              {b.bookingReference}
                            </td>
                            <td className="p-3">
                              <span className="font-semibold text-[#111318] block">{b.customerName}</span>
                              <span className="text-[10px] text-[#777777] font-mono">{b.customerPhone}</span>
                            </td>
                            <td className="p-3">
                              <span className="font-medium text-[#111318] block">{b.vehicleName}</span>
                              <span className="text-[10px] text-[#777777]">{b.rentalType}</span>
                            </td>
                            <td className="p-3 text-[11px] text-[#555555]">
                              <div>
                                {b.pickupDate} ({b.pickupTime})
                              </div>
                              <div className="text-[#777777]">
                                &rarr; {b.returnDate} ({b.returnTime})
                              </div>
                            </td>
                            <td className="p-3 font-mono font-bold text-[#111318]">
                              {formatINR(b.totalEstimatedAmount)}
                            </td>
                            <td className="p-3">
                              <select
                                value={b.status}
                                onChange={(e) => handleStatusChange(b.id, e.target.value as Booking['status'])}
                                className="bg-white border border-[#E7E7E5] rounded-[4px] px-2 py-1 text-xs text-[#111318] font-medium focus:outline-none focus:border-[#286BFF]"
                              >
                                <option value="Pending">Pending</option>
                                <option value="Confirmed">Confirmed</option>
                                <option value="Active">Active</option>
                                <option value="Completed">Completed</option>
                                <option value="Cancelled">Cancelled</option>
                              </select>
                            </td>
                            <td className="p-3 text-right space-x-1.5 whitespace-nowrap">
                              <button
                                onClick={() => setSelectedBookingDetails(b)}
                                className="px-2.5 py-1 rounded-[4px] bg-[#F7F7F5] hover:bg-[#111318] hover:text-white text-[#111318] border border-[#E7E7E5] text-[11px] font-medium transition-colors"
                              >
                                Inspect
                              </button>
                              <a
                                href={buildBookingWhatsAppUrl(b)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center p-1.5 rounded-[4px] bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200"
                                title="Chat on WhatsApp"
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                              </a>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: FLEET & PRICING */}
            {activeTab === 'fleet' && (
              <div className="space-y-5">
                <div className="bg-white rounded-[8px] p-5 border border-[#E7E7E5] shadow-subtle space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="font-display text-lg font-bold text-[#111318]">
                        Fleet Inventory & Rate Control
                      </h2>
                      <p className="text-xs text-[#666666]">
                        All price & availability updates reflect immediately across your live storefront.
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        setEditingVehicleData({
                          category: 'Sedan',
                          transmission: 'Manual',
                          fuelType: 'Petrol',
                          seats: 5,
                          luggage: 3,
                          price24h: 2999,
                          price12h: 1999,
                          kmLimit24h: 250,
                          kmLimit12h: 150,
                          driverFee24h: 1499,
                          driverFee12h: 899,
                          selfDrivePricePerDay: 2999,
                          chauffeurPricePerDay: 4498,
                          securityDeposit: 10000,
                          kmLimitPerDay: 250,
                          extraKmRate: 6,
                          extraKmRateWithDriver: 8,
                          isAvailable: true,
                          selfDriveAvailable: true,
                          chauffeurAvailable: true,
                        })
                      }
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[5px] bg-[#111318] hover:bg-[#286BFF] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Vehicle</span>
                    </button>
                  </div>

                  {/* Filter Bar */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-[#E7E7E5]">
                    <div className="relative w-full sm:w-64">
                      <Search className="w-3.5 h-3.5 text-[#777777] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="text"
                        placeholder="Search vehicle, brand, fuel..."
                        value={fleetSearch}
                        onChange={(e) => setFleetSearch(e.target.value)}
                        className="w-full bg-[#F7F7F5] border border-[#E7E7E5] rounded-[4px] pl-9 pr-3 py-2 text-xs text-[#111318] focus:bg-white focus:border-[#286BFF] focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto scrollbar-none">
                      {(['All', 'Hatchback', 'Compact SUV', 'SUV', 'Sedan'] as const).map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setFleetCategory(cat)}
                          className={`px-3 py-1.5 rounded-[4px] text-[11px] font-mono whitespace-nowrap transition-colors ${
                            fleetCategory === cat
                              ? 'bg-[#111318] text-white font-semibold'
                              : 'bg-[#F7F7F5] text-[#666666] hover:text-[#111318] border border-[#E7E7E5]'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Vehicle Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                  {filteredVehicles.map((v) => (
                    <div
                      key={v.id}
                      className="rounded-[8px] bg-white border border-[#E7E7E5] overflow-hidden flex flex-col justify-between shadow-subtle hover:border-[#111318]/40 transition-colors"
                    >
                      <div className="relative h-40 bg-[#F7F7F5]">
                        <img src={v.image} alt={v.name} className="w-full h-full object-cover" />
                        <div className="absolute top-2.5 left-2.5 bg-[#111318]/90 backdrop-blur-sm px-2 py-0.5 rounded-[3px] text-[10px] font-mono uppercase text-white font-medium">
                          {v.category}
                        </div>

                        <button
                          onClick={() => handleToggleAvailability(v.id)}
                          className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase tracking-wider font-semibold transition-all shadow-sm ${
                            v.isAvailable
                              ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                              : 'bg-amber-600 hover:bg-amber-700 text-white'
                          }`}
                        >
                          {v.isAvailable ? '● Available' : '○ Unavailable'}
                        </button>
                      </div>

                      <div className="p-4 space-y-3">
                        <div>
                          <h3 className="font-display text-sm font-bold text-[#111318]">{v.name}</h3>
                          <p className="text-[11px] text-[#777777] font-mono">
                            {v.fuelType} &bull; {v.transmission} &bull; {v.seats} Seats
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs py-2.5 border-y border-[#F0F0ED]">
                          <div>
                            <span className="text-[10px] text-[#777777] font-mono block">
                              24H ({v.kmLimit24h} KM)
                            </span>
                            <span className="font-bold text-[#111318] font-mono">
                              {formatINR(v.price24h)}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-[#777777] font-mono block">
                              12H ({v.kmLimit12h} KM)
                            </span>
                            <span className="font-bold text-[#111318] font-mono">
                              {formatINR(v.price12h)}
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-[#777777] font-mono block">Extra KM</span>
                            <span className="font-mono text-[#555555]">
                              ₹{v.extraKmRate} SD / ₹{v.extraKmRateWithDriver} Drv
                            </span>
                          </div>
                          <div>
                            <span className="text-[10px] text-[#777777] font-mono block">Deposit</span>
                            <span className="font-mono text-[#555555]">
                              {formatINR(v.securityDeposit)}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setEditingVehicleData({ ...v })}
                            className="flex-1 py-2 rounded-[4px] bg-[#111318] hover:bg-[#286BFF] text-white text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            <span>Edit Rate & Specs</span>
                          </button>

                          <button
                            onClick={() => handleDeleteVehicle(v.id, v.name)}
                            className="p-2 rounded-[4px] bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 transition-colors"
                            title="Delete vehicle"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: BUSINESS SETTINGS */}
            {activeTab === 'settings' && (
              <div className="bg-white rounded-[8px] p-6 sm:p-8 border border-[#E7E7E5] shadow-subtle space-y-6">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#111318]">
                    Live Storefront Identity & Operations Settings
                  </h2>
                  <p className="text-xs text-[#666666] mt-1">
                    Changes saved here immediately update headers, footers, WhatsApp links, and contact pages across the website.
                  </p>
                </div>

                <form onSubmit={handleSaveSettings} className="space-y-6 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="font-mono text-[#666666] uppercase text-[10px] font-semibold">
                        Primary Hotline Phone
                      </label>
                      <input
                        type="text"
                        value={settingsForm.primaryPhone}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, primaryPhone: e.target.value })
                        }
                        className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2.5 text-[#111318] focus:border-[#286BFF] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-mono text-[#666666] uppercase text-[10px] font-semibold">
                        WhatsApp Concierge Number (With Country Code, No +)
                      </label>
                      <input
                        type="text"
                        value={settingsForm.whatsappNumber}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                        }
                        className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2.5 text-[#111318] font-mono focus:border-[#286BFF] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-mono text-[#666666] uppercase text-[10px] font-semibold">
                        Reservations Email
                      </label>
                      <input
                        type="email"
                        value={settingsForm.email}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, email: e.target.value })
                        }
                        className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2.5 text-[#111318] focus:border-[#286BFF] focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="font-mono text-[#666666] uppercase text-[10px] font-semibold">
                        Support Operating Hours
                      </label>
                      <input
                        type="text"
                        value={settingsForm.supportHours}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, supportHours: e.target.value })
                        }
                        className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2.5 text-[#111318] focus:border-[#286BFF] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Global KM & Driver Fee Rules */}
                  <div className="p-4 rounded-[6px] bg-[#F7F7F5] border border-[#E7E7E5] space-y-3">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#286BFF] font-bold block">
                      Standard Package & Driver Fee Defaults
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="font-mono text-[#666666] uppercase text-[10px]">24H KM Limit</label>
                        <input
                          type="number"
                          value={settingsForm.freeKmPerDay}
                          onChange={(e) =>
                            setSettingsForm({ ...settingsForm, freeKmPerDay: Number(e.target.value) })
                          }
                          className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2 font-mono text-[#111318]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-mono text-[#666666] uppercase text-[10px]">12H KM Limit</label>
                        <input
                          type="number"
                          value={settingsForm.freeKm12h}
                          onChange={(e) =>
                            setSettingsForm({ ...settingsForm, freeKm12h: Number(e.target.value) })
                          }
                          className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2 font-mono text-[#111318]"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="font-mono text-[#666666] uppercase text-[10px]">
                          24H Driver Fee (₹)
                        </label>
                        <input
                          type="number"
                          value={settingsForm.driverFee24h}
                          onChange={(e) =>
                            setSettingsForm({ ...settingsForm, driverFee24h: Number(e.target.value) })
                          }
                          className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2 font-mono text-[#111318]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-mono text-[#666666] uppercase text-[10px] font-semibold">
                      Indore Airport Handover Bay Address
                    </label>
                    <input
                      type="text"
                      value={settingsForm.addressAirportHub}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, addressAirportHub: e.target.value })
                      }
                      className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2.5 text-[#111318] focus:border-[#286BFF] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-mono text-[#666666] uppercase text-[10px] font-semibold">
                      Main Commercial Office Address
                    </label>
                    <input
                      type="text"
                      value={settingsForm.addressMain}
                      onChange={(e) =>
                        setSettingsForm({ ...settingsForm, addressMain: e.target.value })
                      }
                      className="w-full bg-white border border-[#E7E7E5] rounded-[4px] p-2.5 text-[#111318] focus:border-[#286BFF] focus:outline-none"
                    />
                  </div>

                  <div className="p-4 rounded-[6px] bg-[#F7F7F5] border border-[#E7E7E5] flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2 text-[#111318] font-medium">
                      <ImageIcon className="w-4 h-4 text-[#286BFF]" />
                      <span>Active Brand Mark (/logo.png)</span>
                    </div>
                    <img src="/logo.png" alt="AIRGOCABS Logo" className="h-7 w-auto object-contain" />
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      className="px-7 py-3 rounded-[5px] bg-[#111318] hover:bg-[#286BFF] text-white font-semibold text-xs uppercase tracking-wider flex items-center gap-2 transition-colors"
                    >
                      <Save className="w-4 h-4" />
                      <span>Save & Apply Live Settings</span>
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* TAB 5: CLOUD SYNC & BACKUP */}
            {activeTab === 'sync' && <AdminCloudSyncTab />}
          </div>
        </div>
      </div>

      {/* Inspect Booking Modal */}
      {selectedBookingDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl rounded-[8px] bg-white border border-[#E7E7E5] p-6 sm:p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[#E7E7E5]">
              <div>
                <span className="text-[10px] uppercase font-mono tracking-widest text-[#286BFF] font-semibold">
                  Reservation Dossier
                </span>
                <h3 className="font-display text-xl font-bold text-[#111318] font-mono">
                  {selectedBookingDetails.bookingReference}
                </h3>
              </div>
              <button
                onClick={() => setSelectedBookingDetails(null)}
                className="p-2 rounded-[4px] bg-[#F7F7F5] text-[#777777] hover:text-[#111318]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-[4px] bg-[#F7F7F5] border border-[#E7E7E5] space-y-1">
                <span className="text-[#777777] uppercase text-[10px] font-mono block">Customer</span>
                <p className="font-bold text-[#111318] text-sm">{selectedBookingDetails.customerName}</p>
                <p className="font-mono text-[#555555]">{selectedBookingDetails.customerPhone}</p>
                <p className="text-[#555555] truncate">{selectedBookingDetails.customerEmail}</p>
                {selectedBookingDetails.drivingLicenseNumber && (
                  <p className="font-mono text-[#286BFF] pt-1">
                    DL: {selectedBookingDetails.drivingLicenseNumber}
                  </p>
                )}
              </div>

              <div className="p-4 rounded-[4px] bg-[#F7F7F5] border border-[#E7E7E5] space-y-1">
                <span className="text-[#777777] uppercase text-[10px] font-mono block">Vehicle</span>
                <p className="font-bold text-[#111318] text-sm">{selectedBookingDetails.vehicleName}</p>
                <p className="text-[#555555]">
                  {selectedBookingDetails.vehicleCategory} &bull; {selectedBookingDetails.rentalType}
                </p>
                <p className="font-mono text-[#777777]">
                  Duration: {selectedBookingDetails.rentalDurationDays} Day(s)
                </p>
              </div>

              <div className="p-4 rounded-[4px] bg-[#F7F7F5] border border-[#E7E7E5] sm:col-span-2 space-y-2">
                <span className="text-[#777777] uppercase text-[10px] font-mono block">Itinerary</span>
                <p className="text-[#111318]">
                  <strong>Pickup:</strong> {selectedBookingDetails.pickupLocation} on{' '}
                  {selectedBookingDetails.pickupDate} at {selectedBookingDetails.pickupTime}
                </p>
                <p className="text-[#111318]">
                  <strong>Return:</strong> {selectedBookingDetails.dropoffLocation} on{' '}
                  {selectedBookingDetails.returnDate} at {selectedBookingDetails.returnTime}
                </p>
                {selectedBookingDetails.flightNumber && (
                  <p className="text-[#286BFF] font-mono">
                    Flight Number: {selectedBookingDetails.flightNumber}
                  </p>
                )}
                {selectedBookingDetails.specialRequests && (
                  <p className="text-amber-700 italic pt-1">
                    Notes: &quot;{selectedBookingDetails.specialRequests}&quot;
                  </p>
                )}
              </div>

              <div className="p-4 rounded-[4px] bg-[#F7F7F5] border border-[#E7E7E5] sm:col-span-2 space-y-1">
                <span className="text-[#777777] uppercase text-[10px] font-mono block">
                  Financial Breakdown
                </span>
                <div className="flex justify-between">
                  <span>Rental Fare:</span>
                  <span className="font-mono">{formatINR(selectedBookingDetails.baseAmount)}</span>
                </div>
                <div className="flex justify-between font-bold text-sm text-[#111318] pt-2 border-t border-[#E7E7E5]">
                  <span>Total Payable:</span>
                  <span className="font-mono">
                    {formatINR(selectedBookingDetails.totalEstimatedAmount)}
                  </span>
                </div>
                {selectedBookingDetails.securityDeposit > 0 && (
                  <div className="flex justify-between text-[#777777] pt-1">
                    <span>Refundable Deposit (At Handover):</span>
                    <span className="font-mono">
                      {formatINR(selectedBookingDetails.securityDeposit)}
                    </span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E7E7E5]">
              <div className="flex items-center gap-2">
                {(['Confirmed', 'Cancelled'] as const).map((st) => (
                  <button
                    key={st}
                    onClick={() => handleStatusChange(selectedBookingDetails.id, st)}
                    className={`px-3.5 py-2 rounded-[4px] text-xs font-mono uppercase tracking-wider font-semibold ${
                      st === 'Confirmed'
                        ? 'bg-[#111318] text-white'
                        : 'bg-red-50 text-red-700 border border-red-200'
                    }`}
                  >
                    Mark {st}
                  </button>
                ))}
              </div>

              <a
                href={buildBookingWhatsAppUrl(selectedBookingDetails)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-[4px] bg-[#25D366] text-white text-xs font-semibold uppercase tracking-wider flex items-center gap-1.5"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>WhatsApp Customer</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Vehicle Edit/Create Modal */}
      {editingVehicleData && (
        <AdminVehicleModal
          initialVehicle={editingVehicleData}
          onClose={() => setEditingVehicleData(null)}
          onSave={handleSaveVehicle}
        />
      )}
    </div>
  );
};
