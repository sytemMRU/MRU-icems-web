"use client";

import React, { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import {
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Lock,
  TrendingUp,
  Wallet,
  Building2,
  FileText,
  PlusCircle,
  Trash2,
  Camera,
  Image as ImageIcon,
  Receipt,
  Save,
  Download,
  FileCheck2,
  Pencil,
  LogOut,
} from "lucide-react";

const PROJECT_ID = "PRJ-2026-002";
const DIRECTOR_EMAIL = "millatirekayasautama@gmail.com";

export default function MRU_ICEMS_App() {
  const [role, setRole] = useState("locked");
  const [userEmail, setUserEmail] = useState("");
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [authLoading, setAuthLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [projectData, setProjectData] = useState({
    name: "Pembangunan Kios Donat Mooi Jombang",
    location: "Kabupaten Jombang, Jawa Timur",
    code: PROJECT_ID,
    durationDays: 42,
    startDate: "Menunggu SPK & DP Termin I",
    rabAccClient: 86272000,
    rapInternal: 69000000,
    progressTarget: 0,
    progressActual: 0,
    status: "Persiapan / Menunggu Termin I (DP 40% - Rp 34.508.800)",
    dpPaid: false,
    termin2Paid: false,
    termin3Paid: false,
    retensiPaid: false,
  });

  const [editRap, setEditRap] = useState(69000000);
  const [editTarget, setEditTarget] = useState(0);
  const [editActual, setEditActual] = useState(0);
  const [editStartDate, setEditStartDate] = useState(
    "Menunggu SPK & DP Termin I"
  );
  const [editStatus, setEditStatus] = useState(
    "Persiapan / Menunggu Termin I (DP 40% - Rp 34.508.800)"
  );
  const [saveNotice, setSaveNotice] = useState("");

  const [expenses, setExpenses] = useState([]);
  const [editingExpenseId, setEditingExpenseId] = useState(null);
  const [expCategory, setExpCategory] = useState("Material");
  const [expVendor, setExpVendor] = useState("");
  const [expDesc, setExpDesc] = useState("");
  const [expAmount, setExpAmount] = useState("");
  const [expReceipt, setExpReceipt] = useState(null);
  const [viewReceiptModal, setViewReceiptModal] = useState(null);

  const [progressPhotos, setProgressPhotos] = useState([]);
  const [photoStage, setPhotoStage] = useState("Tahap 1 - Persiapan");
  const [photoCaption, setPhotoCaption] = useState("");
  const [photoPreview, setPhotoPreview] = useState(null);

  const [ccoList, setCcoList] = useState([]);
  const [ccoDesc, setCcoDesc] = useState("");
  const [ccoAmount, setCcoAmount] = useState("");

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

  // Cek sesi login Supabase saat halaman dimuat
  useEffect(() => {
    const checkSession = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (session?.user?.email) {
          const email = session.user.email.toLowerCase();
          setUserEmail(email);
          setRole(email === DIRECTOR_EMAIL ? "director" : "ops");
        }
      } catch (err) {
        console.error("Error checking session:", err);
      } finally {
        setAuthLoading(false);
      }
    };
    checkSession();
  }, []);

  // Ambil semua data dari Supabase
  const fetchAllData = async () => {
    try {
      const { data: proj } = await supabase
        .from("projects")
        .select("*")
        .eq("id", PROJECT_ID)
        .single();

      if (proj) {
        const mapped = {
          name: proj.name || "Pembangunan Kios Donat Mooi Jombang",
          location: proj.location || "Kabupaten Jombang, Jawa Timur",
          code: proj.code || PROJECT_ID,
          durationDays: proj.duration_days ?? 42,
          startDate: proj.start_date || "Menunggu SPK & DP Termin I",
          rabAccClient: Number(proj.rab_acc_client ?? 86272000),
          rapInternal: Number(proj.rap_internal ?? 69000000),
          progressTarget: Number(proj.progress_target ?? 0),
          progressActual: Number(proj.progress_actual ?? 0),
          status:
            proj.status ||
            "Persiapan / Menunggu Termin I (DP 40% - Rp 34.508.800)",
          dpPaid: Boolean(proj.dp_paid),
          termin2Paid: Boolean(proj.termin2_paid),
          termin3Paid: Boolean(proj.termin3_paid),
          retensiPaid: Boolean(proj.retensi_paid),
        };
        setProjectData(mapped);
        setEditRap(mapped.rapInternal);
        setEditTarget(mapped.progressTarget);
        setEditActual(mapped.progressActual);
        setEditStartDate(mapped.startDate);
        setEditStatus(mapped.status);
      }

      const { data: expData } = await supabase
        .from("expenses")
        .select("*")
        .eq("project_id", PROJECT_ID)
        .order("created_at", { ascending: false });

      if (expData) {
        setExpenses(
          expData.map((e) => ({
            id: e.id,
            date: e.date,
            category: e.category,
            vendor: e.vendor || "-",
            desc: e.description,
            amount: Number(e.amount ?? 0),
            receiptUrl: e.receipt_url || null,
          }))
        );
      }

      const { data: photoData } = await supabase
        .from("progress_photos")
        .select("*")
        .eq("project_id", PROJECT_ID)
        .order("created_at", { ascending: false });

      if (photoData) {
        setProgressPhotos(
          photoData.map((p) => ({
            id: p.id,
            date: p.date,
            stage: p.stage,
            caption: p.caption,
            imageUrl: p.image_url,
          }))
        );
      }

      const { data: ccoData } = await supabase
        .from("cco_items")
        .select("*")
        .eq("project_id", PROJECT_ID)
        .order("created_at", { ascending: false });

      if (ccoData) {
        setCcoList(
          ccoData.map((c) => ({
            id: c.id,
            date: c.date,
            desc: c.description,
            amount: Number(c.amount ?? 0),
            status: c.status,
          }))
        );
      }
    } catch (err) {
      console.error("Gagal memuat data Supabase:", err);
    }
  };

  useEffect(() => {
    if (role !== "locked") {
      fetchAllData();
    }
  }, [role]);

  const totalSpent = expenses.reduce((sum, item) => sum + item.amount, 0);
  const rapRemaining = projectData.rapInternal - totalSpent;
  const estMargin = projectData.rabAccClient - projectData.rapInternal;

  const formatRp = (num) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(num || 0);

  // Kompres gambar ke dataURL sebelum diunggah ke Supabase Storage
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

  // Helper upload dataURL ke bucket Supabase Storage "mru-uploads"
  const uploadDataUrlToSupabase = async (dataUrl, folder) => {
    if (!dataUrl || !dataUrl.startsWith("data:")) return dataUrl;
    const res = await fetch(dataUrl);
    const blob = await res.blob();
    const fileName = `${folder}/${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}.jpg`;

    const { error } = await supabase.storage
      .from("mru-uploads")
      .upload(fileName, blob, { contentType: "image/jpeg" });

    if (error) throw error;

    const { data: pubData } = supabase.storage
      .from("mru-uploads")
      .getPublicUrl(fileName);

    return pubData.publicUrl;
  };

  // Login menggunakan Email & Password Supabase Auth
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    setIsSubmitting(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });

      if (error) {
        setLoginError("Email atau password salah. Periksa kembali.");
        return;
      }

      const email = data.user?.email?.toLowerCase() || "";
      setUserEmail(email);
      setRole(email === DIRECTOR_EMAIL ? "director" : "ops");
      setLoginPassword("");
    } catch (err) {
      setLoginError("Terjadi kesalahan koneksi. Coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setRole("locked");
    setUserEmail("");
  };

  // Simpan Pengaturan Proyek ke Supabase
  const handleSaveProject = async (e) => {
    e.preventDefault();
    setSaveNotice("Menyimpan ke server...");
    const updated = {
      id: PROJECT_ID,
      name: projectData.name,
      location: projectData.location,
      code: projectData.code,
      duration_days: projectData.durationDays,
      rab_acc_client: projectData.rabAccClient,
      rap_internal: Number(editRap) || projectData.rapInternal,
      progress_target: Math.min(100, Math.max(0, Number(editTarget) || 0)),
      progress_actual: Math.min(100, Math.max(0, Number(editActual) || 0)),
      start_date: editStartDate.trim() || projectData.startDate,
      status: editStatus.trim() || projectData.status,
      dp_paid: projectData.dpPaid,
      termin2_paid: projectData.termin2Paid,
      termin3_paid: projectData.termin3Paid,
      retensi_paid: projectData.retensiPaid,
    };

    const { error } = await supabase.from("projects").upsert(updated);
    if (error) {
      setSaveNotice("Gagal menyimpan: " + error.message);
    } else {
      await fetchAllData();
      setSaveNotice("Tersimpan & tersinkron real-time ke portal klien!");
      setTimeout(() => setSaveNotice(""), 3000);
    }
  };

  // Toggle status pembayaran termin langsung update ke Supabase
  const toggleTermin = async (field) => {
    const newVal = !projectData[field];
    setProjectData((prev) => ({ ...prev, [field]: newVal }));
    const dbFieldMap = {
      dpPaid: "dp_paid",
      termin2Paid: "termin2_paid",
      termin3Paid: "termin3_paid",
      retensiPaid: "retensi_paid",
    };
    const dbField = dbFieldMap[field];
    const { error } = await supabase
      .from("projects")
      .update({ [dbField]: newVal })
      .eq("id", PROJECT_ID);

    if (error) {
      console.error("Gagal update termin:", error);
    } else {
      setSaveNotice("Status termin diperbarui & tampil di klien.");
      setTimeout(() => setSaveNotice(""), 2500);
    }
  };

  // Tambah / Edit Pengeluaran ke Supabase
  const handleSaveExpense = async (e) => {
    e.preventDefault();
    const val = Number(expAmount);
    if (!expDesc.trim() || !val || val <= 0) return;

    setIsSubmitting(true);
    try {
      let receiptUrl = expReceipt;
      if (expReceipt && expReceipt.startsWith("data:")) {
        receiptUrl = await uploadDataUrlToSupabase(expReceipt, "receipts");
      }

      if (editingExpenseId) {
        await supabase
          .from("expenses")
          .update({
            category: expCategory,
            vendor: expVendor.trim() || "-",
            description: expDesc.trim(),
            amount: val,
            receipt_url: receiptUrl,
          })
          .eq("id", editingExpenseId);
        setEditingExpenseId(null);
      } else {
        await supabase.from("expenses").insert([
          {
            project_id: PROJECT_ID,
            date: new Date().toLocaleDateString("id-ID"),
            category: expCategory,
            vendor: expVendor.trim() || "-",
            description: expDesc.trim(),
            amount: val,
            receipt_url: receiptUrl,
          },
        ]);
      }

      await fetchAllData();
      setExpVendor("");
      setExpDesc("");
      setExpAmount("");
      setExpReceipt(null);
    } catch (err) {
      alert("Gagal menyimpan pengeluaran: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteExpense = async (id) => {
    await supabase.from("expenses").delete().eq("id", id);
    setExpenses((prev) => prev.filter((e) => e.id !== id));
  };

  const handleStartEditExpense = (item) => {
    setEditingExpenseId(item.id);
    setExpCategory(item.category);
    setExpVendor(item.vendor === "-" ? "" : item.vendor);
    setExpDesc(item.desc);
    setExpAmount(String(item.amount));
    setExpReceipt(item.receiptUrl || null);
  };

  const handleCancelEditExpense = () => {
    setEditingExpenseId(null);
    setExpVendor("");
    setExpDesc("");
    setExpAmount("");
    setExpReceipt(null);
  };

  const handleExportCSV = () => {
    const startRow = 7;
    const endRow =
      expenses.length > 0 ? startRow + expenses.length - 1 : startRow;

    const headerMeta = [
      `REKAP PENGELUARAN PROYEK - CV MILLATI REKAYASA UTAMA`,
      `Nama Proyek;${projectData.name}`,
      `Kode Proyek;${projectData.code}`,
      `RAB Kontrak (Rp);${projectData.rabAccClient}`,
      `RAP Internal (Rp);${projectData.rapInternal}`,
      ``,
      `No;Tanggal;Kategori;Toko/Penerima;Rincian;Nominal (Rp)`,
    ];

    const rows = expenses.map(
      (e, idx) =>
        `${idx + 1};"${e.date}";"${e.category}";"${e.vendor.replace(
          /"/g,
          '""'
        )}";"${e.desc.replace(/"/g, '""')}";${e.amount}`
    );

    const footerFormulas = [
      `;;;;TOTAL PENGELUARAN;=SUM(F${startRow}:F${endRow})`,
      `;;;;SISA RAP INTERNAL;=B5-F${endRow + 1}`,
      `;;;;ESTIMASI MARGIN KOTOR (RAB - RAP);=B4-B5`,
      `;;;;REALISASI LABA SEMENTARA (RAB - PENGELUARAN);=B4-F${endRow + 1}`,
    ];

    const csvContent =
      "\uFEFF" + [...headerMeta, ...rows, ...footerFormulas].join("\r\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Laporan_Keuangan_MRU_${projectData.code}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Upload Foto Progres ke Storage "mru-uploads" & Database "progress_photos"
  const handleAddPhoto = async (e) => {
    e.preventDefault();
    if (!photoPreview || !photoCaption.trim()) return;
    setIsSubmitting(true);
    try {
      const publicUrl = await uploadDataUrlToSupabase(
        photoPreview,
        "progress"
      );
      await supabase.from("progress_photos").insert([
        {
          project_id: PROJECT_ID,
          date: new Date().toLocaleDateString("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          }),
          stage: photoStage,
          caption: photoCaption.trim(),
          image_url: publicUrl,
        },
      ]);
      await fetchAllData();
      setPhotoCaption("");
      setPhotoPreview(null);
      alert("Foto berhasil diunggah & langsung tampil di portal klien!");
    } catch (err) {
      alert("Gagal upload foto: " + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Hapus Foto Progres dari Database & Storage Supabase
  const handleDeletePhoto = async (photo) => {
    const ok = window.confirm("Hapus foto progres ini dari portal klien?");
    if (!ok) return;

    try {
      const { error } = await supabase
        .from("progress_photos")
        .delete()
        .eq("id", photo.id);

      if (error) throw error;

      if (photo.imageUrl && photo.imageUrl.includes("/mru-uploads/")) {
        const filePath = photo.imageUrl.split("/mru-uploads/")[1];
        if (filePath) {
          await supabase.storage.from("mru-uploads").remove([filePath]);
        }
      }

      setProgressPhotos((prev) => prev.filter((p) => p.id !== photo.id));
    } catch (err) {
      alert("Gagal menghapus foto: " + err.message);
    }
  };

  // Tambah CCO ke Supabase
  const handleAddCco = async (e) => {
    e.preventDefault();
    if (!ccoDesc.trim()) return;
    await supabase.from("cco_items").insert([
      {
        project_id: PROJECT_ID,
        date: new Date().toLocaleDateString("id-ID"),
        description: ccoDesc.trim(),
        amount: Number(ccoAmount) || 0,
        status: "Menunggu ACC Klien",
      },
    ]);
    await fetchAllData();
    setCcoDesc("");
    setCcoAmount("");
  };

  const updateCcoStatus = async (id, status) => {
    await supabase.from("cco_items").update({ status }).eq("id", id);
    setCcoList((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status } : c))
    );
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4 text-sm">
        Memeriksa sesi login...
      </div>
    );
  }

  if (role === "locked") {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center p-4">
        <div className="bg-slate-800 border border-slate-700 rounded-2xl max-w-sm w-full p-6 space-y-5 shadow-xl">
          <div className="text-center space-y-1">
            <div className="mx-auto w-12 h-12 bg-amber-500/20 text-amber-400 rounded-xl flex items-center justify-center">
              <Lock className="w-6 h-6" />
            </div>
            <h1 className="font-bold text-lg">Akses Internal MRU ICEMS</h1>
            <p className="text-xs text-slate-400">
              Login dengan akun resmi CV Millati Rekayasa Utama
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-3">
            <div>
              <label className="text-xs text-slate-400">Email</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="millatirekayasautama@gmail.com"
                className="mt-1 w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400">Password</label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Masukkan password"
                className="mt-1 w-full bg-slate-900 border border-slate-600 rounded-lg px-3 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>
            {loginError && (
              <p className="text-xs text-rose-400 text-center font-medium">
                {loginError}
              </p>
            )}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:bg-slate-600 text-slate-950 text-sm font-bold"
            >
              {isSubmitting ? "Memproses..." : "Masuk Panel Internal"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-14">
      <header className="sticky top-0 z-30 bg-slate-900 text-white shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="bg-amber-500 text-slate-950 p-2 rounded-lg">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-base leading-tight">
                MRU ICEMS — Panel Internal
              </h1>
              <p className="text-[11px] text-slate-300">
                {role === "director" ? "Direktur" : "Admin / Lapangan"} •{" "}
                {userEmail}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            {userEmail === DIRECTOR_EMAIL && (
              <button
                onClick={() =>
                  setRole(role === "director" ? "ops" : "director")
                }
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200"
              >
                {role === "director"
                  ? "Buka Tab Admin"
                  : "Kembali ke Direktur"}
              </button>
            )}
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white"
            >
              Lihat Link Klien ↗
            </a>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white flex items-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" /> Keluar
            </button>
          </div>
        </div>
      </header>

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
              <h3 className="font-bold text-sm">Bukti Nota Digital</h3>
              <button
                onClick={() => setViewReceiptModal(null)}
                className="text-xs font-bold text-slate-500"
              >
                Tutup ✕
              </button>
            </div>
            <img
              src={viewReceiptModal}
              alt="Nota"
              className="w-full max-h-96 object-contain rounded-xl bg-slate-100"
            />
          </div>
        </div>
      )}

      <main className="max-w-6xl mx-auto px-4 mt-6 space-y-6">
        {role === "director" && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                <p className="text-xs text-slate-500 font-medium flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-emerald-600" /> RAB
                  Kontrak
                </p>
                <p className="text-xl font-bold mt-1">
                  {formatRp(projectData.rabAccClient)}
                </p>
              </div>
              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                <p className="text-xs text-slate-500 font-medium flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-rose-600" /> RAP Internal
                </p>
                <p className="text-xl font-bold mt-1">
                  {formatRp(projectData.rapInternal)}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Sisa RAP: {formatRp(rapRemaining)}
                </p>
              </div>
              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                <p className="text-xs text-slate-500 font-medium flex items-center gap-1">
                  <Wallet className="w-3.5 h-3.5 text-blue-600" /> Belanja &
                  Gaji
                </p>
                <p className="text-xl font-bold mt-1">{formatRp(totalSpent)}</p>
                <p className="text-[11px] text-blue-600 mt-1">
                  Margin kotor rencana: {formatRp(estMargin)}
                </p>
              </div>
              <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm">
                <p className="text-xs text-slate-500 font-medium flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />{" "}
                  Progres
                </p>
                <p className="text-xl font-bold text-emerald-600 mt-1">
                  {projectData.progressActual}% / {projectData.progressTarget}%
                </p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-bold text-slate-900 flex items-center gap-2">
                  <Save className="w-4 h-4 text-amber-600" /> Pengaturan RAP,
                  Progres & Termin
                </h2>
                <button
                  type="button"
                  onClick={handleExportCSV}
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Export Rekap CSV/Excel
                </button>
              </div>

              <form
                onSubmit={handleSaveProject}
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
                    value={editActual}
                    onChange={(e) => setEditActual(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">
                    Tanggal Mulai Proyek
                  </label>
                  <input
                    type="text"
                    value={editStartDate}
                    onChange={(e) => setEditStartDate(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-4">
                  <label className="text-xs font-semibold text-slate-600">
                    Status Proyek (Tampil ke Klien)
                  </label>
                  <textarea
                    rows={2}
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 p-2 text-sm"
                  />
                </div>

                <div className="sm:col-span-2 lg:col-span-4 space-y-2 pt-1">
                  <p className="text-xs font-semibold text-slate-600">
                    Status Pembayaran Termin (Klik untuk ubah & langsung tampil
                    ke klien):
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                    <button
                      type="button"
                      onClick={() => toggleTermin("dpPaid")}
                      className={`px-3 py-2 rounded-lg border text-xs font-semibold ${
                        projectData.dpPaid
                          ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                          : "border-amber-300 bg-amber-50 text-amber-800"
                      }`}
                    >
                      Termin I (DP 40%):{" "}
                      {projectData.dpPaid ? "LUNAS" : "Menunggu"}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleTermin("termin2Paid")}
                      className={`px-3 py-2 rounded-lg border text-xs font-semibold ${
                        projectData.termin2Paid
                          ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                          : "border-slate-300 bg-slate-50 text-slate-700"
                      }`}
                    >
                      Termin II (40%):{" "}
                      {projectData.termin2Paid ? "LUNAS" : "Belum"}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleTermin("termin3Paid")}
                      className={`px-3 py-2 rounded-lg border text-xs font-semibold ${
                        projectData.termin3Paid
                          ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                          : "border-slate-300 bg-slate-50 text-slate-700"
                      }`}
                    >
                      Termin III (15%):{" "}
                      {projectData.termin3Paid ? "LUNAS" : "Belum"}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleTermin("retensiPaid")}
                      className={`px-3 py-2 rounded-lg border text-xs font-semibold ${
                        projectData.retensiPaid
                          ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                          : "border-slate-300 bg-slate-50 text-slate-700"
                      }`}
                    >
                      Retensi (5%):{" "}
                      {projectData.retensiPaid ? "SELESAI" : "Garansi"}
                    </button>
                  </div>
                </div>

                <div className="sm:col-span-2 lg:col-span-4 flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-xs font-semibold"
                  >
                    Simpan Pengaturan
                  </button>
                  {saveNotice && (
                    <span className="text-xs font-semibold text-emerald-600">
                      {saveNotice}
                    </span>
                  )}
                </div>
              </form>
            </div>

            {ccoList.length > 0 && (
              <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100">
                  <h2 className="font-bold text-slate-900 flex items-center gap-2">
                    <FileCheck2 className="w-4 h-4 text-blue-600" /> Kontrol
                    Pekerjaan Tambah / Kurang (CCO)
                  </h2>
                </div>
                <div className="divide-y divide-slate-100">
                  {ccoList.map((c) => (
                    <div
                      key={c.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
                    >
                      <div>
                        <p className="font-semibold text-slate-800">{c.desc}</p>
                        <p className="text-xs text-slate-500">
                          {c.date} • {formatRp(c.amount)} • Status: {c.status}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2 text-xs font-semibold">
                        <button
                          onClick={() =>
                            updateCcoStatus(c.id, "Disetujui Klien")
                          }
                          className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white"
                        >
                          ACC Klien
                        </button>
                        <button
                          onClick={() => updateCcoStatus(c.id, "Dibatalkan")}
                          className="px-3 py-1.5 rounded-lg bg-rose-600 text-white"
                        >
                          Batalkan
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <h2 className="font-bold text-slate-900">
                  Antrean Persetujuan PO (1-Klik)
                </h2>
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
                        <h3 className="font-semibold text-sm">{item.item}</h3>
                        <p className="text-xs text-slate-500">
                          Nilai PO: {formatRp(item.amount)} • Sisa RAP:{" "}
                          {formatRp(item.rapRemaining)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {item.status === "pending" ? (
                          <>
                            <button
                              onClick={() =>
                                setApprovals((prev) =>
                                  prev.map((a) =>
                                    a.id === item.id
                                      ? { ...a, status: "approved" }
                                      : a
                                  )
                                )
                              }
                              className="px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" /> Setuju
                            </button>
                            <button
                              onClick={() =>
                                setApprovals((prev) =>
                                  prev.map((a) =>
                                    a.id === item.id
                                      ? { ...a, status: "rejected" }
                                      : a
                                  )
                                )
                              }
                              className="px-3.5 py-2 rounded-lg bg-rose-600 text-white text-xs font-semibold flex items-center gap-1"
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

        {role === "ops" && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
              <h2 className="font-bold text-slate-900 flex items-center gap-2">
                <Camera className="w-5 h-5 text-emerald-600" /> Unggah Foto
                Progres Lapangan (Tampil Real-Time ke Klien)
              </h2>
              <form onSubmit={handleAddPhoto} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={photoStage}
                    onChange={(e) => setPhotoStage(e.target.value)}
                    className="rounded-lg border border-slate-300 p-2.5 text-sm bg-white"
                  >
                    <option value="Tahap 1 - Persiapan">
                      Tahap 1 - Persiapan & Pengukuran
                    </option>
                    <option value="Tahap 2 - Struktur">
                      Tahap 2 - Pondasi, Struktur & Dinding
                    </option>
                    <option value="Tahap 3 - Atap & MEP">
                      Tahap 3 - Atap, Plafon, Lantai & MEP
                    </option>
                    <option value="Tahap 4 - Fasad & Interior">
                      Tahap 4 - Fasad, Branding & Interior
                    </option>
                    <option value="Tahap 5 - BAST-1 & Retensi">
                      Tahap 5 - Serah Terima (BAST-1) & Retensi
                    </option>
                  </select>
                  <label className="sm:col-span-2 flex items-center justify-center gap-2 border-2 border-dashed border-slate-300 rounded-xl p-2.5 cursor-pointer hover:bg-slate-50 text-sm text-slate-600">
                    <ImageIcon className="w-4 h-4 text-emerald-600" />
                    <span>
                      {photoPreview ? "Foto terpilih" : "Pilih / Ambil Foto"}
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
                </div>
                <input
                  type="text"
                  value={photoCaption}
                  onChange={(e) => setPhotoCaption(e.target.value)}
                  placeholder="Keterangan progres hari ini"
                  className="w-full rounded-lg border border-slate-300 p-2.5 text-sm"
                />
                <button
                  type="submit"
                  disabled={!photoPreview || !photoCaption.trim() || isSubmitting}
                  className="px-5 py-2.5 rounded-lg bg-emerald-600 disabled:bg-slate-300 text-white text-sm font-semibold flex items-center gap-2"
                >
                  <PlusCircle className="w-4 h-4" />{" "}
                  {isSubmitting ? "Mengunggah..." : "Posting Foto"}
                </button>
              </form>

              {/* Daftar Galeri Foto Progres + Tombol Hapus */}
              <div className="pt-4 border-t border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-slate-600">
                    Foto Terunggah ({progressPhotos.length})
                  </p>
                </div>

                {progressPhotos.length === 0 ? (
                  <p className="text-xs text-slate-400 italic">
                    Belum ada foto progres yang diunggah.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {progressPhotos.map((p) => (
                      <div
                        key={p.id}
                        className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50 flex flex-col"
                      >
                        <div className="relative">
                          <img
                            src={p.imageUrl}
                            alt={p.caption}
                            className="w-full h-36 object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => handleDeletePhoto(p)}
                            className="absolute top-2 right-2 bg-rose-600 hover:bg-rose-700 text-white p-1.5 rounded-lg shadow-sm"
                            title="Hapus foto ini"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="p-2.5 space-y-0.5 text-xs">
                          <p className="font-semibold text-emerald-700">
                            {p.stage}
                          </p>
                          <p className="text-slate-700 line-clamp-2">
                            {p.caption}
                          </p>
                          <p className="text-[10px] text-slate-400">{p.date}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
              <div className="flex flex-wrap justify-between gap-2">
                <h2 className="font-bold text-slate-900">
                  {editingExpenseId
                    ? "Edit Catatan Pengeluaran"
                    : "Catat Belanja Material & Gaji Tukang"}
                </h2>
                <span className="text-xs font-semibold bg-amber-50 border border-amber-200 text-amber-800 px-3 py-1 rounded-lg">
                  Sisa RAP: {formatRp(rapRemaining)}
                </span>
              </div>
              <form onSubmit={handleSaveExpense} className="space-y-3">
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
                    placeholder="Nama Toko / Tukang"
                    className="rounded-lg border border-slate-300 p-2.5 text-sm"
                  />
                  <input
                    type="text"
                    value={expDesc}
                    onChange={(e) => setExpDesc(e.target.value)}
                    placeholder="Rincian"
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
                <div className="flex flex-col sm:flex-row gap-3">
                  <label className="flex-1 flex items-center justify-center gap-2 border border-dashed border-slate-300 rounded-lg px-4 py-2 cursor-pointer text-xs text-slate-600">
                    <Receipt className="w-4 h-4 text-amber-600" />
                    <span>
                      {expReceipt ? "Nota terlampir" : "Lampirkan Foto Nota"}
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
                  {editingExpenseId && (
                    <button
                      type="button"
                      onClick={handleCancelEditExpense}
                      className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-semibold"
                    >
                      Batal
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="sm:w-44 bg-slate-900 disabled:bg-slate-400 text-white rounded-lg py-2.5 text-sm font-semibold"
                  >
                    {isSubmitting
                      ? "Menyimpan..."
                      : editingExpenseId
                      ? "Update Catatan"
                      : "Simpan Catatan"}
                  </button>
                </div>
              </form>
              <div className="space-y-2 pt-2">
                {expenses.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-sm"
                  >
                    <div>
                      <p className="text-xs text-slate-500">
                        {item.category} • {item.date} • {item.vendor}
                      </p>
                      <p className="font-medium">{item.desc}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      {item.receiptUrl && (
                        <button
                          onClick={() => setViewReceiptModal(item.receiptUrl)}
                          className="text-xs text-blue-600 font-semibold"
                        >
                          Nota
                        </button>
                      )}
                      <span className="font-bold">{formatRp(item.amount)}</span>
                      <button
                        onClick={() => handleStartEditExpense(item)}
                        className="text-amber-600 hover:text-amber-800"
                        title="Edit catatan"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteExpense(item.id)}
                        className="text-rose-500"
                        title="Hapus catatan"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
              <h2 className="font-bold text-slate-900 flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-blue-600" /> Catat
                Pekerjaan Tambah / Kurang (CCO)
              </h2>
              <form
                onSubmit={handleAddCco}
                className="grid grid-cols-1 sm:grid-cols-12 gap-3"
              >
                <input
                  type="text"
                  value={ccoDesc}
                  onChange={(e) => setCcoDesc(e.target.value)}
                  placeholder="Contoh: Tambah 2 titik stopkontak kasir"
                  className="sm:col-span-6 rounded-lg border border-slate-300 p-2.5 text-sm"
                />
                <input
                  type="number"
                  value={ccoAmount}
                  onChange={(e) => setCcoAmount(e.target.value)}
                  placeholder="Estimasi Biaya (Rp)"
                  className="sm:col-span-3 rounded-lg border border-slate-300 p-2.5 text-sm"
                />
                <button
                  type="submit"
                  className="sm:col-span-3 bg-blue-600 text-white rounded-lg py-2.5 text-sm font-semibold"
                >
                  Tambah CCO
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
