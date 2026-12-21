"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  Building2,
  Printer,
  MessageCircle,
  Camera,
  Image as ImageIcon,
  Calendar,
  FileCheck2,
  ShieldCheck,
  CheckCircle2,
  Clock,
  MapPin,
  Mail,
  Phone,
  Copy,
  Landmark,
  Lock,
  LayoutDashboard,
  X,
} from "lucide-react";

const DEFAULT_PROJECT_ID = "PRJ-2026-002";
const COMPANY_WA = "6281554974033";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  "";

const supabaseClient =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: { persistSession: true, autoRefreshToken: true },
      })
    : null;

const MILESTONES = [
  {
    step: "1",
    title: "Persiapan & Pengukuran Lahan",
    desc: "Penandatanganan SPK, pemesanan material fabrikasi, SMKK/K3 & bouwplank.",
  },
  {
    step: "2",
    title: "Pondasi, Struktur & Dinding",
    desc: "Pondasi tapak, sloof, kolom, rabat lantai, hebel & meja counter.",
  },
  {
    step: "3",
    title: "Atap, Plafon, Lantai & MEP",
    desc: "Baja ringan, genteng, gypsum, granit 60x60, pintu, cat & instalasi listrik.",
  },
  {
    step: "4",
    title: "Fasad, Branding & Interior",
    desc: "Rolling shutter perforated, lisplank ACP, huruf timbul 3D & meja HPL.",
  },
  {
    step: "5",
    title: "Serah Terima (BAST-1) & Retensi",
    desc: "Inspeksi akhir bersama klien dan masa pemeliharaan 14 hari kalender.",
  },
];

const formatRp = (num) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(num) || 0);

