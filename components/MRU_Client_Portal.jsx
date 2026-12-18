"use client";

import React, { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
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
} from "lucide-react";

const PROJECT_ID = "PRJ-2026-002";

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

export default function MRU_Client_Portal() {
  const [projectData, setProjectData] = useState({
    name: "Pembangunan Kios Donat Mooi Jombang",
    location: "Kabupaten Jombang, Jawa Timur",
    code: "PRJ-2026-002",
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
  });

  const [progressPhotos, setProgressPhotos] = useState([]);
  const [ccoList, setCcoList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSupabaseData = async () => {
      try {
        // 1. Ambil data proyek
        const { data: proj } = await supabase
          .from("projects")
          .select("*")
          .eq("id", PROJECT_ID)
          .single();

        if (proj) {
          setProjectData({
            name: proj.name || "Pembangunan Kios Donat Mooi Jombang",
            location: proj.location || "Kabupaten Jombang, Jawa Timur",
            code: proj.code || PROJECT_ID,
            durationDays: proj.duration_days ?? 42,
            startDate: proj.start_date || "Menunggu SPK & DP Termin I",
            rabAccClient: Number(proj.rab_acc_client ?? 86272000),
            progressTarget: Number(proj.progress_target ?? 0),
            progressActual: Number(proj.progress_actual ?? 0),
            status:
              proj.status ||
              "Persiapan / Menunggu Termin I (DP 40% - Rp 34.508.800)",
            dpPaid: Boolean(proj.dp_paid),
            termin2Paid: Boolean(proj.termin2_paid),
            termin3Paid: Boolean(proj.termin3_paid),
            retensiPaid: Boolean(proj.retensi_paid),
          });
        }

        // 2. Ambil foto progres
        const { data: photos } = await supabase
          .from("progress_photos")
          .select("*")
          .eq("project_id", PROJECT_ID)
          .order("created_at", { ascending: false });

        if (photos) {
          setProgressPhotos(
            photos.map((p) => ({
              id: p.id,
              date: p.date,
              stage: p.stage,
              caption: p.caption,
              imageUrl: p.image_url,
            }))
          );
        }

        // 3. Ambil catatan CCO
        const { data: cco } = await supabase
          .from("cco_items")
          .select("*")
          .eq("project_id", PROJECT_ID)
          .order("created_at", { ascending: false });

        if (cco) {
          setCcoList(
            cco.map((c) => ({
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
    };

    fetchSupabaseData();

    // Langganan real-time agar otomatis update saat Admin mengubah data
    const channel = supabase
      .channel("mru-client-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "projects" },
        () => fetchSupabaseData()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "progress_photos" },
        () => fetchSupabaseData()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "cco_items" },
        () => fetchSupabaseData()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const formatRp = (num) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(num || 0);

  const getMilestoneState = (stepNum) => {
    const p = projectData.progressActual;
    if (stepNum === 1) return p >= 10 || projectData.dpPaid ? "done" : "active";
    if (stepNum === 2) return p >= 35 ? "done" : p >= 10 ? "active" : "pending";
    if (stepNum === 3) return p >= 65 ? "done" : p >= 35 ? "active" : "pending";
    if (stepNum === 4) return p >= 95 ? "done" : p >= 65 ? "active" : "pending";
    return p >= 100 ? "done" : p >= 95 ? "active" : "pending";
  };

  const terminItems = [
    {
      label: "Termin I / DP (40%)",
      sub: "SPK & Pemesanan Material",
      amount: "Rp 34.508.800",
      paid: projectData.dpPaid,
      paidText: "Lunas",
      unpaidText: "Menunggu",
      unpaidStyle: "bg-amber-100 text-amber-700",
    },
    {
      label: "Termin II (40%)",
      sub: "Struktur, Atap, Plafon & Granit",
      amount: "Rp 34.508.800",
      paid: projectData.termin2Paid,
      paidText: "Lunas",
      unpaidText: "Belum Jatuh Tempo",
      unpaidStyle: "bg-slate-100 text-slate-500",
    },
    {
      label: "Termin III (15%)",
      sub: "Saat BAST-1 Selesai",
      amount: "Rp 12.940.800",
      paid: projectData.termin3Paid,
      paidText: "Lunas",
      unpaidText: "Belum Jatuh Tempo",
      unpaidStyle: "bg-slate-100 text-slate-500",
    },
    {
      label: "Retensi (5%)",
      sub: "14 Hari Masa Pemeliharaan",
      amount: "Rp 4.313.600",
      paid: projectData.retensiPaid,
      paidText: "Selesai (BAST-2)",
      unpaidText: "Garansi BAST-2",
      unpaidStyle: "bg-slate-100 text-slate-500",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-14">
      <header className="bg-slate-900 text-white shadow-sm print:bg-white print:text-slate-900 print:border-b print:border-slate-300">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-500 text-white p-2 rounded-xl print:bg-slate-900">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold text-base leading-tight">
                CV MILLATI REKAYASA UTAMA
              </h1>
              <p className="text-[11px] text-slate-300 print:text-slate-600">
                Portal Pemantauan Proyek Klien • Mojokerto, Jawa Timur
              </p>
            </div>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] bg-emerald-600/20 text-emerald-300 border border-emerald-500/30 px-2.5 py-1 rounded-full print:hidden">
            <ShieldCheck className="w-3.5 h-3.5" /> Akses Klien Resmi
          </span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 mt-6 space-y-5">
        <div className="bg-emerald-600 text-white rounded-2xl p-6 shadow-sm print:bg-white print:text-slate-900 print:border print:border-slate-300">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[11px] uppercase tracking-wider bg-emerald-700/80 px-2.5 py-1 rounded-full font-semibold print:bg-slate-100 print:text-slate-800">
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
            <div className="bg-white/15 backdrop-blur rounded-xl p-4 text-left sm:text-right print:bg-slate-50 print:border print:border-slate-200">
              <p className="text-xs text-emerald-100 print:text-slate-600">
                Nilai RAB Kontrak (Sudah Di-ACC)
              </p>
              <p className="text-2xl font-bold">
                {formatRp(projectData.rabAccClient)}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2 print:hidden">
            <button
              onClick={() => window.print()}
              className="bg-white text-emerald-700 hover:bg-emerald-50 px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" /> Cetak / Simpan Laporan PDF
            </button>
            <a
              href="https://wa.me/6281554974033?text=Halo%20CV%20Millati%20Rekayasa%20Utama%2C%20saya%20ingin%20berdiskusi%20terkait%20progres%20proyek%20Kios%20Donat%20Mooi%20Jombang."
              target="_blank"
              rel="noopener noreferrer"
              className="bg-emerald-800 hover:bg-emerald-900 text-white px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5"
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
                style={{ width: `${projectData.progressActual}%` }}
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
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-900">{t.amount}</p>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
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
          </div>
        </div>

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
                  <div className="p-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-emerald-600">
                        {p.date}
                      </span>
                      {p.stage && (
                        <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded font-semibold">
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
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900">
              Tahapan Pelaksanaan Proyek (Milestone)
            </h3>
            <span className="text-[11px] font-semibold text-slate-500">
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
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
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

        {ccoList.length > 0 && (
          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
            <h3 className="font-bold text-slate-900 flex items-center gap-2">
              <FileCheck2 className="w-5 h-5 text-blue-600" />
              Catatan Pekerjaan Tambah / Kurang (CCO)
            </h3>
            <div className="space-y-2">
              {ccoList.map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-start justify-between gap-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-slate-800">{c.desc}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Status:{" "}
                      <span
                        className={
                          c.status === "Disetujui Klien"
                            ? "text-emerald-600 font-semibold"
                            : c.status === "Dibatalkan"
                            ? "text-rose-600 font-semibold"
                            : "text-amber-600 font-semibold"
                        }
                      >
                        {c.status}
                      </span>{" "}
                      • {c.date}
                    </p>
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
          <p className="text-[11px] text-slate-400 border-t border-slate-700 pt-2.5 print:border-slate-300 print:text-slate-600">
            * Masa pemeliharaan (retensi) konstruksi berlaku selama 14 hari
            kalender sejak BAST-1. Rincian teknis mengacu pada dokumen RAB resmi
            yang telah disepakati bersama.
          </p>
        </div>

        <div className="hidden print:grid grid-cols-2 gap-8 pt-8 text-xs text-center text-slate-700">
          <div>
            <p>Menyetujui,</p>
            <p className="font-bold mt-1">Pemberi Tugas / Owner</p>
            <div className="h-16" />
            <p>( ........................................ )</p>
          </div>
          <div>
            <p>Mojokerto, {new Date().toLocaleDateString("id-ID")}</p>
            <p className="font-bold mt-1">CV Millati Rekayasa Utama</p>
            <div className="h-16" />
            <p className="font-bold">Muhammad Wildan Mukhollad</p>
            <p>Direktur</p>
          </div>
        </div>
      </main>
    </div>
  );
}
