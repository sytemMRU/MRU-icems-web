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
  Camera,
  Image as ImageIcon,
  Receipt,
  Printer,
  MessageCircle,
  Save,
} from "lucide-react";

const DIRECTOR_PIN = "020296";
const OPS_PIN = "020295";

const INITIAL_DIVISIONS = [
  { id: "I", name: "Pekerjaan Persiapan", budget: 3550000, weight: "4,11%" },
  {
    id: "II",
    name: "Pondasi & Struktur Beton Bertulang",
    budget: 12360000,
    weight: "14,33%",
  },
  {
    id: "III",
    name: "Dinding Bata Ringan (Hebel) & Meja Counter",
    budget: 11567000,
    weight: "13,41%",
  },
  { id: "IV", name: "Pekerjaan Atap & Plafon", budget: 10217500, weight: "11,84%" },
  {
    id: "V",
    name: "Lantai, Pintu & Pengecatan",
    budget: 10234000,
    weight: "11,86%",
  },
  { id: "VI", name: "Fasad & Keamanan", budget: 25150000, weight: "29,15%" },
  {
    id: "VII",
    name: "Interior Furniture, Kelistrikan & Ventilasi (MEP)",
    budget: 13193500,
    weight: "15,29%",
  },
];

export default function MRU_ICEMS_App() {
  const [role, setRole] = useState("client"); // client | director | ops
  const [unlockedDirector, setUnlockedDirector] = useState(false);
  const [unlockedOps, setUnlockedOps] = useState(false);
  const [pinModal, setPinModal] = useState(null);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");

  // Data Proyek Utama (Bisa diperbarui langsung dari tab Direktur/Admin)
  const [projectData, setProjectData] = useState({
    name: "Pembangunan Kios Donat Mooi Jombang",
    location: "Kabupaten Jombang, Jawa Timur",
    code: "PRJ-2026-002",
    rabAccClient: 86272000,
    rapInternal: 69000000, // Ganti dengan RAP riil Anda langsung dari menu Direktur
    progressTarget: 0,
    progressActual: 0,
    status: "Persiapan / Menunggu Termin I (DP 40% - Rp 34.508.800)",
    dpPaid: false,
  });

  // Form edit proyek sementara (di tab Direktur)
  const [editRap, setEditRap] = useState(69000000);
  const [editTarget, setEditTarget] = useState(0);
  const [editActual, setEditActual] = useState(0);
  const [editStatus, setEditStatus] = useState(
    "Persiapan / Menunggu Termin I (DP 40% - Rp 34.508.800)"
  );
  const [saveNotice, setSaveNotice] = useState("");

  // Catatan Pengeluaran + Bukti Nota Digital
  const [expenses, setExpenses] = useState([]);
  const [expCategory, setExpCategory] = useState("Material");
  const [expVendor, setExpVendor] = useState("");
  const [expDesc, setExpDesc] = useState("");
  const [expAmount, setExpAmount] = useState("");
  const [expReceipt, setExpReceipt] = useState(null);
  const [viewReceiptModal, setViewReceiptModal] = useState(null);

  // Galeri Foto Progres Lapangan Harian
  const [progressPhotos, setProgressPhotos] = useState([]);
  const [photoCaption, setPhotoCaption] = useState("");
  const [photoPreview, setPhotoPreview] = useState(null);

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

  // Load data tersimpan dari browser
  useEffect(() => {
    try {
      const savedProject = localStorage.getItem("mru_project_v2");
      if (savedProject) {
        const parsed = JSON.parse(savedProject);
        setProjectData(parsed);
        setEditRap(parsed.rapInternal);
        setEditTarget(parsed.progressTarget);
        setEditActual(parsed.progressActual);
        setEditStatus(parsed.status);
      }
      const savedExp = localStorage.getItem("mru_expenses_v2");
      if (savedExp) setExpenses(JSON.parse(savedExp));
      const savedPhotos = localStorage.getItem("mru_progress_photos_v2");
      if (savedPhotos) setProgressPhotos(JSON.parse(savedPhotos));
    } catch (e) {
      // Abaikan jika localStorage tidak tersedia
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("mru_project_v2", JSON.stringify(projectData));
    } catch (e) {}
  }, [projectData]);

  useEffect(() => {
    try {
      localStorage.setItem("mru_expenses_v2", JSON.stringify(expenses));
    } catch (e) {}
  }, [expenses]);

  useEffect(() => {
    try {
      localStorage.setItem(
        "mru_progress_photos_v2",
        JSON.stringify(progressPhotos)
      );
    } catch (e) {}
  }, [progressPhotos]);

  const totalSpent = expenses.reduce((sum, item) => sum + item.amount, 0);
  const rapRemaining = projectData.rapInternal - totalSpent;
  const estMargin = projectData.rabAccClient - projectData.rapInternal;

  const formatRp = (num) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(num || 0);

  const compressImage = (file, callback) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const maxWidth = 800;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        callback(canvas.toDataURL("image/jpeg", 0.72));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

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

  const handleSaveProjectSettings = (e) => {
    e.preventDefault();
    setProjectData((prev) => ({
      ...prev,
      rapInternal: Number(editRap) || prev.rapInternal,
      progressTarget: Math.min(100, Math.max(0, Number(editTarget) || 0)),
      progressActual: Math.min(100, Math.max(0, Number(editActual) || 0)),
      status: editStatus.trim() || prev.status,
    }));
    setSaveNotice("Perubahan berhasil disimpan & langsung aktif!");
    setTimeout(() => setSaveNotice(""), 3000);
  };

  const handleAddExpense = (e) => {
    e.preventDefault();
    const val = Number(expAmount);
    if (!expDesc.trim() || !val || val <= 0) return;
    const newItem = {
      id: Date.now(),
      date: new Date().toLocaleDateString("id-ID"),
      category: expCategory,
      vendor: expVendor.trim() || "-",
      desc: expDesc.trim(),
      amount: val,
      receiptUrl: expReceipt,
    };
    setExpenses((prev) => [newItem, ...prev]);
    setExpVendor("");
    setExpDesc("");
    setExpAmount("");
    setExpReceipt(null);
  };

  const handleDeleteExpense = (id) => {
    setExpenses((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddPhoto = (e) => {
    e.preventDefault();
    if (!photoPreview || !photoCaption.trim()) return;
    const newPhoto = {
      id: Date.now(),
      date: new Date().toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }),
      caption: photoCaption.trim(),
      imageUrl: photoPreview,
    };
    setProgressPhotos((prev) => [newPhoto, ...prev]);
    setPhotoCaption("");
    setPhotoPreview(null);
  };

  const handleDeletePhoto = (id) => {
    setProgressPhotos((prev) => prev.filter((item) => item.id !== id));
  };

  const handleApproval = (id, decision) => {
    setApprovals((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: decision } : a))
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-12">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-slate-900 text-white shadow-md print:hidden">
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
                Masukkan PIN{" "}
                {pinModal === "director" ? "Direktur" : "Admin / Lapangan"}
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

      {/* Modal Lihat Foto Nota */}
      {viewReceiptModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setViewReceiptModal(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-md w-full p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm text-slate-900">
                Bukti Nota / Kwitansi Digital
              </h3>
              <button
                onClick={() => setViewReceiptModal(null)}
                className="text-slate-500 hover:text-slate-800 text-xs font-bold"
              >
                Tutup ✕
              </button>
            </div>
            <img
              src={viewReceiptModal}
              alt="Bukti nota"
              className="w-full rounded-xl max-h-96 object-contain bg-slate-100"
            />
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
                Ubah nilai RAP Internal riil & progres proyek langsung di bawah
                tanpa perlu mengedit kode GitHub.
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
                <p className="text-[11px] text-emerald-700 mt-1 truncate">
                  {projectData.status}
                </p>
              </div>
            </div>

            {/* Panel Edit RAP & Progres Langsung */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
              <h2 className="font-bold text-slate-900 flex items-center gap-2">
                <Save className="w-4 h-4 text-amber-600" />
                Pengaturan RAP Riil & Update Progres Proyek
              </h2>
              <form
                onSubmit={handleSaveProjectSettings}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
              >
                <div>
                  <label className="text-xs font-semibold text-slate-600">
                    RAP Internal Riil (Rp)
                  </label>
                  <input
                    type="number"
                    value={editRap}
                    onChange={(e) => setEditRap(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">
                    Target Progres (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={editTarget}
                    onChange={(e) => setEditTarget(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">
                    Realisasi Progres (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={editActual}
                    onChange={(e) => setEditActual(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">
                    Status Proyek (Tampil ke Klien)
                  </label>
                  <input
                    type="text"
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
                  >
                    Simpan Pengaturan
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setProjectData((prev) => ({
                        ...prev,
                        dpPaid: !prev.dpPaid,
                      }))
                    }
                    className={`px-4 py-2 rounded-lg text-xs font-semibold border ${
                      projectData.dpPaid
                        ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                        : "bg-amber-50 border-amber-300 text-amber-700"
                    }`}
                  >
                    Status DP Termin I:{" "}
                    {projectData.dpPaid ? "LUNAS" : "Menunggu Pembayaran"} (Klik
                    Ubah)
                  </button>
                  {saveNotice && (
                    <span className="text-xs font-semibold text-emerald-600">
                      {saveNotice}
                    </span>
                  )}
                </div>
              </form>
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
            {/* Form Unggah Foto Progres Lapangan Harian */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
              <div>
                <h2 className="font-bold text-slate-900 flex items-center gap-2">
                  <Camera className="w-5 h-5 text-emerald-600" />
                  Unggah Foto Progres Lapangan (Tampil ke Klien)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Dokumentasi harian yang diunggah otomatis tampil di Portal
                  Klien.
                </p>
              </div>

              <form onSubmit={handleAddPhoto} className="space-y-3">
                <label className="flex items-center justify-center gap-2 border-2 border-dashed border-slate-300 rounded-xl p-4 cursor-pointer hover:bg-slate-50 transition text-sm text-slate-600">
                  <ImageIcon className="w-5 h-5 text-emerald-600" />
                  <span>
                    {photoPreview
                      ? "Foto terpilih (Ketuk untuk ganti)"
                      : "Pilih dari Galeri / Ambil Foto Kamera"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      compressImage(e.target.files?.[0], setPhotoPreview)
                    }
                    className="hidden"
                  />
                </label>

                {photoPreview && (
                  <div className="rounded-xl overflow-hidden border border-slate-200 max-h-60 flex justify-center bg-slate-100">
                    <img
                      src={photoPreview}
                      alt="Pratinjau progres"
                      className="max-h-60 object-contain"
                    />
                  </div>
                )}

                <input
                  type="text"
                  value={photoCaption}
                  onChange={(e) => setPhotoCaption(e.target.value)}
                  placeholder="Keterangan progres hari ini (misal: Pemasangan bata ringan & meja counter selesai 70%)"
                  className="w-full rounded-lg border border-slate-300 p-2.5 text-sm"
                />

                <button
                  type="submit"
                  disabled={!photoPreview || !photoCaption.trim()}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white text-sm font-semibold flex items-center justify-center gap-2"
                >
                  <PlusCircle className="w-4 h-4" /> Posting ke Portal Klien
                </button>
              </form>

              {progressPhotos.length > 0 && (
                <div className="border-t border-slate-100 pt-4">
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                    Foto Progres Terposting ({progressPhotos.length})
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {progressPhotos.map((p) => (
                      <div
                        key={p.id}
                        className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50"
                      >
                        <img
                          src={p.imageUrl}
                          alt={p.caption}
                          className="w-full h-40 object-cover"
                        />
                        <div className="p-3 flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[11px] text-slate-400">
                              {p.date}
                            </p>
                            <p className="text-xs font-medium text-slate-800 mt-0.5">
                              {p.caption}
                            </p>
                          </div>
                          <button
                            onClick={() => handleDeletePhoto(p.id)}
                            className="text-rose-500 hover:text-rose-700 shrink-0"
                            title="Hapus foto"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Form Input Belanja & Gaji Tukang + Bukti Nota */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h2 className="font-bold text-slate-900">
                    Catat Belanja Material & Gaji Tukang (Dengan Nota)
                  </h2>
                  <p className="text-xs text-slate-500">
                    Otomatis memotong Sisa RAP Internal & dilengkapi bukti
                    kwitansi digital.
                  </p>
                </div>
                <div className="text-xs font-semibold bg-amber-50 border border-amber-200 text-amber-800 px-3 py-1.5 rounded-lg">
                  Sisa RAP: {formatRp(rapRemaining)}
                </div>
              </div>

              <form onSubmit={handleAddExpense} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <select
                    value={expCategory}
                    onChange={(e) => setExpCategory(e.target.value)}
                    className="rounded-lg border border-slate-300 p-2.5 text-sm bg-white"
                  >
                    <option value="Material">Belanja Material</option>
                    <option value="Gaji Tukang">Gaji / Kasbon Tukang</option>
                    <option value="Operasional">Operasional / Transport</option>
                  </select>
                  <input
                    type="text"
                    value={expVendor}
                    onChange={(e) => setExpVendor(e.target.value)}
                    placeholder="Nama Toko / Tukang Penerima"
                    className="rounded-lg border border-slate-300 p-2.5 text-sm"
                  />
                  <input
                    type="text"
                    value={expDesc}
                    onChange={(e) => setExpDesc(e.target.value)}
                    placeholder="Rincian (misal: Semen 10 zak)"
                    className="rounded-lg border border-slate-300 p-2.5 text-sm"
                  />
                  <input
                    type="number"
                    value={expAmount}
                    onChange={(e) => setExpAmount(e.target.value)}
                    placeholder="Nominal (Rp)"
                    className="rounded-lg border border-slate-300 p-2.5 text-sm"
                  />
                </div>

                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                  <label className="flex-1 flex items-center justify-center gap-2 border border-dashed border-slate-300 rounded-lg px-4 py-2 cursor-pointer hover:bg-slate-50 text-xs text-slate-600">
                    <Receipt className="w-4 h-4 text-amber-600" />
                    <span>
                      {expReceipt
                        ? "Foto nota terlampir (Klik ganti)"
                        : "Lampirkan Foto Nota / Struk (Opsional)"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) =>
                        compressImage(e.target.files?.[0], setExpReceipt)
                      }
                      className="hidden"
                    />
                  </label>
                  <button
                    type="submit"
                    className="sm:w-44 bg-slate-900 hover:bg-slate-800 text-white rounded-lg py-2.5 text-sm font-semibold flex items-center justify-center gap-1.5"
                  >
                    <PlusCircle className="w-4 h-4" /> Simpan Catatan
                  </button>
                </div>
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
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-lg bg-slate-50 border border-slate-200 text-sm"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                              {item.category}
                            </span>
                            <span className="text-xs text-slate-400">
                              {item.date}
                            </span>
                            <span className="text-xs text-slate-500">
                              • {item.vendor}
                            </span>
                          </div>
                          <p className="font-medium text-slate-800 mt-0.5">
                            {item.desc}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          {item.receiptUrl && (
                            <button
                              onClick={() => setViewReceiptModal(item.receiptUrl)}
                              className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
                            >
                              <Receipt className="w-3.5 h-3.5" /> Lihat Nota
                            </button>
                          )}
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
            {/* Hero Banner */}
            <div className="bg-emerald-600 text-white rounded-2xl p-6 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-xs uppercase tracking-wider bg-emerald-700 px-2.5 py-1 rounded-full font-semibold">
                    Portal Klien Resmi — CV Millati Rekayasa Utama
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
              <div className="mt-4 flex flex-wrap gap-2 print:hidden">
                <button
                  onClick={() => window.print()}
                  className="bg-white text-emerald-700 hover:bg-emerald-50 px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" /> Cetak / Simpan Laporan PDF
                </button>
                <a
                  href="https://wa.me/6281554974033?text=Halo%20CV%20Millati%20Rekayasa%20Utama%2C%20saya%20ingin%20bertanya%20mengenai%20progres%20proyek%20Kios%20Donat%20Mooi%20Jombang."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-emerald-800 hover:bg-emerald-900 text-white px-3.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> Hubungi PM via
                  WhatsApp
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                <h3 className="font-bold text-slate-900 mb-3">
                  Progres Pekerjaan Saat Ini
                </h3>
                <div className="w-full bg-slate-100 rounded-full h-3.5 overflow-hidden">
                  <div
                    className="bg-emerald-500 h-3.5 rounded-full transition-all duration-500"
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
                    <span
                      className={`font-semibold ${
                        projectData.dpPaid
                          ? "text-emerald-600"
                          : "text-amber-600"
                      }`}
                    >
                      Rp 34.508.800 ({projectData.dpPaid ? "Lunas" : "Menunggu"})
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

            {/* Rekapitulasi Divisi RAB */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <h3 className="font-bold text-slate-900 mb-3">
                Lingkup Pekerjaan per Divisi (Sesuai RAB)
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                    <tr>
                      <th className="px-3 py-2 rounded-tl-lg">Divisi</th>
                      <th className="px-3 py-2">Uraian Pekerjaan</th>
                      <th className="px-3 py-2 text-right">Bobot</th>
                      <th className="px-3 py-2 text-right rounded-tr-lg">
                        Nilai Kontrak
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {INITIAL_DIVISIONS.map((div) => (
                      <tr key={div.id}>
                        <td className="px-3 py-2.5 font-bold text-slate-700">
                          {div.id}
                        </td>
                        <td className="px-3 py-2.5 text-slate-800">
                          {div.name}
                        </td>
                        <td className="px-3 py-2.5 text-right text-slate-500">
                          {div.weight}
                        </td>
                        <td className="px-3 py-2.5 text-right font-semibold text-slate-900">
                          {formatRp(div.budget)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Galeri Foto Progres Lapangan Harian */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900 flex items-center gap-2">
                  <Camera className="w-5 h-5 text-emerald-600" />
                  Dokumentasi Progres Lapangan Harian
                </h3>
                <span className="text-xs text-slate-500">
                  {progressPhotos.length} foto
                </span>
              </div>

              {progressPhotos.length === 0 ? (
                <div className="text-center py-8 px-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  <ImageIcon className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm text-slate-500 font-medium">
                    Belum ada foto progres harian yang diunggah.
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Dokumentasi harian lapangan akan ditampilkan otomatis di
                    sini.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {progressPhotos.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50 shadow-sm"
                    >
                      <img
                        src={p.imageUrl}
                        alt={p.caption}
                        className="w-full h-48 object-cover"
                      />
                      <div className="p-3.5">
                        <p className="text-[11px] font-semibold text-emerald-600">
                          {p.date}
                        </p>
                        <p className="text-sm text-slate-800 mt-1">
                          {p.caption}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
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