export default function MRU_Client_Portal() {
  const [projectId, setProjectId] = useState(DEFAULT_PROJECT_ID);
  const [hasActiveSession, setHasActiveSession] = useState(false);

  const [projectData, setProjectData] = useState({
    name: "Pembangunan Kios Donat Mooi Jombang",
    location: "Kabupaten Jombang, Jawa Timur",
    code: DEFAULT_PROJECT_ID,
    durationDays: 42,
    startDate: "Menunggu SPK & DP Termin I",
    rabAccClient: 86272000,
    progressTarget: 0,
    progressActual: 0,
    status: "Persiapan / Menunggu Termin I (DP 40% - Rp 34.508.800)",
    dpPaid: false,
    termin2Paid: false,
    termin3Paid: false,
    retensiPaid: false,
    bankName: "",
    bankAccountNumber: "",
    bankAccountName: "",
    termin1ProofUrl: null,
    termin2ProofUrl: null,
    termin3ProofUrl: null,
    retentionProofUrl: null,
  });

  const [progressPhotos, setProgressPhotos] = useState([]);
  const [ccoList, setCcoList] = useState([]);
  const [loading, setLoading] = useState(true);

  const [requiresPin, setRequiresPin] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState("");
  const [unlockedPin, setUnlockedPin] = useState("");

  const [showFullBank, setShowFullBank] = useState(false);
  const [photoFilter, setPhotoFilter] = useState("Semua");
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [copiedNotice, setCopiedNotice] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlId = params.get("id");
      if (urlId && urlId.trim()) {
        setProjectId(urlId.trim());
      }
    }
  }, []);

  useEffect(() => {
    if (!supabaseClient) return;
    supabaseClient.auth.getSession().then(({ data }) => {
      setHasActiveSession(Boolean(data?.session));
    });
  }, []);

  const showToast = (msg) => {
    setCopiedNotice(msg);
    setTimeout(() => setCopiedNotice(""), 2200);
  };

  const copyAccount = async (accNum) => {
    try {
      await navigator.clipboard.writeText(accNum);
      showToast("No. rekening disalin!");
    } catch {
      alert("Salin manual nomor rekening: " + accNum);
    }
  };

  const mapProjectRow = (proj, fallbackId) => ({
    name: proj.name || "Pembangunan Kios Donat Mooi Jombang",
    location: proj.address || proj.location || "Kabupaten Jombang, Jawa Timur",
    code: proj.code || proj.id || fallbackId,
    durationDays: proj.duration_days ?? 42,
    startDate: proj.start_date || "Menunggu SPK & DP Termin I",
    rabAccClient: Number(proj.rab_contract ?? proj.rab_acc_client ?? 86272000),
    progressTarget: Number(proj.plan_progress ?? proj.progress_target ?? 0),
    progressActual: Number(proj.actual_progress ?? proj.progress_actual ?? 0),
    status:
      proj.status ||
      "Persiapan / Menunggu Termin I (DP 40% - Rp 34.508.800)",
    dpPaid: proj.termin_1_status === "Lunas" || Boolean(proj.dp_paid),
    termin2Paid: proj.termin_2_status === "Lunas" || Boolean(proj.termin2_paid),
    termin3Paid: proj.termin_3_status === "Lunas" || Boolean(proj.termin3_paid),
    retensiPaid: proj.retention_status === "Lunas" || Boolean(proj.retensi_paid),
    bankName: proj.bank_name || "",
    bankAccountNumber: proj.bank_account_number || "",
    bankAccountName: proj.bank_account_name || "",
    termin1ProofUrl: proj.termin_1_proof_url || null,
    termin2ProofUrl: proj.termin_2_proof_url || null,
    termin3ProofUrl: proj.termin_3_proof_url || null,
    retentionProofUrl: proj.retention_proof_url || null,
  });

  const fetchSupabaseData = useCallback(
    async (targetId = projectId, pinValue = unlockedPin) => {
      if (!supabaseClient) {
        setLoading(false);
        return;
      }
      try {
        const { data: rpcData, error: rpcErr } = await supabaseClient.rpc(
          "get_client_portal_data",
          { p_project_id: targetId, p_pin: pinValue || "" }
        );

        if (!rpcErr && rpcData && !rpcData.error) {
          if (rpcData.requires_pin) {
            setRequiresPin(true);
            setProjectData((prev) => ({
              ...prev,
              name: rpcData.name || prev.name,
              code: targetId,
            }));
            setLoading(false);
            return;
          }
          setRequiresPin(false);
          if (rpcData.project) {
            setProjectData(mapProjectRow(rpcData.project, targetId));
          }
          if (Array.isArray(rpcData.photos)) {
            setProgressPhotos(
              rpcData.photos.map((p) => ({
                id: p.id,
                date: p.date,
                stage: p.stage,
                caption: p.caption,
                imageUrl: p.image_url,
              }))
            );
          }
          if (Array.isArray(rpcData.cco_items)) {
            setCcoList(
              rpcData.cco_items
                .filter((c) => c.status !== "Dibatalkan")
                .map((c) => ({
                  id: c.id,
                  date: c.date,
                  desc: c.description,
                  amount: Number(c.amount ?? 0),
                  status: c.status,
                }))
            );
          }
          setLoading(false);
          return;
        }

        setRequiresPin(false);
        const [projRes, photosRes, ccoRes] = await Promise.all([
          supabaseClient
            .from("projects")
            .select("*")
            .eq("id", targetId)
            .maybeSingle(),
          supabaseClient
            .from("progress_photos")
            .select("*")
            .eq("project_id", targetId)
            .order("created_at", { ascending: false }),
          supabaseClient
            .from("cco_items")
            .select("*")
            .eq("project_id", targetId)
            .order("created_at", { ascending: false }),
        ]);

        if (projRes.data) {
          setProjectData(mapProjectRow(projRes.data, targetId));
        }
        if (photosRes.data) {
          setProgressPhotos(
            photosRes.data.map((p) => ({
              id: p.id,
              date: p.date,
              stage: p.stage,
              caption: p.caption,
              imageUrl: p.image_url,
            }))
          );
        }
        if (ccoRes.data) {
          setCcoList(
            ccoRes.data
              .filter((c) => c.status !== "Dibatalkan")
              .map((c) => ({
                id: c.id,
                date: c.date,
                desc: c.description,
                amount: Number(c.amount ?? 0),
                status: c.status,
              }))
          );
        }
      } catch (err) {
        console.error("Gagal memuat data dari Supabase:", err);
      } finally {
        setLoading(false);
      }
    },
    [projectId, unlockedPin]
  );

  useEffect(() => {
    setLoading(true);
    fetchSupabaseData(projectId, unlockedPin);

    if (!supabaseClient) return;
    const channel = supabaseClient
      .channel(`mru-client-realtime-${projectId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "projects" },
        () => fetchSupabaseData(projectId, unlockedPin)
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "progress_photos" },
        () => fetchSupabaseData(projectId, unlockedPin)
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "cco_items" },
        () => fetchSupabaseData(projectId, unlockedPin)
      )
      .subscribe();

    return () => {
      supabaseClient.removeChannel(channel);
    };
  }, [projectId, unlockedPin, fetchSupabaseData]);

  const handleUnlockPin = async (e) => {
    e.preventDefault();
    setPinError("");
    const cleanPin = pinInput.trim();
    if (!cleanPin) {
      setPinError("Masukkan PIN akses proyek.");
      return;
    }
    if (!supabaseClient) return;
    setLoading(true);
    const { data: rpcData, error } = await supabaseClient.rpc(
      "get_client_portal_data",
      { p_project_id: projectId, p_pin: cleanPin }
    );
    setLoading(false);
    if (error || rpcData?.requires_pin) {
      setPinError("PIN tidak sesuai. Silakan cek kembali pesan WA resmi.");
      return;
    }
    setUnlockedPin(cleanPin);
    setRequiresPin(false);
  };

  const getMilestoneState = (stepNum) => {
    const p = projectData.progressActual;
    if (stepNum === 1) return p >= 10 || projectData.dpPaid ? "done" : "active";
    if (stepNum === 2) return p >= 35 ? "done" : p >= 10 ? "active" : "pending";
    if (stepNum === 3) return p >= 65 ? "done" : p >= 35 ? "active" : "pending";
    if (stepNum === 4) return p >= 95 ? "done" : p >= 65 ? "active" : "pending";
    return p >= 100 ? "done" : p >= 95 ? "active" : "pending";
  };

  const rab = projectData.rabAccClient || 0;
  const terminItems = [
    {
      label: "Termin I / DP (40%)",
      sub: "SPK & Pemesanan Material",
      amount: formatRp(Math.round(rab * 0.4)),
      paid: projectData.dpPaid,
      paidText: "Lunas",
      unpaidText: "Menunggu",
      unpaidStyle: "bg-amber-100 text-amber-700",
      proofUrl: projectData.termin1ProofUrl,
    },
    {
      label: "Termin II (40%)",
      sub: "Struktur, Atap, Plafon & Granit",
      amount: formatRp(Math.round(rab * 0.4)),
      paid: projectData.termin2Paid,
      paidText: "Lunas",
      unpaidText: "Belum Jatuh Tempo",
      unpaidStyle: "bg-slate-100 text-slate-500",
      proofUrl: projectData.termin2ProofUrl,
    },
    {
      label: "Termin III (15%)",
      sub: "Saat BAST-1 Selesai",
      amount: formatRp(Math.round(rab * 0.15)),
      paid: projectData.termin3Paid,
      paidText: "Lunas",
      unpaidText: "Belum Jatuh Tempo",
      unpaidStyle: "bg-slate-100 text-slate-500",
      proofUrl: projectData.termin3ProofUrl,
    },
    {
      label: "Retensi (5%)",
      sub: "14 Hari Masa Pemeliharaan",
      amount: formatRp(Math.round(rab * 0.05)),
      paid: projectData.retensiPaid,
      paidText: "Selesai (BAST-2)",
      unpaidText: "Garansi BAST-2",
      unpaidStyle: "bg-slate-100 text-slate-500",
      proofUrl: projectData.retentionProofUrl,
    },
  ];

  const stageFilters = useMemo(() => {
    const stages = Array.from(
      new Set(progressPhotos.map((p) => p.stage).filter(Boolean))
    );
    return ["Semua", ...stages];
  }, [progressPhotos]);

  const filteredPhotos = useMemo(() => {
    if (photoFilter === "Semua") return progressPhotos;
    return progressPhotos.filter((p) => p.stage === photoFilter);
  }, [progressPhotos, photoFilter]);

  const visibleCcoList = useMemo(
    () => ccoList.filter((c) => c.status !== "Dibatalkan"),
    [ccoList]
  );

  if (requiresPin) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 font-sans">
        <form
          onSubmit={handleUnlockPin}
          className="w-full max-w-sm bg-white rounded-2xl shadow-xl p-6 space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-slate-900 text-base">
                Portal Klien Terproteksi
              </h1>
              <p className="text-xs text-slate-500">{projectData.name}</p>
            </div>
          </div>
          <p className="text-xs text-slate-600">
            Masukkan PIN akses proyek dari{" "}
            <strong>CV Millati Rekayasa Utama</strong> untuk membuka laporan.
          </p>
          {pinError && (
            <p className="text-xs text-rose-600 bg-rose-50 border border-rose-200 rounded-lg p-2">
              {pinError}
            </p>
          )}
          <input
            type="password"
            inputMode="numeric"
            placeholder="PIN Proyek"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-center tracking-widest"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl py-2.5 text-sm font-bold"
          >
            {loading ? "Memeriksa..." : "Buka Portal Klien"}
          </button>
        </form>
      </div>
    );
  }

  const maskedAccount = projectData.bankAccountNumber
    ? `•••• •••• ${projectData.bankAccountNumber.slice(-4)}`
    : "";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-14">
      {copiedNotice && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-lg">
          {copiedNotice}
        </div>
      )}

      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4"
          onClick={() => setLightboxPhoto(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxPhoto(null)}
            className="absolute top-4 right-4 bg-white/15 hover:bg-white/25 text-white p-2 rounded-full"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={lightboxPhoto.imageUrl}
            alt={lightboxPhoto.caption}
            className="max-h-[75vh] max-w-full rounded-xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <div className="text-center text-white mt-3 space-y-0.5 max-w-md">
            <p className="text-xs font-semibold text-emerald-300">
              {lightboxPhoto.stage} • {lightboxPhoto.date}
            </p>
            <p className="text-sm">{lightboxPhoto.caption}</p>
          </div>
        </div>
      )}

      <header className="bg-slate-900 text-white shadow-sm print:bg-white print:text-slate-900 print:border-b print:border-slate-300">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="bg-emerald-500 text-white p-2 rounded-xl print:bg-slate-900 shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h1 className="font-bold text-base leading-tight truncate">
                CV MILLATI REKAYASA UTAMA
              </h1>
              <p className="text-[11px] text-slate-300 print:text-slate-600 truncate">
                Portal Pemantauan Proyek Klien • Mojokerto, Jawa Timur
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0 print:hidden">
            {hasActiveSession && (
              <a
                href="/?view=login"
                className="inline-flex items-center gap-1 text-[11px] bg-amber-400 text-slate-900 font-bold px-2.5 py-1 rounded-full whitespace-nowrap"
              >
                <LayoutDashboard className="w-3.5 h-3.5" /> Internal
              </a>
            )}
            <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-1 rounded-full whitespace-nowrap">
              <ShieldCheck className="w-3.5 h-3.5" /> Akses Klien Resmi
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 mt-6 space-y-5">
        <div className="bg-emerald-600 text-white rounded-2xl p-6 shadow-sm print:bg-white print:text-slate-900 print:border print:border-slate-300">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="inline-block text-[11px] uppercase tracking-wider bg-emerald-700/80 px-2.5 py-1 rounded-full font-semibold whitespace-nowrap print:bg-slate-100 print:text-slate-800">
                Kode: {projectData.code}
              </span>
              <h2 className="text-2xl font-bold pt-1">{projectData.name}</h2>
              <p className="text-sm text-emerald-100 print:text-slate-600">
                {projectData.location}
              </p>
              <p className="text-xs text-emerald-100 flex items-center gap-1.5 pt-1 print:text-slate-600">
                <Calendar className="w-3.5 h-3.5 shrink-0" /> Durasi Kontrak:{" "}
                {projectData.durationDays} Hari Kalender • Mulai:{" "}
                {projectData.startDate}
              </p>
            </div>
            <div className="bg-white/15 backdrop-blur rounded-xl p-4 text-left sm:text-right shrink-0 print:bg-slate-50 print:border print:border-slate-200">
              <p className="text-xs text-emerald-100 print:text-slate-600">
                Nilai RAB Kontrak (Sudah Di-ACC)
              </p>
              <p className="text-2xl font-bold whitespace-nowrap">
                {formatRp(projectData.rabAccClient)}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="bg-white text-emerald-700 hover:bg-emerald-50 px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" /> Cetak / Simpan Laporan PDF
            </button>
            <a
              href={`https://wa.me/${COMPANY_WA}?text=${encodeURIComponent(
                `Halo CV Millati Rekayasa Utama, saya ingin berdiskusi terkait progres proyek ${projectData.name} (${projectData.code}).`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-emerald-800 hover:bg-emerald-900 text-white px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" /> Hubungi Direktur via WA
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
                style={{
                  width: `${Math.min(
                    100,
                    Math.max(0, projectData.progressActual)
                  )}%`,
                }}
              />
            </div>
            <div className="flex justify-between text-xs text-slate-600 mt-2">
              <span>Realisasi: {projectData.progressActual}%</span>
              <span>Target: {projectData.progressTarget}%</span>
            </div>
            <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-3 mt-4 leading-relaxed">
              <strong>Status:</strong>{" "}
              {loading ? "Memuat data terbaru..." : projectData.status}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-3">
              Skema Pembayaran Termin
            </h3>
            <ul className="space-y-2.5 text-sm">
              {terminItems.map((t, i) => (
                <li
                  key={t.label}
                  className={`flex items-center justify-between gap-2 ${
                    i < terminItems.length - 1
                      ? "border-b border-slate-100 pb-2"
                      : ""
                  }`}
                >
                  <div>
                    <p className="text-slate-700 font-medium">{t.label}</p>
                    <p className="text-[11px] text-slate-400">{t.sub}</p>
                    {t.proofUrl && (
                      <a
                        href={t.proofUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] text-blue-600 font-semibold hover:underline"
                      >
                        Lihat Bukti Transfer ↗
                      </a>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-bold text-slate-900 whitespace-nowrap">
                      {t.amount}
                    </p>
                    <span
                      className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${
                        t.paid
                          ? "bg-emerald-100 text-emerald-700"
                          : t.unpaidStyle
                      }`}
                    >
                      {t.paid ? t.paidText : t.unpaidText}
                    </span>
                  </div>
                </li>
              ))}
            </ul>

            {projectData.bankAccountNumber && (
              <div className="mt-4 pt-3 border-t border-slate-100 bg-slate-50 rounded-xl p-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Landmark className="w-3.5 h-3.5 text-emerald-600" />
                    Rekening Resmi Pembayaran
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowFullBank((v) => !v)}
                    className="text-[11px] font-semibold text-blue-600 hover:underline whitespace-nowrap"
                  >
                    {showFullBank ? "Sembunyikan" : "Tampilkan"}
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs text-slate-700">
                    {projectData.bankName || "Bank"} •{" "}
                    <strong>
                      {showFullBank
                        ? projectData.bankAccountNumber
                        : maskedAccount}
                    </strong>
                  </p>
                  <button
                    type="button"
                    onClick={() => copyAccount(projectData.bankAccountNumber)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 bg-white border border-slate-300 px-2 py-0.5 rounded-lg hover:bg-slate-100 whitespace-nowrap shrink-0"
                  >
                    <Copy className="w-3 h-3" /> Salin
                  </button>
                </div>
                {projectData.bankAccountName && (
                  <p className="text-[11px] text-slate-500">
                    a.n. {projectData.bankAccountName}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <Camera className="w-5 h-5 text-emerald-600 shrink-0" />
              Dokumentasi Progres Lapangan Harian
            </h3>
            <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0">
              {filteredPhotos.length} foto
            </span>
          </div>

          {stageFilters.length > 1 && (
            <div className="flex flex-wrap gap-1.5">
              {stageFilters.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setPhotoFilter(st)}
                  className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border whitespace-nowrap ${
                    photoFilter === st
                      ? "bg-slate-900 text-white border-slate-900"
                      : "bg-slate-50 text-slate-600 border-slate-200"
                  }`}
                >
                  {st === "Semua" ? "Semua" : st.split(" - ")[0]}
                </button>
              ))}
            </div>
          )}

          {filteredPhotos.length === 0 ? (
            <div className="text-center py-8 px-4 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              <ImageIcon className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm text-slate-600 font-medium">
                {loading
                  ? "Memuat foto progres..."
                  : "Belum ada foto progres harian yang diunggah."}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                Pembaruan foto lapangan harian akan tampil di bagian ini.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPhotos.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50 shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxPhoto(p)}
                    className="block w-full"
                  >
                    <img
                      src={p.imageUrl}
                      alt={p.caption}
                      className="w-full h-48 object-cover hover:opacity-95 transition"
                    />
                  </button>
                  <div className="p-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-emerald-600 whitespace-nowrap">
                        {p.date}
                      </span>
                      {p.stage && (
                        <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded font-semibold truncate">
                          {p.stage}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-800">{p.caption}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-bold text-slate-900">
              Tahapan Pelaksanaan Proyek (Milestone)
            </h3>
            <span className="text-[11px] font-semibold text-slate-500 whitespace-nowrap shrink-0">
              {projectData.durationDays} Hari Kalender
            </span>
          </div>
          <div className="space-y-3">
            {MILESTONES.map((m, idx) => {
              const state = getMilestoneState(idx + 1);
              return (
                <div
                  key={m.step}
                  className="flex items-start gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100"
                >
                  <div className="mt-0.5 shrink-0">
                    {state === "done" ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : state === "active" ? (
                      <Clock className="w-5 h-5 text-amber-500" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-slate-300 flex items-center justify-center text-[10px] font-bold text-slate-400">
                        {m.step}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-slate-800">
                        {m.title}
                      </p>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap ${
                          state === "done"
                            ? "bg-emerald-100 text-emerald-700"
                            : state === "active"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-slate-200 text-slate-500"
                        }`}
                      >
                        {state === "done"
                          ? "Selesai"
                          : state === "active"
                          ? "Berjalan"
                          : "Tahap Berikutnya"}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">{m.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {visibleCcoList.length > 0 && (
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-blue-600" />
              Catatan Pekerjaan Tambah / Kurang (CCO)
            </h3>
            <div className="space-y-2">
              {visibleCcoList.map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-start justify-between gap-3 text-sm"
                >
                  <div className="space-y-1">
                    <p className="font-medium text-slate-800">{c.desc}</p>
                    <p className="text-xs text-slate-500">
                      Status:{" "}
                      <span
                        className={
                          c.status === "Disetujui Klien"
                            ? "text-emerald-600 font-semibold"
                            : "text-amber-600 font-semibold"
                        }
                      >
                        {c.status || "Menunggu ACC Klien"}
                      </span>{" "}
                      • {c.date}
                    </p>
                    {c.status !== "Disetujui Klien" && (
                      <a
                        href={`https://wa.me/${COMPANY_WA}?text=${encodeURIComponent(
                          `Halo CV Millati Rekayasa Utama, saya ingin berdiskusi / menyetujui CCO proyek ${projectData.name}: "${c.desc}" sebesar ${formatRp(c.amount)}.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block text-[11px] font-semibold text-emerald-700 hover:underline"
                      >
                        Diskusi / ACC WA →
                      </a>
                    )}
                  </div>
                  <span className="font-bold text-slate-900 whitespace-nowrap">
                    {formatRp(c.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-slate-900 text-slate-300 rounded-2xl p-5 text-xs space-y-3 print:bg-slate-50 print:text-slate-700 print:border print:border-slate-300">
          <p className="font-bold text-white text-sm print:text-slate-900">
            CV Millati Rekayasa Utama — Design, Renovation & Construction
          </p>
          <p className="flex items-start gap-2">
            <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-emerald-400" />
            Jl. Kedungkwali VII No. 36 B, Kel. Miji, Kec. Kranggan, Kota
            Mojokerto, Jawa Timur
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            <span className="flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-emerald-400" /> 0815-5497-4033
            </span>
            <span className="flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-emerald-400" />{" "}
              millatirekayasautama@gmail.com
            </span>
          </div>
          <p className="text-[11px] text-slate-400 pt-1 border-t border-slate-800 print:border-slate-200 print:text-slate-600">
            * Masa pemeliharaan (retensi) konstruksi berlaku selama 14 hari
            kalender sejak BAST-1. Rincian teknis mengacu pada dokumen RAB resmi
            yang telah disepakati bersama.
          </p>
        </div>
      </main>
    </div>
  );
}
