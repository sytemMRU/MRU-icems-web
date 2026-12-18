"use client";

import React, { useState, useEffect } from "react";
import {
  Building2,
  Printer,
  MessageCircle,
  Camera,
  Image as ImageIcon,
  Calendar,
  FileCheck2,
  ShieldCheck,
} from "lucide-react";

const DIVISIONS = [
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
  });

  const [progressPhotos, setProgressPhotos] = useState([]);
  const [ccoList, setCcoList] = useState([]);

  useEffect(() => {
    try {
      const savedProject = localStorage.getItem("mru_project_v3");
      if (savedProject) {
        const parsed = JSON.parse(savedProject);
        // Hanya ambil field publik klien (tanpa RAP)
        setProjectData((prev) => ({
          ...prev,
          name: parsed.name || prev.name,
          location: parsed.location || prev.location,
          code: parsed.code || prev.code,
          rabAccClient: parsed.rabAccClient || prev.rabAccClient,
          progressTarget: parsed.progressTarget ?? prev.progressTarget,
          progressActual: parsed.progressActual ?? prev.progressActual,
          status: parsed.status || prev.status,
          dpPaid: Boolean(parsed.dpPaid),
          startDate: parsed.startDate || prev.startDate,
        }));
      }
      const savedPhotos = localStorage.getItem("mru_progress_photos_v3");
      if (savedPhotos) setProgressPhotos(JSON.parse(savedPhotos));
      const savedCco = localStorage.getItem("mru_cco_v3");
      if (savedCco) setCcoList(JSON.parse(savedCco));
    } catch (e) {}
  }, []);

  const formatRp = (num) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(num || 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-14">
      {/* Header Resmi Klien - Tanpa Tombol Admin/Direktur */}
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
        {/* Hero Kartu Proyek */}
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
                <Calendar className="w-3.5 h-3.5" /> Durasi Kontrak:{" "}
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

        {/* Progres & Termin */}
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
              <strong>Status:</strong> {projectData.status}
            </p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
            <h3 className="font-bold text-slate-900 mb-3">
              Skema Pembayaran Termin
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li className="flex justify-between gap-2 border-b border-slate-100 pb-2">
                <span className="text-slate-600">Termin I / DP (40%)</span>
                <span
                  className={`font-semibold text-right ${
                    projectData.dpPaid ? "text-emerald-600" : "text-amber-600"
                  }`}
                >
                  Rp 34.508.800 ({projectData.dpPaid ? "Lunas" : "Menunggu"})
                </span>
              </li>
              <li className="flex justify-between gap-2 border-b border-slate-100 pb-2">
                <span className="text-slate-600">Termin II (40%)</span>
                <span className="font-semibold text-slate-700 text-right">
                  Rp 34.508.800
                </span>
              </li>
              <li className="flex justify-between gap-2 border-b border-slate-100 pb-2">
                <span className="text-slate-600">Termin III (15%)</span>
                <span className="font-semibold text-slate-500 text-right">
                  Rp 12.940.800 (BAST-1)
                </span>
              </li>
              <li className="flex justify-between gap-2">
                <span className="text-slate-600">Retensi (5%)</span>
                <span className="font-semibold text-slate-500 text-right">
                  Rp 4.313.600 (14 hari)
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Galeri Foto Progres Harian */}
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
                Belum ada foto progres harian yang diunggah.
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
                      {p.division && (
                        <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded font-semibold">
                          Div. {p.division}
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

        {/* Lingkup Pekerjaan per Divisi (Versi Mobile-Friendly Kartu Rapi) */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="font-bold text-slate-900">
            Lingkup Pekerjaan per Divisi (Sesuai RAB)
          </h3>
          <div className="divide-y divide-slate-100">
            {DIVISIONS.map((div) => (
              <div
                key={div.id}
                className="py-3 flex items-start justify-between gap-3"
              >
                <div>
                  <p className="text-xs font-bold text-emerald-700">
                    Divisi {div.id} • Bobot {div.weight}
                  </p>
                  <p className="text-sm text-slate-800 font-medium">
                    {div.name}
                  </p>
                </div>
                <p className="text-sm font-bold text-slate-900 whitespace-nowrap">
                  {formatRp(div.budget)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Pekerjaan Tambah-Kurang / CCO */}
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
                      Status: {c.status} • {c.date}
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

        {/* Footer Kop & Tanda Tangan untuk Cetak PDF */}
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
