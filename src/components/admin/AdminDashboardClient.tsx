"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  Filter,
  Link2,
  Lock,
  MessageCircle,
  Plus,
  RefreshCw,
  Settings,
  ShieldAlert,
  Trash2,
  Users,
  Video,
  X,
} from "lucide-react";

interface SlotRecord {
  id: string;
  mentorName: string;
  date: string;
  startTime: string;
  endTime: string;
  isBooked: boolean;
  isBlocked: boolean;
  bookings?: {
    id: string;
    trackingCode: string;
    status: string;
    student: { fullName: string; email: string };
  }[];
}

interface BookingRecord {
  id: string;
  trackingCode: string;
  mentorName: string;
  studentClass: string;
  stream: string;
  percentageObtained: number;
  whatsappNumber: string;
  targetRegion: string;
  notes: string;
  status: string;
  meetingLink: string | null;
  createdAt: string;
  student: {
    id: string;
    fullName: string;
    email: string;
  };
  slot: SlotRecord;
}

interface Metrics {
  totalStudents: number;
  upcoming: number;
  pending: number;
  completed: number;
}

type AdminTab = "crm" | "schedule" | "availability" | "settings";

const STATUS_OPTIONS = [
  "Pending",
  "Confirmed",
  "Rescheduled",
  "Completed",
  "Cancelled",
];

const WEEKDAYS = [
  { day: 0, label: "Sun" },
  { day: 1, label: "Mon" },
  { day: 2, label: "Tue" },
  { day: 3, label: "Wed" },
  { day: 4, label: "Thu" },
  { day: 5, label: "Fri" },
  { day: 6, label: "Sat" },
];

