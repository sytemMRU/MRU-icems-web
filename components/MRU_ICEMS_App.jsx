"use client";

import React, { useState } from "react";
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Wifi,
  WifiOff,
  Camera,
  FileText,
  Lock,
  TrendingUp,
  Wallet,
  Building2,
} from "lucide-react";

export default function MRU_ICEMS_App() {
  const [role, setRole] = useState("director"); // director | ops | client
  const [offlineMode, setOfflineMode] = useState(false);
  const [offlineQueue, setOfflineQueue] = useState([]);
  const [reportText, setReportText] = useState("");
  const [purchaseAmount, setPurchaseAmount] = useState("");
  const [purchaseAlert, setPurchaseAlert] = useState(null);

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

  const projectData = {
    name: "Pembangunan Kios Donat Mooi Jombang",
    location: "Kabupaten Jombang, Jawa Timur",
    code: "PRJ-2026-002",
    rabAccClient: 86272000, // Grand Total RAB Penawaran di PDF
    rapInternal: 69000000,  // Contoh estimasi RAP internal 80% (silakan sesuaikan angka riil Anda)
    actualSpent: 0,         // Ubah sesuai pengeluaran aktual berjalan
    progressTarget: 0,      // Ubah sesuai target progres minggu berjalan (%)
    progressActual: 0,      // Ubah sesuai realisasi progres lapangan (%)
    status: "Persiapan / Menunggu Termin I (DP 40% - Rp34.508.800)",
  };


  const formatRp = (num) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(num);

  const handleApproval = (id, decision) => {
    setApprovals((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: decision } : a))
    );
  };

  const handleSendReport = (e) => {
    e.preventDefault();
    if (!reportText.trim()) return;
    const newEntry = {
      id: Date.now(),
      text: reportText,
      time: new Date().toLocaleTimeString("id-ID"),
      synced: !offlineMode,
    };
    setOfflineQueue((prev) => [newEntry, ...prev]);
    setReportText("");
  };

  const handleSyncOffline = () => {
    setOfflineMode(false);
    setOfflineQueue((prev) => prev.map((item) => ({ ...item, synced: true })));
  };

  const handleCheckBudget = (e) => {
    e.preventDefault();
    const val = Number(purchaseAmount);
    const rapLeft = projectData.rapInternal - projectData.actualSpent;
    if (!val || val <= 0) return;

    if (val > rapLeft) {
      setPurchaseAlert({
        type: "error",
        msg: `DIBLOKIR OTOMATIS: Nominal ${formatRp(val)} melebihi sisa RAP internal (${formatRp(rapLeft)}). Perlu persetujuan khusus Direktur.`,
      });
    } else if (val <= 500000) {
      setPurchaseAlert({
        type: "ok",
        msg: `JALUR KAS KECIL (≤ Rp500rb): Diizinkan. Wajib unggah foto nota asli untuk memotong RAP internal.`,
      });
    } else {
      setPurchaseAlert({
        type: "ok",
        msg: `JALUR FORMAL PO (> Rp500rb): Dalam batas RAP. Diteruskan ke antrean Approval 1-Klik Direktur.`,
      });
    }
  };

  const rapRemaining = projectData.rapInternal - projectData.actualSpent;
  const estMargin = projectData.rabAccClient - projectData.rapInternal;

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
          <div className="flex bg-slate-800 p-1 rounded-lg text-xs font-medium">
            <button
              onClick={() => setRole("director")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition ${
                role === "director"
                  ? "bg-amber-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              Direktur
            </button>
            <button
              onClick={() => setRole("ops")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition ${
                role === "ops"
                  ? "bg-amber-500 text-slate-950"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <ClipboardList className="w-3.5 h-3.5" />
              Admin / Lapangan
            </button>
            <button
              onClick={() => setRole("client")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md transition ${
                role === "client"
                  ? "bg-emerald-500 text-white"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Portal Klien
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 mt-6 space-y-6">
        {/* ================= DIRECTOR VIEW ================= */}
        {role === "director" && (
          <>
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-sm text-amber-900">
                <span className="font-semibold">Mode Kendali Direktur:</span>{" "}
                RAB (yang sudah di-ACC klien) dan RAP (dapur biaya internal)
                dipisahkan secara tegas. Margin perusahaan tidak pernah tampil
                di Portal Klien.
              </div>
            </div>

            {/* 4 Key Cards */}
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
                  Tampil transparan ke klien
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
                  Biaya Aktual & Estimasi Margin
                </p>
                <p className="text-xl font-bold text-slate-900 mt-1">
                  {formatRp(projectData.actualSpent)}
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

            {/* 1-Click Approval Queue */}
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
                            {item.status === "approved"
                              ? "DISETUJUI"
                              : "DITOLAK"}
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

        {/* ================= ADMIN / FIELD OPS VIEW ================= */}
        {role === "ops" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Offline Field Report */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-bold text-slate-900">
                    Laporan Harian Lapangan (2 Menit)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Siap digunakan di lokasi minim sinyal (Offline Queue)
                  </p>
                </div>
                <button
                  onClick={() =>
                    offlineMode
                      ? handleSyncOffline()
                      : setOfflineMode(true)
                  }
                  className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-semibold ${
                    offlineMode
                      ? "bg-rose-100 text-rose-700"
                      : "bg-emerald-100 text-emerald-700"
                  }`}
                >
                  {offlineMode ? (
                    <>
                      <WifiOff className="w-3.5 h-3.5" /> Mode Offline (Klik Sync)
                    </>
                  ) : (
                    <>
                      <Wifi className="w-3.5 h-3.5" /> Online
                    </>
                  )}
                </button>
              </div>

              <form onSubmit={handleSendReport} className="space-y-3">
                <textarea
                  value={reportText}
                  onChange={(e) => setReportText(e.target.value)}
                  placeholder="Contoh: 4 tukang aktif. Pemasangan keramik area ruang tamu selesai 18 m². Kendala: tidak ada."
                  rows={3}
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="submit"
                    className="flex-1 bg-slate-900 hover:bg-slate-800 text-white py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2"
                  >
                    <Camera className="w-4 h-4" /> Simpan & Kirim Laporan
                  </button>
                </div>
              </form>

              <div className="space-y-2 pt-2">
                {offlineQueue.map((q) => (
                  <div
                    key={q.id}
                    className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs flex justify-between gap-3"
                  >
                    <div>
                      <p className="font-medium text-slate-800">{q.text}</p>
                      <p className="text-slate-400 mt-1">{q.time} WIB</p>
                    </div>
                    <span
                      className={`h-fit px-2 py-0.5 rounded-full font-semibold ${
                        q.synced
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {q.synced ? "Terkirim" : "Antre Offline"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Budget Blocker Simulator */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
              <div>
                <h2 className="font-bold text-slate-900">
                  Uji Kontrol Belanja vs RAP Internal
                </h2>
                <p className="text-xs text-slate-500">
                  Sisa RAP internal saat ini:{" "}
                  <span className="font-bold text-slate-800">
                    {formatRp(rapRemaining)}
                  </span>
                </p>
              </div>

              <form onSubmit={handleCheckBudget} className="space-y-3">
                <div>
                  <label className="text-xs font-medium text-slate-700">
                    Masukkan Nominal Pengajuan Belanja (Rp)
                  </label>
                  <input
                    type="number"
                    value={purchaseAmount}
                    onChange={(e) => setPurchaseAmount(e.target.value)}
                    placeholder="Contoh: 350000 atau 80000000"
                    className="mt-1 w-full rounded-lg border border-slate-300 p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full bg-amber-500 hover:bg-amber-600 text-slate-950 py-2.5 rounded-lg text-sm font-bold"
                >
                  Cek Jalur & Validasi RAP
                </button>
              </form>

              {purchaseAlert && (
                <div
                  className={`p-3.5 rounded-lg text-xs font-medium border ${
                    purchaseAlert.type === "error"
                      ? "bg-rose-50 border-rose-200 text-rose-800"
                      : "bg-emerald-50 border-emerald-200 text-emerald-800"
                  }`}
                >
                  {purchaseAlert.msg}
                </div>
              )}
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
                    <span className="text-slate-600">DP Awal (40%)</span>
                    <span className="font-semibold text-emerald-600">
                      Lunas
                    </span>
                  </li>
                  <li className="flex justify-between border-b border-slate-100 pb-2">
                    <span className="text-slate-600">Termin Kedua (40%)</span>
                    <span className="font-semibold text-amber-600">
                      Menunggu Progres 60%
                    </span>
                  </li>
                  <li className="flex justify-between border-b border-slate-100 pb-2">
                    <span className="text-slate-600">Termin Terakhir (15%)</span>
                    <span className="font-semibold text-slate-400">
                      Saat BAST
                    </span>
                  </li>
                  <li className="flex justify-between">
                    <span className="text-slate-600">Retensi Garansi (5%)</span>
                    <span className="font-semibold text-slate-400">
                      Setelah Masa Pemeliharaan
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
