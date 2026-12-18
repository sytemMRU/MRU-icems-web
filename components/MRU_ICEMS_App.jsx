"use client";

import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Lock,
  Unlock,
  TrendingUp,
  Wallet,
  Building2,
  FileText,
  PlusCircle,
  Trash2,
} from "lucide-react";

const DIRECTOR_PIN = "020296";
const OPS_PIN = "020295";

export default function MRU_ICEMS_App() {
  // Default langsung ke Portal Klien agar aman saat link dibuka klien
  const [role, setRole] = useState("client"); // client | director | ops
  const [unlockedDirector, setUnlockedDirector] = useState(false);
  const [unlockedOps, setUnlockedOps] = useState(false);
  const [pinModal, setPinModal] = useState(null); // null | "director" | "ops"
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");

  // Data Proyek Utama (Pembangunan Kios Donat Mooi Jombang)
  const [projectData, setProjectData] = useState({
    name: "Pembangunan Kios Donat Mooi Jombang",
    location: "Kabupaten Jombang, Jawa Timur",
    code: "PRJ-2026-002",
    rabAccClient: 86272000,
    rapInternal: 69000000,
    progressTarget: 0,
    progressActual: 0,
    status: "Persiapan / Menunggu Termin I (DP 40% - Rp34.508.800)",
  });

  // Catatan Pengeluaran (Belanja Material & Gaji Tukang) - Tersimpan di Browser
  const [expenses, setExpenses] = useState([]);
  const [expDesc, setExpDesc] = useState("");
  const [expCategory, setExpCategory] = useState("Material");
  const [expAmount, setExpAmount] = useState("");

  // Antrean Persetujuan PO
  const [approvals, setApprovals] = useState([
    {
      id: "PO-2026-0016",
      project: "Pembangunan Kios Donat Mooi - Jombang",
      item: "Rolling Shutter One Sheet Perforated (14,5 m²) & Lisplank ACP + Branding",
      amount: 20500000,
      rapRemaining: 21000000,
      status: "pending",
    },
    {
      id: "PO-2026-0017",
      project: "Pembangunan Kios Donat Mooi - Jombang",
      item: "Rangka Atap Baja Ringan C75 + Genteng & Plafon Gypsum (14,5 m²)",
      amount: 8900000,
      rapRemaining: 8500000,
      status: "pending",
    },
  ]);

  // Load data tersimpan dari HP/browser saat pertama kali dibuka
  useEffect(() => {
    try {
      const savedExp = localStorage.getItem("mru_expenses_v1");
      if (savedExp) setExpenses(JSON.parse(savedExp));
    } catch (e) {
      // Abaikan jika localStorage tidak tersedia
    }
  }, []);

  // Simpan otomatis ke HP/browser setiap kali pengeluaran berubah
  useEffect(() => {
    try {
      localStorage.setItem("mru_expenses_v1", JSON.stringify(expenses));
    } catch (e) {
      // Abaikan
    }
  }, [expenses]);

  const totalSpent = expenses.reduce((sum, item) => sum + item.amount, 0);
  const rapRemaining = projectData.rapInternal - totalSpent;
  const estMargin = projectData.rabAccClient - projectData.rapInternal;

  const formatRp = (num) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(num);

  const handleSelectRole = (targetRole) => {
    if (targetRole === "client") {
      setRole("client");
      return;
    }
    if (targetRole === "director" && !unlockedDirector) {
      setPinModal("director");
      setPinInput("");
      setPinError("");
      return;
    }
    if (targetRole === "ops" && !unlockedOps) {
      setPinModal("ops");
      setPinInput("");
      setPinError("");
      return;
    }
    setRole(targetRole);
  };

  const handleVerifyPin = (e) => {
    e.preventDefault();
    if (pinModal === "director") {
      if (pinInput === DIRECTOR_PIN) {
        setUnlockedDirector(true);
        setRole("director");
        setPinModal(null);
      } else {
        setPinError("PIN Direktur salah.");
      }
    } else if (pinModal === "ops") {
      if (pinInput === OPS_PIN || pinInput === DIRECTOR_PIN) {
        setUnlockedOps(true);
        setRole("ops");
        setPinModal(null);
      } else {
        setPinError("PIN Admin/Lapangan salah.");
      }
    }
  };

  const handleLockAll = () => {
    setUnlockedDirector(false);
    setUnlockedOps(false);
    setRole("client");
  };

  const handleAddExpense = (e) => {
    e.preventDefault();
    const val = Number(expAmount);
    if (!expDesc.trim() || !val || val <= 0) return;
    const newItem = {
      id: Date.now(),
      date: new Date().toLocaleDateString("id-ID"),
      category: expCategory,
      desc: expDesc.trim(),
      amount: val,
    };
    setExpenses((prev) => [newItem, ...prev]);
    setExpDesc("");
    setExpAmount("");
  };

  const handleDeleteExpense = (id) => {
    setExpenses((prev) => prev.filter((item) => item.id !== id));
  };

  const handleApproval = (id, decision) => {
    setApprovals((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: decision } : a))
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-12">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-slate-900 text-white shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="bg-amber-500 text-slate-950 p-2 rounded-lg">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-base leading-tight">MRU ICEMS</h1>
              <p className="text-[11px] text-slate-300">
                CV Millati Rekayasa Utama — Mojokerto
              </p>
            </div>
          </div>

          {/* Role Switcher */}
          <div className="flex flex-wrap items-center gap-1 bg-slate-800 p-1 rounded-lg text-xs font-medium">
            <button
              onClick={() => handleSelectRole("director")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition ${
                role === "director"
                  ? "bg-amber-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              {unlockedDirector ? (
                <Unlock className="w-3.5 h-3.5" />
              ) : (
                <Lock className="w-3.5 h-3.5" />
              )}
              Direktur
            </button>
            <button
              onClick={() => handleSelectRole("ops")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition ${
                role === "ops"
                  ? "bg-amber-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              {unlockedOps ? (
                <Unlock className="w-3.5 h-3.5" />
              ) : (
                <Lock className="w-3.5 h-3.5" />
              )}
              Admin / Lapangan
            </button>
            <button
              onClick={() => handleSelectRole("client")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition ${
                role === "client"
                  ? "bg-emerald-500 text-white"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Portal Klien
            </button>
            {(unlockedDirector || unlockedOps) && (
              <button
                onClick={handleLockAll}
                className="px-2.5 py-1.5 rounded-md bg-rose-600/80 hover:bg-rose-600 text-white text-[11px]"
                title="Kunci kembali akses internal"
              >
                Kunci
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Modal PIN */}
      {pinModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xs w-full p-6 shadow-xl space-y-4">
            <div className="text-center space-y-1">
              <div className="mx-auto w-10 h-10 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center">
                <Lock className="w-5 h-5" />
              </div>
              <h2 className="font-bold text-slate-900">
                Masukkan PIN {pinModal === "director" ? "Direktur" : "Admin / Lapangan"}
              </h2>
              <p className="text-xs text-slate-500">
                Area internal dilindungi agar data RAP tetap rahasia.
              </p>
            </div>
            <form onSubmit={handleVerifyPin} className="space-y-3">
              <input
                type="password"
                inputMode="numeric"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Ketik PIN..."
                className="w-full text-center tracking-widest text-lg border border-slate-300 rounded-lg py-2 focus:outline-none focus:ring-2 focus:ring-amber-500"
                autoFocus
              />
              {pinError && (
                <p className="text-xs text-rose-600 text-center font-medium">
                  {pinError}
                </p>
              )}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPinModal(null)}
                  className="flex-1 py-2 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold"
                >
                  Buka Akses
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 mt-6 space-y-6">
        {/* ================= DIRECTOR VIEW ================= */}
        {role === "director" && (
          <>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-sm text-amber-900">
                <span className="font-semibold">Mode Kendali Direktur:</span>{" "}
                RAB (ACC Klien) dan RAP (Internal) terpisah. Setiap catatan
                belanja & gaji tukang di tab Admin otomatis memotong sisa RAP.
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                <p className="text-xs text-slate-500 font-medium flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-emerald-600" />
                  RAB Kontrak (ACC Klien)
                </p>
                <p className="text-xl font-bold text-slate-900 mt-1">
                  {formatRp(projectData.rabAccClient)}
                </p>
                <p className="text-[11px] text-emerald-600 mt-1">
                  Tampil di Portal Klien
                </p>
              </div>

              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                <p className="text-xs text-slate-500 font-medium flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-rose-600" />
                  RAP Internal (Rahasia)
                </p>
                <p className="text-xl font-bold text-slate-900 mt-1">
                  {formatRp(projectData.rapInternal)}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Sisa RAP: {formatRp(rapRemaining)}
                </p>
              </div>

              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                <p className="text-xs text-slate-500 font-medium flex items-center gap-1">
                  <Wallet className="w-3.5 h-3.5 text-blue-600" />
                  Total Belanja & Gaji Tukang
                </p>
                <p className="text-xl font-bold text-slate-900 mt-1">
                  {formatRp(totalSpent)}
                </p>
                <p className="text-[11px] text-blue-600 mt-1">
                  Margin kotor rencana: {formatRp(estMargin)}
                </p>
              </div>

              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                <p className="text-xs text-slate-500 font-medium flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                  Progres vs Target
                </p>
                <p className="text-xl font-bold text-emerald-600 mt-1">
                  {projectData.progressActual}% / {projectData.progressTarget}%
                </p>
                <p className="text-[11px] text-emerald-700 mt-1">
                  {projectData.status}
                </p>
              </div>
            </div>

            {/* Antrean Persetujuan PO */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <h2 className="font-bold text-slate-900">
                  Antrean Persetujuan PO (1-Klik)
                </h2>
                <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-1 rounded-full font-medium">
                  Kontrol Anti Over-Budget
                </span>
              </div>
              <div className="divide-y divide-slate-100">
                {approvals.map((item) => {
                  const over = item.amount > item.rapRemaining;
                  return (
                    <div
                      key={item.id}
                      className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono bg-slate-100 px-2 py-0.5 rounded">
                            {item.id}
                          </span>
                          {over && (
                            <span className="text-xs bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full flex items-center gap-1 font-medium">
                              <AlertTriangle className="w-3 h-3" /> Melebihi RAP
                            </span>
                          )}
                        </div>
                        <h3 className="font-semibold text-sm text-slate-900">
                          {item.item}
                        </h3>
                        <p className="text-xs text-slate-500">
                          {item.project} • Nilai PO:{" "}
                          <span className="font-semibold text-slate-800">
                            {formatRp(item.amount)}
                          </span>{" "}
                          (Sisa RAP item: {formatRp(item.rapRemaining)})
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {item.status === "pending" ? (
                          <>
                            <button
                              onClick={() => handleApproval(item.id, "approved")}
                              className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Setuju
                            </button>
                            <button
                              onClick={() => handleApproval(item.id, "rejected")}
                              className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1"
                            >
                              <XCircle className="w-3.5 h-3.5" /> Tolak
                            </button>
                          </>
                        ) : (
                          <span
                            className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                              item.status === "approved"
                                ? "bg-emerald-100 text-emerald-700"
                                : "bg-rose-100 text-rose-700"
                            }`}
                          >
                            {item.status === "approved" ? "DISETUJUI" : "DITOLAK"}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </>
        )}

        {/* ================= ADMIN / LAPANGAN VIEW ================= */}
        {role === "ops" && (
          <div className="space-y-6">
            {/* Form Input Belanja & Gaji Tukang */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="font-bold text-slate-900">
                    Catat Belanja Material & Gaji Tukang
                  </h2>
                  <p className="text-xs text-slate-500">
                    Otomatis memotong Sisa RAP Internal & tersimpan di HP ini.
                  </p>
                </div>
                <div className="text-xs font-semibold bg-amber-50 border border-amber-200 text-amber-800 px-3 py-1.5 rounded-lg">
                  Sisa RAP: {formatRp(rapRemaining)}
                </div>
              </div>

              <form
                onSubmit={handleAddExpense}
                className="grid grid-cols-1 sm:grid-cols-12 gap-3"
              >
                <select
                  value={expCategory}
                  onChange={(e) => setExpCategory(e.target.value)}
                  className="sm:col-span-3 rounded-lg border border-slate-300 p-2.5 text-sm bg-white"
                >
                  <option value="Material">Belanja Material</option>
                  <option value="Gaji Tukang">Gaji / Kasbon Tukang</option>
                  <option value="Operasional">Operasional / Transport</option>
                </select>
                <input
                  type="text"
                  value={expDesc}
                  onChange={(e) => setExpDesc(e.target.value)}
                  placeholder="Keterangan (misal: Semen 10 zak / Gaji 3 tukang)"
                  className="sm:col-span-5 rounded-lg border border-slate-300 p-2.5 text-sm"
                />
                <input
                  type="number"
                  value={expAmount}
                  onChange={(e) => setExpAmount(e.target.value)}
                  placeholder="Nominal (Rp)"
                  className="sm:col-span-2 rounded-lg border border-slate-300 p-2.5 text-sm"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg py-2.5 text-sm font-semibold flex items-center justify-center gap-1.5"
                >
                  <PlusCircle className="w-4 h-4" /> Simpan
                </button>
              </form>

              {/* Riwayat Pengeluaran */}
              <div className="border-t border-slate-100 pt-4">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                  Riwayat Pengeluaran Tercatat ({expenses.length})
                </h3>
                {expenses.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">
                    Belum ada catatan belanja atau gaji tukang.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {expenses.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-200 text-sm"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                              {item.category}
                            </span>
                            <span className="text-xs text-slate-400">
                              {item.date}
                            </span>
                          </div>
                          <p className="font-medium text-slate-800 mt-0.5">
                            {item.desc}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-slate-900">
                            {formatRp(item.amount)}
                          </span>
                          <button
                            onClick={() => handleDeleteExpense(item.id)}
                            className="text-rose-500 hover:text-rose-700"
                            title="Hapus catatan"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= CLIENT PORTAL VIEW ================= */}
        {role === "client" && (
          <div className="space-y-5">
            <div className="bg-emerald-600 text-white rounded-2xl p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-xs uppercase tracking-wider bg-emerald-700 px-2.5 py-1 rounded-full font-semibold">
                    Portal Klien Resmi — Transparan & Aman
                  </span>
                  <h2 className="text-2xl font-bold mt-2">
                    {projectData.name}
                  </h2>
                  <p className="text-sm text-emerald-100">
                    {projectData.location} • Kode Proyek: {projectData.code}
                  </p>
                </div>
                <div className="bg-white/15 backdrop-blur rounded-xl p-4 text-left sm:text-right">
                  <p className="text-xs text-emerald-100">
                    Nilai RAB Kontrak (Sudah Di-ACC)
                  </p>
                  <p className="text-2xl font-bold">
                    {formatRp(projectData.rabAccClient)}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                <h3 className="font-bold text-slate-900 mb-3">
                  Progres Pekerjaan Saat Ini
                </h3>
                <div className="w-full bg-slate-100 rounded-full h-3.5 overflow-hidden">
                  <div
                    className="bg-emerald-500 h-3.5 rounded-full"
                    style={{ width: `${projectData.progressActual}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-slate-600 mt-2">
                  <span>Realisasi: {projectData.progressActual}%</span>
                  <span>Target: {projectData.progressTarget}%</span>
                </div>
                <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg p-3 mt-4">
                  Status: {projectData.status}. Seluruh pekerjaan sesuai
                  spesifikasi RAB Kontrak yang telah disetujui bersama.
                </p>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                <h3 className="font-bold text-slate-900 mb-3">
                  Skema Pembayaran Termin
                </h3>
                <ul className="space-y-2.5 text-sm">
                  <li className="flex justify-between border-b border-slate-100 pb-2">
                    <span className="text-slate-600">Termin I / DP (40%)</span>
                    <span className="font-semibold text-amber-600">
                      Rp 34.508.800
                    </span>
                  </li>
                  <li className="flex justify-between border-b border-slate-100 pb-2">
                    <span className="text-slate-600">Termin II (40%)</span>
                    <span className="font-semibold text-slate-600">
                      Rp 34.508.800
                    </span>
                  </li>
                  <li className="flex justify-between border-b border-slate-100 pb-2">
                    <span className="text-slate-600">Termin III (15%)</span>
                    <span className="font-semibold text-slate-400">
                      Rp 12.940.800 (BAST-1)
                    </span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-slate-600">Retensi (5%)</span>
                    <span className="font-semibold text-slate-400">
                      Rp 4.313.600 (14 hari)
                    </span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="bg-slate-100 border border-slate-200 rounded-xl p-4 text-xs text-slate-500 flex items-center gap-2">
              <Lock className="w-4 h-4 text-slate-400 shrink-0" />
              Portal Klien hanya menampilkan RAB Kontrak yang telah Anda ACC,
              progres terverifikasi, dan status termin. Data internal operasional
              perusahaan (RAP/belanja supplier) tidak pernah ditampilkan di sini.
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