export function AdminDashboardClient({ adminName }: { adminName: string }) {
  const [tab, setTab] = useState<AdminTab>("crm");
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [slots, setSlots] = useState<SlotRecord[]>([]);
  const [metrics, setMetrics] = useState<Metrics>({
    totalStudents: 0,
    upcoming: 0,
    pending: 0,
    completed: 0,
  });
  const [whatsappLink, setWhatsappLink] = useState("");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string>("");

  // CRM Filters
  const [filterStream, setFilterStream] = useState("ALL");
  const [filterClass, setFilterClass] = useState("ALL");
  const [filterMentor, setFilterMentor] = useState("ALL");
  const [filterStatus, setFilterStatus] = useState("ALL");

  // Dossier Drawer State
  const [activeBooking, setActiveBooking] = useState<BookingRecord | null>(null);
  const [editStatus, setEditStatus] = useState("Pending");
  const [editMeetingLink, setEditMeetingLink] = useState("");
  const [rescheduleSlotId, setRescheduleSlotId] = useState("");
  const [savingBooking, setSavingBooking] = useState(false);

  // Availability Form State
  const [slotMode, setSlotMode] = useState<"single" | "recurring">("single");
  const [slotMentor, setSlotMentor] = useState("Hamza Ali");
  const [slotDate, setSlotDate] = useState("");
  const [slotStart, setSlotStart] = useState("05:00 PM AST");
  const [slotEnd, setSlotEnd] = useState("05:30 PM AST");
  const [recurringDays, setRecurringDays] = useState<number[]>([5, 6]);
  const [recurringWeeks, setRecurringWeeks] = useState(4);
  const [creatingSlot, setCreatingSlot] = useState(false);

  // Settings & Admin Team State
  const [savingSettings, setSavingSettings] = useState(false);
  const [admins, setAdmins] = useState<
    { id: string; fullName: string; email: string; createdAt: string }[]
  >([]);
  const [newAdminName, setNewAdminName] = useState("");
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminPassword, setNewAdminPassword] = useState("");
  const [addingAdmin, setAddingAdmin] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 5500);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [bRes, sRes, aRes] = await Promise.all([
        fetch("/api/admin/bookings"),
        fetch("/api/admin/slots"),
        fetch("/api/admin/admins"),
      ]);
      const bData = await bRes.json();
      const sData = await sRes.json();
      const aData = await aRes.json();
      setBookings(bData.bookings || []);
      setMetrics(
        bData.metrics || { totalStudents: 0, upcoming: 0, pending: 0, completed: 0 }
      );
      setWhatsappLink(bData.whatsappGroupLink || "");
      setSlots(sData.slots || []);
      setAdmins(aData.admins || []);
    } catch {
      showToast("Failed to load CRM data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      if (filterStream !== "ALL" && b.stream !== filterStream) return false;
      if (filterClass !== "ALL" && b.studentClass !== filterClass) return false;
      if (filterMentor !== "ALL" && b.mentorName !== filterMentor) return false;
      if (filterStatus !== "ALL" && b.status !== filterStatus) return false;
      return true;
    });
  }, [bookings, filterStream, filterClass, filterMentor, filterStatus]);

  const openDossier = (b: BookingRecord) => {
    setActiveBooking(b);
    setEditStatus(b.status);
    setEditMeetingLink(b.meetingLink || "");
    setRescheduleSlotId("");
  };

  const openAvailableSlotsForReschedule = useMemo(() => {
    return slots.filter((s) => !s.isBooked && !s.isBlocked);
  }, [slots]);

  const handleSaveBooking = async () => {
    if (!activeBooking) return;
    setSavingBooking(true);
    try {
      const res = await fetch(`/api/admin/bookings/${activeBooking.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: editStatus,
          meetingLink: editMeetingLink,
          ...(rescheduleSlotId ? { newSlotId: rescheduleSlotId } : {}),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Update failed.");
        setSavingBooking(false);
        return;
      }

      if (data.emailSent) {
        showToast(
          `Booking updated & email notification sent to ${data.studentEmail}`
        );
      } else {
        showToast("Booking updated successfully.");
      }

      setActiveBooking(null);
      await fetchAll();
    } catch {
      showToast("Network error updating booking.");
    } finally {
      setSavingBooking(false);
    }
  };

  const handleCreateSlots = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreatingSlot(true);
    try {
      const res = await fetch("/api/admin/slots", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: slotMode,
          mentorName: slotMentor,
          date: slotDate,
          startTime: slotStart,
          endTime: slotEnd,
          daysOfWeek: recurringDays,
          weeks: recurringWeeks,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to create slot.");
      } else {
        showToast(`Created/activated ${data.createdCount} availability slot(s).`);
        await fetchAll();
      }
    } finally {
      setCreatingSlot(false);
    }
  };

  const handleToggleBlockSlot = async (slot: SlotRecord) => {
    const res = await fetch("/api/admin/slots", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: slot.id, isBlocked: !slot.isBlocked }),
    });
    if (res.ok) {
      showToast(
        slot.isBlocked ? "Slot unblocked & visible to students." : "Slot blocked."
      );
      await fetchAll();
    }
  };

  const handleDeleteSlot = async (id: string) => {
    const res = await fetch(`/api/admin/slots?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "Could not delete slot.");
    } else {
      showToast("Slot deleted.");
      await fetchAll();
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ whatsappGroupLink: whatsappLink }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to save settings.");
      } else {
        showToast("WhatsApp Group Invite Link published across the platform.");
      }
    } finally {
      setSavingSettings(false);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddingAdmin(true);
    try {
      const res = await fetch("/api/admin/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: newAdminName,
          email: newAdminEmail,
          password: newAdminPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Failed to add admin.");
      } else {
        showToast(`Admin access granted to ${data.admin.email}.`);
        setNewAdminName("");
        setNewAdminEmail("");
        setNewAdminPassword("");
        await fetchAll();
      }
    } finally {
      setAddingAdmin(false);
    }
  };

  const handleRemoveAdmin = async (id: string) => {
    const res = await fetch(`/api/admin/admins?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || "Could not remove admin.");
    } else {
      showToast("Admin removed.");
      await fetchAll();
    }
  };

  const bookedScheduleByDate = useMemo(() => {
    const map = new Map<string, BookingRecord[]>();
    for (const b of bookings) {
      if (b.status === "Cancelled") continue;
      const arr = map.get(b.slot.date) ?? [];
      arr.push(b);
      map.set(b.slot.date, arr);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [bookings]);

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed right-5 bottom-5 z-50 flex items-center gap-3 border border-[#01FF01] bg-[#050505] px-5 py-3.5 font-mono text-xs text-white shadow-2xl">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#01FF01]" />
          <span>{toast}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-[var(--border-hairline)] pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <div className="font-mono text-xs uppercase tracking-widest text-[#01FF01]">
            [ADMIN CRM // SIGNED IN AS {adminName.toUpperCase()}]
          </div>
          <h1 className="mt-1 font-[family-name:var(--font-syne)] text-3xl sm:text-4xl font-extrabold uppercase">
            Mentorship Operations
          </h1>
        </div>

        <button
          type="button"
          onClick={fetchAll}
          className="inline-flex w-fit items-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2.5 font-mono text-xs uppercase tracking-wider hover:border-[#01FF01]"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh Live Data</span>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="grid grid-cols-2 gap-2 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1.5 sm:grid-cols-4">
        {[
          { id: "crm", label: "Student CRM Queue", icon: Users },
          { id: "schedule", label: "Booked Schedule", icon: Calendar },
          { id: "availability", label: "Availability Manager", icon: Clock },
          { id: "settings", label: "WhatsApp & Settings", icon: Settings },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as AdminTab)}
              className={`flex items-center justify-center gap-2 py-3 px-3 font-mono text-xs uppercase tracking-wider transition-colors ${
                tab === t.id
                  ? "bg-[#01FF01] font-bold text-[#0A0A0A]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span className="truncate">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: STUDENT CRM & CONSULTATION QUEUE */}
      {tab === "crm" && (
        <div className="space-y-6">
          {/* Metrics Overview */}
          <div className="grid grid-cols-2 gap-px bg-[var(--border-hairline)] border border-[var(--border-hairline)] lg:grid-cols-4">
            {[
              { label: "Total Students Registered", val: metrics.totalStudents },
              { label: "Upcoming Consultations", val: metrics.upcoming },
              { label: "Pending Reviews", val: metrics.pending },
              { label: "Completed Sessions", val: metrics.completed },
            ].map((m) => (
              <div key={m.label} className="bg-[var(--bg-surface)] p-5">
                <div className="font-mono text-[11px] uppercase tracking-widest text-[var(--text-muted)]">
                  {m.label}
                </div>
                <div className="mt-2 font-[family-name:var(--font-syne)] text-4xl font-extrabold text-[#01FF01]">
                  {m.val}
                </div>
              </div>
            ))}
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-3 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center gap-2 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)] mr-2">
              <Filter className="h-3.5 w-3.5 text-[#01FF01]" />
              <span>Filters:</span>
            </div>

            <select
              value={filterStream}
              onChange={(e) => setFilterStream(e.target.value)}
              className="border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 font-mono text-xs outline-none focus:border-[#01FF01]"
            >
              <option value="ALL">All Streams</option>
              <option value="Pre-Med">Pre-Med</option>
              <option value="CompSci">CompSci</option>
              <option value="Pre-Engg">Pre-Engg</option>
            </select>

            <select
              value={filterClass}
              onChange={(e) => setFilterClass(e.target.value)}
              className="border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 font-mono text-xs outline-none focus:border-[#01FF01]"
            >
              <option value="ALL">All Classes</option>
              <option value="9th">9th Class</option>
              <option value="10th">10th Class</option>
              <option value="11th">11th Class</option>
              <option value="12th">12th Class</option>
            </select>

            <select
              value={filterMentor}
              onChange={(e) => setFilterMentor(e.target.value)}
              className="border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 font-mono text-xs outline-none focus:border-[#01FF01]"
            >
              <option value="ALL">All Mentors</option>
              <option value="Hamza Ali">Hamza Ali</option>
              <option value="Aleena Mohsin">Aleena Mohsin</option>
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2 font-mono text-xs outline-none focus:border-[#01FF01]"
            >
              <option value="ALL">All Statuses</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {/* CRM Table */}
          <div className="overflow-x-auto border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-primary)] font-mono text-[11px] uppercase tracking-widest text-[var(--text-muted)]">
                  <th className="p-4">ID</th>
                  <th className="p-4">Student</th>
                  <th className="p-4">Class / Stream</th>
                  <th className="p-4">Score</th>
                  <th className="p-4">Mentor</th>
                  <th className="p-4">Date &amp; Time</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-hairline)] text-sm">
                {filteredBookings.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      className="p-10 text-center font-mono text-xs text-[var(--text-muted)]"
                    >
                      No bookings match the selected filters.
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((b) => (
                    <tr
                      key={b.id}
                      onClick={() => openDossier(b)}
                      className="cursor-pointer transition-colors hover:bg-[var(--bg-primary)]"
                    >
                      <td className="p-4 font-mono text-xs font-bold text-[#01FF01]">
                        {b.trackingCode}
                      </td>
                      <td className="p-4">
                        <div className="font-semibold">{b.student.fullName}</div>
                        <div className="font-mono text-xs text-[var(--text-muted)]">
                          {b.student.email}
                        </div>
                      </td>
                      <td className="p-4 font-mono text-xs">
                        {b.studentClass} • {b.stream}
                      </td>
                      <td className="p-4 font-mono text-xs font-bold">
                        {b.percentageObtained}%
                      </td>
                      <td className="p-4 text-xs font-medium">{b.mentorName}</td>
                      <td className="p-4 font-mono text-xs">
                        <div>{b.slot.date}</div>
                        <div className="text-[var(--text-muted)]">
                          {b.slot.startTime}
                        </div>
                      </td>
                      <td className="p-4">
                        <span
                          className={`inline-block px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider ${
                            b.status === "Confirmed" || b.status === "Completed"
                              ? "bg-[#01FF01] text-[#0A0A0A]"
                              : b.status === "Cancelled"
                              ? "border border-red-500/60 text-red-400"
                              : b.status === "Rescheduled"
                              ? "border border-amber-400/60 text-amber-300"
                              : "border border-[var(--border-hairline)]"
                          }`}
                        >
                          {b.status}
                        </span>
                      </td>
                      <td className="p-4 text-right font-mono text-xs text-[#01FF01]">
                        Manage →
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ADMIN SCHEDULE & BOOKED CALENDAR VIEW */}
      {tab === "schedule" && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
            <div>
              <h2 className="font-[family-name:var(--font-syne)] text-xl font-bold uppercase">
                Master Booked Schedule
              </h2>
              <p className="font-mono text-xs text-[var(--text-muted)]">
                Color-coded by Mentor for quick call inspection.
              </p>
            </div>
            <div className="flex items-center gap-4 font-mono text-xs">
              <span className="inline-flex items-center gap-2">
                <span className="h-3 w-3 bg-[#01FF01]" /> Hamza Ali
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="h-3 w-3 bg-cyan-400" /> Aleena Mohsin
              </span>
            </div>
          </div>

          {bookedScheduleByDate.length === 0 ? (
            <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-12 text-center font-mono text-xs text-[var(--text-muted)]">
              No active student bookings on the schedule yet.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {bookedScheduleByDate.map(([dateStr, items]) => (
                <div
                  key={dateStr}
                  className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3 font-mono text-xs font-bold uppercase">
                    <span>{dateStr}</span>
                    <span className="text-[#01FF01]">
                      {items.length} SESSION{items.length > 1 ? "S" : ""}
                    </span>
                  </div>
                  <div className="space-y-2.5">
                    {items.map((b) => {
                      const isHamza = b.mentorName === "Hamza Ali";
                      return (
                        <div
                          key={b.id}
                          onClick={() => openDossier(b)}
                          className={`cursor-pointer border-l-4 bg-[var(--bg-primary)] p-3.5 transition-colors hover:bg-[var(--bg-surface)] ${
                            isHamza ? "border-l-[#01FF01]" : "border-l-cyan-400"
                          }`}
                        >
                          <div className="flex items-center justify-between font-mono text-xs">
                            <span className="font-bold">
                              {b.slot.startTime} — {b.slot.endTime}
                            </span>
                            <span className="text-[var(--text-muted)]">
                              {b.status}
                            </span>
                          </div>
                          <div className="mt-1 text-sm font-semibold">
                            {b.student.fullName} ({b.studentClass} • {b.stream})
                          </div>
                          <div className="mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                            Mentor: {b.mentorName}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: AVAILABILITY SLOT MANAGER */}
      {tab === "availability" && (
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Create Slots Form */}
          <form
            onSubmit={handleCreateSlots}
            className="lg:col-span-5 space-y-5 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 h-fit"
          >
            <div className="border-b border-[var(--border-hairline)] pb-3">
              <div className="font-mono text-xs uppercase tracking-widest text-[#01FF01]">
                [CREATE AVAILABILITY]
              </div>
              <h2 className="mt-1 font-[family-name:var(--font-syne)] text-xl font-bold uppercase">
                Add Mentor Slots
              </h2>
            </div>

            <div className="grid grid-cols-2 border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-1">
              <button
                type="button"
                onClick={() => setSlotMode("single")}
                className={`py-2 font-mono text-xs uppercase ${
                  slotMode === "single"
                    ? "bg-[#01FF01] font-bold text-[#0A0A0A]"
                    : "text-[var(--text-muted)]"
                }`}
              >
                Single Date
              </button>
              <button
                type="button"
                onClick={() => setSlotMode("recurring")}
                className={`py-2 font-mono text-xs uppercase ${
                  slotMode === "recurring"
                    ? "bg-[#01FF01] font-bold text-[#0A0A0A]"
                    : "text-[var(--text-muted)]"
                }`}
              >
                Recurring Weekly
              </button>
            </div>

            <div className="space-y-2">
              <label className="block font-mono text-xs uppercase text-[var(--text-muted)]">
                Mentor
              </label>
              <select
                value={slotMentor}
                onChange={(e) => setSlotMentor(e.target.value)}
                className="w-full border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2.5 text-sm outline-none focus:border-[#01FF01]"
              >
                <option value="Hamza Ali">Hamza Ali</option>
                <option value="Aleena Mohsin">Aleena Mohsin</option>
              </select>
            </div>

            {slotMode === "single" ? (
              <div className="space-y-2">
                <label className="block font-mono text-xs uppercase text-[var(--text-muted)]">
                  Date
                </label>
                <input
                  type="date"
                  required
                  value={slotDate}
                  onChange={(e) => setSlotDate(e.target.value)}
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2.5 font-mono text-sm outline-none focus:border-[#01FF01]"
                />
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <label className="block font-mono text-xs uppercase text-[var(--text-muted)]">
                    Days of Week
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {WEEKDAYS.map((w) => {
                      const active = recurringDays.includes(w.day);
                      return (
                        <button
                          key={w.day}
                          type="button"
                          onClick={() =>
                            setRecurringDays((prev) =>
                              prev.includes(w.day)
                                ? prev.filter((d) => d !== w.day)
                                : [...prev, w.day]
                            )
                          }
                          className={`border px-2.5 py-1.5 font-mono text-xs ${
                            active
                              ? "border-[#01FF01] bg-[#01FF01] font-bold text-[#0A0A0A]"
                              : "border-[var(--border-hairline)] bg-[var(--bg-primary)]"
                          }`}
                        >
                          {w.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="block font-mono text-xs uppercase text-[var(--text-muted)]">
                    Repeat for Weeks
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={recurringWeeks}
                    onChange={(e) => setRecurringWeeks(Number(e.target.value))}
                    className="w-full border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2.5 font-mono text-sm outline-none focus:border-[#01FF01]"
                  />
                </div>
              </>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label className="block font-mono text-xs uppercase text-[var(--text-muted)]">
                  Start Time
                </label>
                <input
                  type="text"
                  required
                  value={slotStart}
                  onChange={(e) => setSlotStart(e.target.value)}
                  placeholder="05:00 PM AST"
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2.5 font-mono text-xs outline-none focus:border-[#01FF01]"
                />
              </div>
              <div className="space-y-2">
                <label className="block font-mono text-xs uppercase text-[var(--text-muted)]">
                  End Time
                </label>
                <input
                  type="text"
                  required
                  value={slotEnd}
                  onChange={(e) => setSlotEnd(e.target.value)}
                  placeholder="05:30 PM AST"
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2.5 font-mono text-xs outline-none focus:border-[#01FF01]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={creatingSlot}
              className="flex w-full items-center justify-center gap-2 bg-[#01FF01] py-3.5 font-mono text-xs font-bold uppercase tracking-widest text-[#0A0A0A] hover:opacity-90 disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              <span>{creatingSlot ? "PUBLISHING..." : "PUBLISH SLOTS"}</span>
            </button>
          </form>

          {/* Existing Slots List */}
          <div className="lg:col-span-7 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] pb-3">
              <h2 className="font-[family-name:var(--font-syne)] text-xl font-bold uppercase">
                All Slots ({slots.length})
              </h2>
              <span className="font-mono text-xs text-[var(--text-muted)]">
                Block or remove unbooked slots
              </span>
            </div>

            <div className="max-h-[540px] space-y-2 overflow-y-auto pr-1">
              {slots.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-3 border border-[var(--border-hairline)] bg-[var(--bg-primary)] p-3.5"
                >
                  <div>
                    <div className="font-mono text-xs font-bold">
                      {s.date} • {s.startTime} — {s.endTime}
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] text-[var(--text-muted)]">
                      {s.mentorName}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {s.isBooked ? (
                      <span className="inline-flex items-center gap-1 bg-[#01FF01]/15 px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-[#01FF01]">
                        <Lock className="h-3 w-3" /> Booked
                      </span>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => handleToggleBlockSlot(s)}
                          className={`border px-2.5 py-1 font-mono text-[10px] uppercase ${
                            s.isBlocked
                              ? "border-amber-400/60 bg-amber-400/10 text-amber-300"
                              : "border-[var(--border-hairline)] hover:border-[#01FF01]"
                          }`}
                        >
                          {s.isBlocked ? "Blocked (Unblock)" : "Block"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSlot(s.id)}
                          aria-label="Delete slot"
                          className="border border-[var(--border-hairline)] p-1.5 text-[var(--text-muted)] hover:border-red-500 hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: COMMUNITY & SYSTEM SETTINGS */}
      {tab === "settings" && (
        <div className="grid gap-8 lg:grid-cols-12">
          {/* WhatsApp Link Manager */}
          <div className="lg:col-span-6 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-6 h-fit">
            <div className="border-b border-[var(--border-hairline)] pb-4">
              <div className="font-mono text-xs uppercase tracking-widest text-[#01FF01]">
                [PLATFORM_SETTINGS // LIVE SYNC]
              </div>
              <h2 className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-bold uppercase">
                WhatsApp Group Invite Link Manager
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Updating this URL immediately updates the post-booking confirmation
                ticket and every student&apos;s Dashboard across the platform.
              </p>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div className="space-y-2">
                <label className="block font-mono text-xs uppercase text-[var(--text-muted)]">
                  Official PSM Alumni WhatsApp Group URL
                </label>
                <div className="flex items-center border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3">
                  <Link2 className="h-4 w-4 text-[#01FF01] mr-2 shrink-0" />
                  <input
                    type="url"
                    required
                    value={whatsappLink}
                    onChange={(e) => setWhatsappLink(e.target.value)}
                    placeholder="https://chat.whatsapp.com/..."
                    className="w-full bg-transparent py-3 font-mono text-sm outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="inline-flex items-center gap-2 bg-[#01FF01] px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-widest text-[#0A0A0A] hover:opacity-90 disabled:opacity-50"
              >
                <span>{savingSettings ? "SAVING..." : "SAVE & PUBLISH"}</span>
              </button>
            </form>
          </div>

          {/* Admin Team & Access Manager */}
          <div className="lg:col-span-6 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 sm:p-8 space-y-6">
            <div className="border-b border-[var(--border-hairline)] pb-4">
              <div className="font-mono text-xs uppercase tracking-widest text-[#01FF01]">
                [ADMIN_ACCESS // TEAM CONTROL]
              </div>
              <h2 className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-bold uppercase">
                Add &amp; Manage Admins
              </h2>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Grant Admin CRM access to a new email and password (or update an
                existing user&apos;s admin password).
              </p>
            </div>

            <form onSubmit={handleAddAdmin} className="space-y-4">
              <div className="space-y-2">
                <label className="block font-mono text-xs uppercase text-[var(--text-muted)]">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={newAdminName}
                  onChange={(e) => setNewAdminName(e.target.value)}
                  placeholder="e.g., Aleena Mohsin"
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2.5 text-sm outline-none focus:border-[#01FF01]"
                />
              </div>

              <div className="space-y-2">
                <label className="block font-mono text-xs uppercase text-[var(--text-muted)]">
                  Admin Email *
                </label>
                <input
                  type="email"
                  required
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  placeholder="admin@example.com"
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2.5 text-sm outline-none focus:border-[#01FF01]"
                />
              </div>

              <div className="space-y-2">
                <label className="block font-mono text-xs uppercase text-[var(--text-muted)]">
                  Admin Password (min 8 chars) *
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newAdminPassword}
                  onChange={(e) => setNewAdminPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3 py-2.5 text-sm outline-none focus:border-[#01FF01]"
                />
              </div>

              <button
                type="submit"
                disabled={addingAdmin}
                className="inline-flex items-center gap-2 bg-[#01FF01] px-6 py-3.5 font-mono text-xs font-bold uppercase tracking-widest text-[#0A0A0A] hover:opacity-90 disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                <span>{addingAdmin ? "ADDING ADMIN..." : "ADD / UPDATE ADMIN"}</span>
              </button>
            </form>

            <div className="border-t border-[var(--border-hairline)] pt-4 space-y-2">
              <div className="font-mono text-[11px] uppercase tracking-widest text-[var(--text-muted)]">
                ACTIVE ADMINS ({admins.length})
              </div>
              <div className="space-y-2">
                {admins.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center justify-between border border-[var(--border-hairline)] bg-[var(--bg-primary)] px-3.5 py-2.5"
                  >
                    <div>
                      <div className="text-sm font-semibold">{a.fullName}</div>
                      <div className="font-mono text-xs text-[var(--text-muted)]">
                        {a.email}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveAdmin(a.id)}
                      aria-label="Remove admin"
                      className="border border-[var(--border-hairline)] p-1.5 text-[var(--text-muted)] hover:border-red-500 hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* STUDENT DOSSIER DRAWER / MODAL */}
      {activeBooking && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs">
          <div className="h-full w-full max-w-xl overflow-y-auto border-l border-[var(--border-hairline)] bg-[var(--bg-primary)] p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between border-b border-[var(--border-hairline)] pb-4">
              <div>
                <div className="font-mono text-xs font-bold uppercase tracking-widest text-[#01FF01]">
                  STUDENT DOSSIER // {activeBooking.trackingCode}
                </div>
                <h2 className="mt-1 font-[family-name:var(--font-syne)] text-2xl font-extrabold uppercase">
                  {activeBooking.student.fullName}
                </h2>
                <p className="font-mono text-xs text-[var(--text-muted)]">
                  {activeBooking.student.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveBooking(null)}
                className="border border-[var(--border-hairline)] p-2 hover:border-[#01FF01]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Academic Details */}
            <div className="grid grid-cols-2 gap-3 font-mono text-xs">
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
                <div className="text-[10px] text-[var(--text-muted)]">CLASS</div>
                <div className="mt-1 font-bold">{activeBooking.studentClass}</div>
              </div>
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
                <div className="text-[10px] text-[var(--text-muted)]">STREAM</div>
                <div className="mt-1 font-bold">{activeBooking.stream}</div>
              </div>
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
                <div className="text-[10px] text-[var(--text-muted)]">
                  PERCENTAGE
                </div>
                <div className="mt-1 font-bold text-[#01FF01]">
                  {activeBooking.percentageObtained}%
                </div>
              </div>
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3.5">
                <div className="text-[10px] text-[var(--text-muted)]">
                  TARGET REGION
                </div>
                <div className="mt-1 font-bold">{activeBooking.targetRegion}</div>
              </div>
            </div>

            {activeBooking.notes && (
              <div className="border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4">
                <div className="font-mono text-[10px] uppercase text-[var(--text-muted)] mb-1">
                  STUDENT NOTES / QUESTIONS
                </div>
                <p className="text-sm">{activeBooking.notes}</p>
              </div>
            )}

            {/* Direct WhatsApp Link */}
            <a
              href={`https://wa.me/${activeBooking.whatsappNumber.replace(
                /[^0-9]/g,
                ""
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between border border-[#01FF01] bg-[#01FF01]/10 px-4 py-3 font-mono text-xs font-bold text-[#01FF01] hover:bg-[#01FF01]/20"
            >
              <span className="inline-flex items-center gap-2">
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp ({activeBooking.whatsappNumber})
              </span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>

            {/* Admin Actions */}
            <div className="space-y-4 border-t border-[var(--border-hairline)] pt-5">
              <div className="space-y-2">
                <label className="block font-mono text-xs uppercase text-[var(--text-muted)]">
                  Update Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2.5 font-mono text-xs outline-none focus:border-[#01FF01]"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 font-mono text-xs uppercase text-[var(--text-muted)]">
                  <Video className="h-3.5 w-3.5 text-[#01FF01]" />
                  <span>Google Meet / Zoom Link</span>
                </label>
                <input
                  type="url"
                  value={editMeetingLink}
                  onChange={(e) => setEditMeetingLink(e.target.value)}
                  placeholder="https://meet.google.com/xxx-xxxx-xxx"
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2.5 font-mono text-xs outline-none focus:border-[#01FF01]"
                />
              </div>

              <div className="space-y-2">
                <label className="block font-mono text-xs uppercase text-[var(--text-muted)]">
                  Reschedule Date &amp; Time (Current: {activeBooking.slot.date} •{" "}
                  {activeBooking.slot.startTime})
                </label>
                <select
                  value={rescheduleSlotId}
                  onChange={(e) => setRescheduleSlotId(e.target.value)}
                  className="w-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2.5 font-mono text-xs outline-none focus:border-[#01FF01]"
                >
                  <option value="">Keep current slot</option>
                  {openAvailableSlotsForReschedule.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.date} • {s.startTime} ({s.mentorName})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2 border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 font-mono text-[11px] text-[var(--text-muted)]">
                <ShieldAlert className="h-4 w-4 shrink-0 text-[#01FF01]" />
                <span>
                  Saving a Confirmed status, Reschedule, or Meeting Link
                  automatically sends a transactional email to{" "}
                  {activeBooking.student.email}.
                </span>
              </div>

              <button
                type="button"
                disabled={savingBooking}
                onClick={handleSaveBooking}
                className="w-full bg-[#01FF01] py-3.5 font-mono text-xs font-bold uppercase tracking-widest text-[#0A0A0A] hover:opacity-90 disabled:opacity-50"
              >
                {savingBooking ? "SAVING & SENDING EMAIL..." : "SAVE CHANGES & NOTIFY STUDENT"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
