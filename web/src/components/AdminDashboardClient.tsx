"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  CalendarClock,
  Car,
  CheckCircle2,
  ClipboardList,
  Download,
  FileSpreadsheet,
  FileText,
  Inbox,
  LayoutDashboard,
  Pencil,
  Plus,
  RefreshCw,
  ShieldAlert,
  Trash2,
  Upload,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { formatKarachiDateTime, formatPKR } from "@/lib/config";
import type { AuthUser, FleetVehicleItem } from "@/lib/types";
import { VehicleImage } from "./VehicleImage";

type AdminTab =
  | "overview"
  | "bookings"
  | "fleet"
  | "drivers"
  | "maintenance"
  | "customers"
  | "messages"
  | "reports"
  | "audit";

interface AdminDashboardClientProps {
  user: AuthUser;
  branches: { id: string; name: string; city: string }[];
}

export function AdminDashboardClient({
  user,
  branches,
}: AdminDashboardClientProps) {
  const [tab, setTab] = useState<AdminTab>("overview");
  const [overview, setOverview] = useState<Record<string, unknown> | null>(null);
  const [bookings, setBookings] = useState<Record<string, unknown>[]>([]);
  const [fleet, setFleet] = useState<FleetVehicleItem[]>([]);
  const [drivers, setDrivers] = useState<Record<string, unknown>[]>([]);
  const [maintenance, setMaintenance] = useState<Record<string, unknown>[]>([]);
  const [customers, setCustomers] = useState<Record<string, unknown>[]>([]);
  const [messages, setMessages] = useState<Record<string, unknown>[]>([]);
  const [audit, setAudit] = useState<Record<string, unknown>[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  // Report filters (default 4-month span for demo validation)
  const [repFrom, setRepFrom] = useState("2026-08-01");
  const [repTo, setRepTo] = useState("2026-12-31");
  const [repCity, setRepCity] = useState("");
  const [repData, setRepData] = useState<Record<string, unknown> | null>(null);

  // Add vehicle quick form
  const [showAddCar, setShowAddCar] = useState(false);
  const [uploadingAdd, setUploadingAdd] = useState(false);
  const [newCar, setNewCar] = useState({
    brand: "Toyota",
    model: "Corolla",
    variant: "GLi 1.3 Auto",
    modelYear: 2023,
    bodyType: "Sedan",
    seats: 5,
    bags: 3,
    transmission: "Automatic",
    fuel: "Petrol",
    color: "Silver",
    registrationNumber: "LEX-9901 (DEMO)",
    branchId: branches[0]?.id || "br-lahore-bedian",
    driverPolicy: "both",
    dailyPkr: 7800,
    imageUrl: "/fleet/toyota-corolla-altis.jpg",
    isFeatured: false,
    description: "Added from Operations Admin (Demo record).",
  });

  // Edit vehicle modal state
  const [editingVehicle, setEditingVehicle] = useState<FleetVehicleItem | null>(null);
  const [editForm, setEditForm] = useState({
    brand: "",
    model: "",
    variant: "",
    modelYear: 2023,
    bodyType: "Sedan",
    color: "",
    registrationNumber: "",
    driverPolicy: "both" as "with_driver" | "self_drive" | "both",
    dailyPkr: "" as string,
    weeklyPkr: "" as string,
    monthlyPkr: "" as string,
    dailyMileageKm: 200,
    status: "active" as "active" | "maintenance" | "inactive",
    isFeatured: false,
    imageUrl: "",
    description: "",
  });
  const [uploadingEdit, setUploadingEdit] = useState(false);

  // Add maintenance form
  const [newMaint, setNewMaint] = useState({
    vehicleId: "",
    title: "Periodic Oil & Brake Inspection",
    costPkr: 12000,
    scheduledStart: "2026-12-20T09:00",
    scheduledEnd: "2026-12-20T17:00",
  });

  const canWrite = ["owner", "manager", "booking_agent"].includes(user.role);
  const isManagerOrOwner = ["owner", "manager"].includes(user.role);
  const canReadReports = ["owner", "manager", "accountant"].includes(user.role);

  function notify(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }

  async function loadAll() {
    const [ovRes, bkRes, flRes, drRes, mnRes] = await Promise.all([
      fetch("/api/admin/overview"),
      fetch("/api/bookings"),
      fetch("/api/fleet"),
      fetch("/api/admin/drivers"),
      fetch("/api/admin/maintenance"),
    ]);
    if (ovRes.ok) setOverview(await ovRes.json());
    if (bkRes.ok) setBookings((await bkRes.json()).bookings || []);
    if (flRes.ok) {
      const f = await flRes.json();
      setFleet(f.vehicles || []);
      if (!newMaint.vehicleId && f.vehicles?.[0]?.id) {
        setNewMaint((m) => ({ ...m, vehicleId: f.vehicles[0].id }));
      }
    }
    if (drRes.ok) setDrivers((await drRes.json()).drivers || []);
    if (mnRes.ok) setMaintenance((await mnRes.json()).maintenance || []);

    if (["owner", "manager", "booking_agent", "accountant"].includes(user.role)) {
      const cuRes = await fetch("/api/admin/customers");
      if (cuRes.ok) setCustomers((await cuRes.json()).customers || []);
    }
    if (["owner", "manager", "booking_agent"].includes(user.role)) {
      const msgRes = await fetch("/api/admin/messages");
      if (msgRes.ok) setMessages((await msgRes.json()).messages || []);
    }
    if (canReadReports) {
      const auRes = await fetch("/api/admin/audit");
      if (auRes.ok) setAudit((await auRes.json()).events || []);
    }
  }

  async function loadReport(from = repFrom, to = repTo, city = repCity) {
    if (!canReadReports) return;
    const p = new URLSearchParams({ from, to, format: "json" });
    if (city) p.set("city", city);
    const res = await fetch(`/api/admin/reports?${p.toString()}`);
    if (res.ok) setRepData(await res.json());
  }

  useEffect(() => {
    loadAll();
    loadReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function updateBooking(
    reference: string,
    payload: Record<string, unknown>
  ) {
    const res = await fetch(`/api/bookings/${reference}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const out = await res.json();
    if (!res.ok) {
      notify(out.error || "Update failed");
      return;
    }
    notify(`Updated ${reference}`);
    loadAll();
  }

  async function handleAddVehicle(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/fleet", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newCar),
    });
    if (res.ok) {
      setShowAddCar(false);
      notify("Vehicle added to demo catalog");
      loadAll();
    } else {
      const err = await res.json();
      notify(err.error || "Failed to add vehicle");
    }
  }

  async function uploadImageFile(file: File): Promise<string | null> {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", {
      method: "POST",
      body: fd,
    });
    const out = await res.json();
    if (!res.ok) {
      notify(out.error || "Image upload failed");
      return null;
    }
    notify("Image uploaded — save vehicle to apply");
    return out.url as string;
  }

  function openEditModal(v: FleetVehicleItem) {
    setEditingVehicle(v);
    setEditForm({
      brand: v.brand,
      model: v.model,
      variant: v.variant,
      modelYear: v.modelYear,
      bodyType: v.bodyType,
      color: v.color,
      registrationNumber: v.registrationNumber || "",
      driverPolicy: v.driverPolicy,
      dailyPkr: v.dailyPkr !== null ? String(v.dailyPkr) : "",
      weeklyPkr: v.weeklyPkr !== null ? String(v.weeklyPkr) : "",
      monthlyPkr: v.monthlyPkr !== null ? String(v.monthlyPkr) : "",
      dailyMileageKm: v.dailyMileageKm,
      status: v.status,
      isFeatured: v.isFeatured,
      imageUrl: v.primaryImage,
      description: v.description,
    });
  }

  async function handleSaveEditVehicle(e: React.FormEvent) {
    e.preventDefault();
    if (!editingVehicle) return;
    const res = await fetch(`/api/fleet/${editingVehicle.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        brand: editForm.brand,
        model: editForm.model,
        variant: editForm.variant,
        modelYear: Number(editForm.modelYear),
        bodyType: editForm.bodyType,
        color: editForm.color,
        registrationNumber: editForm.registrationNumber || undefined,
        driverPolicy: editForm.driverPolicy,
        dailyPkr: editForm.dailyPkr.trim() === "" ? null : Number(editForm.dailyPkr),
        weeklyPkr: editForm.weeklyPkr.trim() === "" ? null : Number(editForm.weeklyPkr),
        monthlyPkr: editForm.monthlyPkr.trim() === "" ? null : Number(editForm.monthlyPkr),
        dailyMileageKm: Number(editForm.dailyMileageKm),
        status: editForm.status,
        isFeatured: editForm.isFeatured,
        imageUrl: editForm.imageUrl,
        description: editForm.description,
      }),
    });
    if (res.ok) {
      notify(`Saved changes for ${editForm.brand} ${editForm.model}`);
      setEditingVehicle(null);
      loadAll();
    } else {
      const err = await res.json();
      notify(err.error || "Update failed");
    }
  }

  async function handleDeleteVehicle(v: FleetVehicleItem) {
    if (!confirm(`Remove or archive ${v.brand} ${v.model} (${v.variant})?`)) return;
    const res = await fetch(`/api/fleet/${v.id}`, { method: "DELETE" });
    const out = await res.json();
    if (res.ok) {
      notify(`${v.brand} ${v.model} ${out.mode}`);
      loadAll();
    } else {
      notify(out.error || "Delete failed");
    }
  }

  async function toggleVehicleStatus(v: FleetVehicleItem) {
    const next = v.status === "active" ? "maintenance" : "active";
    const res = await fetch(`/api/fleet/${v.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: next }),
    });
    if (res.ok) {
      notify(`${v.brand} ${v.model} set to ${next}`);
      loadAll();
    }
  }

  async function handleAddMaintenance(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/maintenance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        vehicleId: newMaint.vehicleId,
        title: newMaint.title,
        costPkr: Number(newMaint.costPkr),
        scheduledStart: `${newMaint.scheduledStart}:00+05:00`,
        scheduledEnd: `${newMaint.scheduledEnd}:00+05:00`,
        blockAvailability: true,
      }),
    });
    if (res.ok) {
      notify("Maintenance scheduled & availability blocked");
      loadAll();
    }
  }

  function applyRangePreset(monthsBack: number) {
    const end = new Date("2026-12-31");
    const start = new Date(end);
    start.setMonth(start.getMonth() - monthsBack);
    const f = start.toISOString().slice(0, 10);
    const t = end.toISOString().slice(0, 10);
    setRepFrom(f);
    setRepTo(t);
    loadReport(f, t, repCity);
  }

  const tabs: { id: AdminTab; label: string; icon: React.ElementType; show: boolean }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard, show: true },
    { id: "bookings", label: "Bookings", icon: ClipboardList, show: true },
    { id: "fleet", label: "Fleet", icon: Car, show: true },
    { id: "drivers", label: "Drivers", icon: Users, show: true },
    { id: "maintenance", label: "Maintenance", icon: Wrench, show: true },
    { id: "customers", label: "Customers", icon: Users, show: user.role !== "driver" },
    { id: "messages", label: "Messages", icon: Inbox, show: canWrite },
    { id: "reports", label: "Reports", icon: FileSpreadsheet, show: canReadReports },
    { id: "audit", label: "Audit Logs", icon: ShieldAlert, show: canReadReports },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-20 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/15 text-amber-300 border border-amber-400/30">
              DEMO OPERATIONS DATA
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-[#E50920]/15 text-[#FF6B7A] border border-[#E50920]/30">
              Role: {user.role.replace("_", " ")}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
            Malik’s Operations Dashboard
          </h1>
          <p className="text-xs text-[#A1A8B5]">
            Signed in as {user.fullName} ({user.email}) • Shared backend synced with Flutter companion API
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            loadAll();
            loadReport();
            notify("Refreshed live records");
          }}
          className="self-start px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-white inline-flex items-center gap-2"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Data
        </button>
      </div>

      {toast && (
        <div className="fixed top-20 right-6 z-50 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold shadow-2xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {toast}
        </div>
      )}

      {/* Tab Bar */}
      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
        {tabs
          .filter((t) => t.show)
          .map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition ${
                  active
                    ? "bg-[#E50920] text-white red-glow"
                    : "bg-white/5 hover:bg-white/10 text-[#A1A8B5] hover:text-white"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
      </div>

      {/* OVERVIEW TAB */}
      {tab === "overview" && overview && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="glass-card rounded-2xl p-4">
              <p className="text-xs text-[#A1A8B5]">Pending Review</p>
              <p className="text-2xl font-extrabold text-amber-300 mt-1">
                {String(overview.pendingReview)}
              </p>
            </div>
            <div className="glass-card rounded-2xl p-4">
              <p className="text-xs text-[#A1A8B5]">Upcoming Pickups</p>
              <p className="text-2xl font-extrabold text-white mt-1">
                {String(overview.upcomingPickups)}
              </p>
            </div>
            <div className="glass-card rounded-2xl p-4">
              <p className="text-xs text-[#A1A8B5]">Active Rentals</p>
              <p className="text-2xl font-extrabold text-sky-300 mt-1">
                {String(overview.activeRentals)}
              </p>
            </div>
            <div className="glass-card rounded-2xl p-4">
              <p className="text-xs text-[#A1A8B5]">Active Fleet</p>
              <p className="text-2xl font-extrabold text-emerald-300 mt-1">
                {String(overview.activeVehicles)} / {String(overview.totalVehicles)}
              </p>
            </div>
            <div className="glass-card rounded-2xl p-4 col-span-2 lg:col-span-1">
              <p className="text-xs text-[#A1A8B5]">Recorded Revenue (Demo)</p>
              <p className="text-xl font-extrabold text-white mt-1">
                {formatPKR(Number(overview.recordedRevenuePkr || 0))}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="glass-card rounded-3xl p-5 space-y-3">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#E50920]" /> System Alerts & Notifications
              </h2>
              <div className="space-y-2">
                {((overview.notifications as Record<string, unknown>[]) || []).map(
                  (n, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-2xl bg-white/[0.03] border border-white/5 text-xs"
                    >
                      <p className="font-semibold text-white">{String(n.title)}</p>
                      <p className="text-[#A1A8B5] mt-0.5">{String(n.body)}</p>
                    </div>
                  )
                )}
              </div>
            </div>

            <div className="glass-card rounded-3xl p-5 space-y-3 border-amber-400/20">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-300" /> Pre-Launch Owner Verification Items
              </h2>
              <ul className="space-y-2 text-xs text-[#A1A8B5] list-disc pl-4">
                <li>Confirm 11-digit Pakistan WhatsApp number (dictated 030164467464 has 12 digits).</li>
                <li>Confirm official branch address (currently Phase 1, Bedian Road demo placeholder).</li>
                <li>Provide owned business email mailbox & real PKR vehicle rate schedule.</li>
                <li>Attach real vehicle photos, registration plates & insurance certificates.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* BOOKINGS TAB */}
      {tab === "bookings" && (
        <div className="glass-card rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/5 text-[#A1A8B5] uppercase text-[11px]">
                <tr>
                  <th className="p-3.5">Ref</th>
                  <th className="p-3.5">Vehicle</th>
                  <th className="p-3.5">Customer</th>
                  <th className="p-3.5">Dates (PKT)</th>
                  <th className="p-3.5">Total</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Driver</th>
                  {canWrite && <th className="p-3.5">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {bookings.map((b) => (
                  <tr key={String(b.id)} className="hover:bg-white/[0.02]">
                    <td className="p-3.5 font-mono font-bold text-[#E50920]">
                      <Link href={`/booking/${String(b.reference)}`} className="hover:underline">
                        {String(b.reference)}
                      </Link>
                    </td>
                    <td className="p-3.5 text-white">
                      <div className="flex items-center gap-2.5">
                        {Boolean(b.vehicle_image) && (
                          <VehicleImage
                            src={String(b.vehicle_image)}
                            alt={`${String(b.brand)} ${String(b.model)}`}
                            aspect="thumb"
                            className="w-14 h-9 rounded-lg border border-white/10 shrink-0"
                          />
                        )}
                        <div>
                          <span>{String(b.brand)} {String(b.model)}</span>
                          <span className="block text-[11px] text-[#A1A8B5]">
                            {String(b.registration_number || "")}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="p-3.5 text-white">
                      {String(b.customer_name)}
                      <span className="block text-[11px] text-[#A1A8B5]">
                        {String(b.customer_phone)}
                      </span>
                    </td>
                    <td className="p-3.5 text-[#A1A8B5]">
                      {formatKarachiDateTime(String(b.pickup_at))} →{" "}
                      {formatKarachiDateTime(String(b.return_at))}
                    </td>
                    <td className="p-3.5 font-semibold text-white">
                      {Number(b.is_quote_only) === 1
                        ? "Quote"
                        : formatPKR(Number(b.total_pkr))}
                    </td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 rounded-full bg-white/10 text-white uppercase text-[10px] font-bold">
                        {String(b.status)}
                      </span>
                    </td>
                    <td className="p-3.5">
                      {canWrite ? (
                        <select
                          value={String(b.driver_id || "")}
                          onChange={(e) =>
                            updateBooking(String(b.reference), {
                              driverId: e.target.value || null,
                            })
                          }
                          className="px-2 py-1 rounded-lg bg-[#0B0D12] border border-white/15 text-white text-xs"
                        >
                          <option value="">Unassigned</option>
                          {drivers.map((d) => (
                            <option key={String(d.id)} value={String(d.id)}>
                              {String(d.full_name)}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="text-[#A1A8B5]">
                          {String(b.driver_name || "Unassigned")}
                        </span>
                      )}
                    </td>
                    {canWrite && (
                      <td className="p-3.5">
                        <div className="flex flex-wrap gap-1">
                          {["requested", "awaiting_review"].includes(String(b.status)) && (
                            <button
                              type="button"
                              onClick={() =>
                                updateBooking(String(b.reference), { status: "confirmed" })
                              }
                              className="px-2 py-1 rounded-lg bg-emerald-600 text-white font-semibold"
                            >
                              Confirm
                            </button>
                          )}
                          {String(b.status) === "confirmed" && (
                            <button
                              type="button"
                              onClick={() =>
                                updateBooking(String(b.reference), { status: "active" })
                              }
                              className="px-2 py-1 rounded-lg bg-sky-600 text-white font-semibold"
                            >
                              Dispatch
                            </button>
                          )}
                          {String(b.status) === "active" && (
                            <button
                              type="button"
                              onClick={() =>
                                updateBooking(String(b.reference), {
                                  status: "completed",
                                  paymentStatus: "confirmed",
                                  depositStatus: "released",
                                })
                              }
                              className="px-2 py-1 rounded-lg bg-emerald-700 text-white font-semibold"
                            >
                              Complete
                            </button>
                          )}
                          {!["completed", "cancelled"].includes(String(b.status)) && (
                            <button
                              type="button"
                              onClick={() =>
                                updateBooking(String(b.reference), { status: "cancelled" })
                              }
                              className="px-2 py-1 rounded-lg bg-red-500/20 text-red-300"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* FLEET TAB */}
      {tab === "fleet" && (
        <div className="space-y-4">
          {isManagerOrOwner && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowAddCar((v) => !v)}
                className="px-4 py-2 rounded-xl bg-[#E50920] text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" /> Add Fleet Vehicle
              </button>
            </div>
          )}

          {showAddCar && isManagerOrOwner && (
            <form
              onSubmit={handleAddVehicle}
              className="glass-panel rounded-3xl p-5 space-y-4 text-xs"
            >
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <input
                  required
                  placeholder="Brand"
                  value={newCar.brand}
                  onChange={(e) => setNewCar({ ...newCar, brand: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white"
                />
                <input
                  required
                  placeholder="Model"
                  value={newCar.model}
                  onChange={(e) => setNewCar({ ...newCar, model: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white"
                />
                <input
                  required
                  placeholder="Variant"
                  value={newCar.variant}
                  onChange={(e) => setNewCar({ ...newCar, variant: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white"
                />
                <input
                  required
                  placeholder="Registration (private)"
                  value={newCar.registrationNumber}
                  onChange={(e) =>
                    setNewCar({ ...newCar, registrationNumber: e.target.value })
                  }
                  className="px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white"
                />
                <input
                  type="number"
                  required
                  placeholder="Daily PKR"
                  value={newCar.dailyPkr}
                  onChange={(e) =>
                    setNewCar({ ...newCar, dailyPkr: Number(e.target.value) })
                  }
                  className="px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white"
                />
                <select
                  value={newCar.branchId}
                  onChange={(e) => setNewCar({ ...newCar, branchId: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
                <input
                  placeholder="Image URL (/fleet/... or https://...)"
                  value={newCar.imageUrl}
                  onChange={(e) => setNewCar({ ...newCar, imageUrl: e.target.value })}
                  className="px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white col-span-2"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
                <div className="flex items-center gap-3">
                  <VehicleImage
                    src={newCar.imageUrl}
                    alt="Preview"
                    aspect="thumb"
                    className="w-20 h-12 rounded-xl border border-white/15"
                  />
                  <label className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white cursor-pointer inline-flex items-center gap-1.5">
                    <Upload className="w-3.5 h-3.5 text-[#E50920]" />
                    <span>{uploadingAdd ? "Uploading..." : "Upload Image"}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        setUploadingAdd(true);
                        const url = await uploadImageFile(f);
                        if (url) setNewCar((prev) => ({ ...prev, imageUrl: url }));
                        setUploadingAdd(false);
                      }}
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#E50920] text-white font-semibold"
                >
                  Save Vehicle to Catalog
                </button>
              </div>
            </form>
          )}

          <div className="glass-card rounded-3xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/5 text-[#A1A8B5] uppercase text-[11px]">
                  <tr>
                    <th className="p-3.5">Vehicle</th>
                    <th className="p-3.5">Plate (Private)</th>
                    <th className="p-3.5">Branch</th>
                    <th className="p-3.5">Daily PKR</th>
                    <th className="p-3.5">Status</th>
                    {isManagerOrOwner && <th className="p-3.5">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {fleet.map((v) => (
                    <tr key={v.id}>
                      <td className="p-3.5 text-white font-semibold">
                        <div className="flex items-center gap-3">
                          <VehicleImage
                            src={v.primaryImage}
                            alt={`${v.brand} ${v.model}`}
                            aspect="thumb"
                            className="w-16 h-10 rounded-lg border border-white/10 shrink-0"
                          />
                          <span>
                            {v.brand} {v.model} {v.variant} ({v.modelYear})
                          </span>
                        </div>
                      </td>
                      <td className="p-3.5 font-mono text-[#A1A8B5]">
                        {v.registrationNumber}
                      </td>
                      <td className="p-3.5 text-[#A1A8B5]">{v.city}</td>
                      <td className="p-3.5 text-white">{formatPKR(v.dailyPkr)}</td>
                      <td className="p-3.5">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            v.status === "active"
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-amber-500/15 text-amber-300"
                          }`}
                        >
                          {v.status}
                        </span>
                      </td>
                      {isManagerOrOwner && (
                        <td className="p-3.5">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(v)}
                              className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white inline-flex items-center gap-1"
                            >
                              <Pencil className="w-3 h-3" /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleVehicleStatus(v)}
                              className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/15 text-[#A1A8B5] hover:text-white"
                            >
                              {v.status === "active" ? "Maint." : "Activate"}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteVehicle(v)}
                              className="px-2 py-1 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300"
                              aria-label={`Delete ${v.brand} ${v.model}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* DRIVERS TAB */}
      {tab === "drivers" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {drivers.map((d) => (
            <div key={String(d.id)} className="glass-card rounded-2xl p-5 space-y-2">
              <div className="flex items-center justify-between">
                <p className="font-bold text-white text-sm">{String(d.full_name)}</p>
                <span className="px-2 py-0.5 rounded-full text-[10px] uppercase font-bold bg-white/10 text-white">
                  {String(d.status)}
                </span>
              </div>
              <p className="text-xs text-[#A1A8B5]">
                {String(d.phone)} • {String(d.city)} • License: {String(d.license_category)}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* MAINTENANCE TAB */}
      {tab === "maintenance" && (
        <div className="space-y-6">
          {isManagerOrOwner && (
            <form
              onSubmit={handleAddMaintenance}
              className="glass-panel rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 text-xs items-end"
            >
              <label className="space-y-1">
                <span className="text-[#A1A8B5]">Vehicle</span>
                <select
                  value={newMaint.vehicleId}
                  onChange={(e) =>
                    setNewMaint({ ...newMaint, vehicleId: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white"
                >
                  {fleet.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.brand} {v.model}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[#A1A8B5]">Service Title</span>
                <input
                  required
                  value={newMaint.title}
                  onChange={(e) =>
                    setNewMaint({ ...newMaint, title: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#A1A8B5]">Start (PKT)</span>
                <input
                  type="datetime-local"
                  value={newMaint.scheduledStart}
                  onChange={(e) =>
                    setNewMaint({ ...newMaint, scheduledStart: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#A1A8B5]">End (PKT)</span>
                <input
                  type="datetime-local"
                  value={newMaint.scheduledEnd}
                  onChange={(e) =>
                    setNewMaint({ ...newMaint, scheduledEnd: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white"
                />
              </label>
              <button
                type="submit"
                className="py-2.5 px-4 rounded-xl bg-[#E50920] text-white font-semibold"
              >
                Schedule & Block Dates
              </button>
            </form>
          )}

          <div className="space-y-3">
            {maintenance.map((m) => (
              <div
                key={String(m.id)}
                className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
              >
                <div>
                  <p className="font-bold text-white">
                    {String(m.brand)} {String(m.model)} — {String(m.title)}
                  </p>
                  <p className="text-[#A1A8B5] mt-0.5">
                    {formatKarachiDateTime(String(m.scheduled_start))} →{" "}
                    {formatKarachiDateTime(String(m.scheduled_end))}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold text-white">
                    {formatPKR(Number(m.cost_pkr))}
                  </p>
                  <span className="uppercase text-[10px] text-amber-300 font-bold">
                    {String(m.status)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CUSTOMERS TAB */}
      {tab === "customers" && (
        <div className="glass-card rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/5 text-[#A1A8B5] uppercase text-[11px]">
                <tr>
                  <th className="p-3.5">Customer</th>
                  <th className="p-3.5">Phone</th>
                  <th className="p-3.5">Email</th>
                  <th className="p-3.5">City</th>
                  <th className="p-3.5">Bookings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {customers.map((c) => (
                  <tr key={String(c.id)}>
                    <td className="p-3.5 text-white font-semibold">{String(c.full_name)}</td>
                    <td className="p-3.5 text-[#A1A8B5]">{String(c.phone)}</td>
                    <td className="p-3.5 text-[#A1A8B5]">{String(c.email || "—")}</td>
                    <td className="p-3.5 text-[#A1A8B5]">{String(c.city)}</td>
                    <td className="p-3.5 text-white font-bold">{String(c.booking_count)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MESSAGES TAB */}
      {tab === "messages" && (
        <div className="space-y-3">
          {messages.map((m) => (
            <div key={String(m.id)} className="glass-card rounded-2xl p-5 space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="px-2 py-0.5 rounded-full bg-[#E50920]/15 text-[#FF6B7A] font-bold uppercase text-[10px] mr-2">
                    {String(m.channel)}
                  </span>
                  <span className="font-bold text-white text-sm">{String(m.subject)}</span>
                </div>
                <span className="uppercase text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-white">
                  {String(m.status)}
                </span>
              </div>
              <p className="text-[#A1A8B5]">{String(m.body)}</p>
              <p className="text-white/80">
                From: {String(m.sender_name)} • {String(m.sender_phone)}{" "}
                {m.sender_email ? `• ${String(m.sender_email)}` : ""}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* REPORTS TAB (Custom Arbitrary Dates including 3, 4, 5 months + CSV/XLSX/PDF Exports) */}
      {tab === "reports" && canReadReports && (
        <div className="space-y-6">
          <div className="glass-panel rounded-3xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-[#E50920]" /> Custom Date-Range Report
              </h2>
              <div className="flex flex-wrap gap-1.5 text-[11px]">
                {[
                  { label: "Last 3 Months", m: 3 },
                  { label: "Last 4 Months", m: 4 },
                  { label: "Last 5 Months", m: 5 },
                  { label: "12 Months", m: 12 },
                ].map((p) => (
                  <button
                    key={p.m}
                    type="button"
                    onClick={() => applyRangePreset(p.m)}
                    className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white border border-white/10"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs items-end">
              <label className="space-y-1">
                <span className="text-[#A1A8B5]">Start Date</span>
                <input
                  type="date"
                  value={repFrom}
                  onChange={(e) => setRepFrom(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#A1A8B5]">End Date</span>
                <input
                  type="date"
                  value={repTo}
                  onChange={(e) => setRepTo(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#A1A8B5]">City Filter</span>
                <select
                  value={repCity}
                  onChange={(e) => setRepCity(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white"
                >
                  <option value="">All Cities</option>
                  <option value="Lahore">Lahore</option>
                  <option value="Islamabad">Islamabad</option>
                </select>
              </label>
              <button
                type="button"
                onClick={() => loadReport()}
                className="py-2.5 px-4 rounded-xl bg-[#E50920] text-white font-semibold"
              >
                Run Report
              </button>
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-white/10">
              <a
                href={`/api/admin/reports?from=${repFrom}&to=${repTo}&city=${encodeURIComponent(repCity)}&format=csv`}
                className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-white inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-[#E50920]" /> Export CSV
              </a>
              <a
                href={`/api/admin/reports?from=${repFrom}&to=${repTo}&city=${encodeURIComponent(repCity)}&format=xlsx`}
                className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-white inline-flex items-center gap-1.5"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" /> Export XLSX
              </a>
              <a
                href={`/api/admin/reports?from=${repFrom}&to=${repTo}&city=${encodeURIComponent(repCity)}&format=pdf`}
                className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs font-semibold text-white inline-flex items-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5 text-sky-400" /> Export PDF
              </a>
            </div>
          </div>

          {repData && (
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="glass-card rounded-2xl p-4">
                <p className="text-xs text-[#A1A8B5]">Bookings in Range</p>
                <p className="text-2xl font-extrabold text-white mt-1">
                  {String(repData.totalBookings)}
                </p>
              </div>
              <div className="glass-card rounded-2xl p-4">
                <p className="text-xs text-[#A1A8B5]">Realized Revenue</p>
                <p className="text-lg font-extrabold text-emerald-300 mt-1">
                  {formatPKR(Number(repData.realizedRevenuePkr))}
                </p>
              </div>
              <div className="glass-card rounded-2xl p-4">
                <p className="text-xs text-[#A1A8B5]">Pending Pipeline</p>
                <p className="text-lg font-extrabold text-amber-300 mt-1">
                  {formatPKR(Number(repData.pendingPipelinePkr))}
                </p>
              </div>
              <div className="glass-card rounded-2xl p-4">
                <p className="text-xs text-[#A1A8B5]">Cancelled / No-Show</p>
                <p className="text-2xl font-extrabold text-red-300 mt-1">
                  {String(repData.cancelledCount)}
                </p>
              </div>
              <div className="glass-card rounded-2xl p-4">
                <p className="text-xs text-[#A1A8B5]">Maintenance Costs</p>
                <p className="text-lg font-extrabold text-white mt-1">
                  {formatPKR(Number(repData.maintenanceCostPkr))}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* AUDIT TAB */}
      {tab === "audit" && canReadReports && (
        <div className="space-y-2">
          {audit.map((ev) => (
            <div
              key={String(ev.id)}
              className="glass-card rounded-2xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
            >
              <div>
                <span className="font-mono text-[#E50920] font-bold mr-2">
                  {String(ev.action)}
                </span>
                <span className="text-white">
                  {String(ev.entity_type)} ({String(ev.entity_id)})
                </span>
                <p className="text-[11px] text-[#A1A8B5] mt-0.5">
                  Actor: {String(ev.actor_name || "System / Guest")} • {String(ev.metadata)}
                </p>
              </div>
              <span className="text-[#A1A8B5] shrink-0">
                {formatKarachiDateTime(String(ev.created_at))}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* EDIT VEHICLE MODAL */}
      {editingVehicle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Edit Vehicle"
        >
          <form
            onSubmit={handleSaveEditVehicle}
            className="w-full max-w-2xl max-h-[90vh] overflow-y-auto glass-panel rounded-3xl p-6 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="text-lg font-bold text-white">
                Edit Vehicle: {editingVehicle.brand} {editingVehicle.model}
              </h2>
              <button
                type="button"
                onClick={() => setEditingVehicle(null)}
                className="p-2 rounded-xl bg-white/5 text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4 p-3 rounded-2xl bg-[#0B0D12] border border-white/10">
              <VehicleImage
                src={editForm.imageUrl}
                alt="Vehicle Preview"
                aspect="thumb"
                className="w-36 h-22 rounded-xl border border-white/10 shrink-0"
              />
              <div className="flex-1 w-full space-y-2">
                <input
                  value={editForm.imageUrl}
                  onChange={(e) => setEditForm({ ...editForm, imageUrl: e.target.value })}
                  placeholder="Image URL (/fleet/... or https://...)"
                  className="w-full px-3 py-2 rounded-xl bg-[#14171E] border border-white/15 text-white"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#E50920]" />
                  <span>{uploadingEdit ? "Uploading..." : "Upload Replacement Photo (JPG/PNG/WebP)"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      setUploadingEdit(true);
                      const url = await uploadImageFile(f);
                      if (url) setEditForm((prev) => ({ ...prev, imageUrl: url }));
                      setUploadingEdit(false);
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <label className="space-y-1">
                <span className="text-[#A1A8B5]">Brand</span>
                <input
                  required
                  value={editForm.brand}
                  onChange={(e) => setEditForm({ ...editForm, brand: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#A1A8B5]">Model</span>
                <input
                  required
                  value={editForm.model}
                  onChange={(e) => setEditForm({ ...editForm, model: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#A1A8B5]">Variant</span>
                <input
                  required
                  value={editForm.variant}
                  onChange={(e) => setEditForm({ ...editForm, variant: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#A1A8B5]">Daily PKR (empty = Quote)</span>
                <input
                  type="number"
                  value={editForm.dailyPkr}
                  onChange={(e) => setEditForm({ ...editForm, dailyPkr: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#A1A8B5]">Weekly PKR</span>
                <input
                  type="number"
                  value={editForm.weeklyPkr}
                  onChange={(e) => setEditForm({ ...editForm, weeklyPkr: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#A1A8B5]">Monthly PKR</span>
                <input
                  type="number"
                  value={editForm.monthlyPkr}
                  onChange={(e) => setEditForm({ ...editForm, monthlyPkr: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[#A1A8B5]">Driver Policy</span>
                <select
                  value={editForm.driverPolicy}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      driverPolicy: e.target.value as "with_driver" | "self_drive" | "both",
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white"
                >
                  <option value="both">Both</option>
                  <option value="with_driver">With Driver</option>
                  <option value="self_drive">Self-Drive</option>
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[#A1A8B5]">Status</span>
                <select
                  value={editForm.status}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      status: e.target.value as "active" | "maintenance" | "inactive",
                    })
                  }
                  className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white"
                >
                  <option value="active">Active</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="inactive">Inactive</option>
                </select>
              </label>
              <label className="flex items-center gap-2 pt-5 cursor-pointer text-white">
                <input
                  type="checkbox"
                  checked={editForm.isFeatured}
                  onChange={(e) => setEditForm({ ...editForm, isFeatured: e.target.checked })}
                  className="accent-[#E50920]"
                />
                <span>Featured on Home</span>
              </label>
            </div>

            <textarea
              rows={2}
              value={editForm.description}
              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-[#0B0D12] border border-white/15 text-white"
            />

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingVehicle(null)}
                className="px-4 py-2 rounded-xl bg-white/5 text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#E50920] text-white font-semibold"
              >
                Save Vehicle Changes
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
