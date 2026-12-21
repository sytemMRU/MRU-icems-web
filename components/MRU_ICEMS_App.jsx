"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  Bell,
  Building2,
  Camera,
  ChevronDown,
  ChevronUp,
  Download,
  ExternalLink,
  FileText,
  FolderPlus,
  Lock,
  LogOut,
  MessageCircle,
  Pencil,
  Plus,
  Receipt,
  Save,
  Trash2,
  TrendingUp,
  Upload,
  Wallet,
  X,
} from "lucide-react";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  "";

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const DEFAULT_PROJECT_ID = "PRJ-2026-002";
const DIRECTOR_EMAIL = "millatirekayasautama@gmail.com";
const ADMIN_EMAIL = "adminmillatirekayasautama@gmail.com";

const STAGE_OPTIONS = [
  "Tahap 1 - Persiapan & Pengukuran",
  "Tahap 2 - Pekerjaan Struktur & Dinding",
  "Tahap 3 - Atap, Plafon & Elektrikal",
  "Tahap 4 - Finishing, Cat & Pembersihan",
];

const formatRupiah = (value) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const formatShortDate = () =>
  new Date().toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

const formatLongDate = () =>
  new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const generateNextProjectId = (list) => {
  const year = new Date().getFullYear();
  const maxNum = list.reduce((max, item) => {
    const match = String(item.id || "").match(/PRJ-\d{4}-(\d+)/);
    if (!match) return max;
    const n = parseInt(match[1], 10);
    return Number.isFinite(n) && n > max ? n : max;
  }, 0);
  return `PRJ-${year}-${String(maxNum + 1).padStart(3, "0")}`;
};

async function compressImage(file, maxWidth = 1200, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => reject(new Error("Format gambar tidak didukung."));
      img.onload = () => {
        const canvas = document.createElement("canvas");
        let { width, height } = img;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error("Gagal mengompres gambar."));
              return;
            }
            resolve(blob);
          },
          "image/jpeg",
          quality
        );
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function MRU_ICEMS_App() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Navigation: "client" | "director" | "admin" | "login"
  const [viewMode, setViewMode] = useState("client");

  // Multi-project state
  const [projectsList, setProjectsList] = useState([]);
  const [selectedProjectId, setSelectedProjectId] =
    useState(DEFAULT_PROJECT_ID);

  // Modal Tambah Proyek Baru
  const [showNewProjectModal, setShowNewProjectModal] = useState(false);
  const [newProjId, setNewProjId] = useState("");
  const [newProjName, setNewProjName] = useState("");
  const [newProjRab, setNewProjRab] = useState("");
  const [newProjRap, setNewProjRap] = useState("");
  const [creatingProject, setCreatingProject] = useState(false);

  // Data from Supabase for active project
  const [project, setProject] = useState({
    id: DEFAULT_PROJECT_ID,
    name: "Pembangunan Kios Donat Mooi Jombang",
    rab_contract: 86272000,
    rap_internal: 69000000,
    plan_progress: 0,
    actual_progress: 0,
    status: "Berjalan",
    termin_1_status: "Menunggu",
    termin_2_status: "Belum",
    termin_3_status: "Belum",
    retention_status: "Garansi",
    termin_1_proof_url: null,
    termin_2_proof_url: null,
    termin_3_proof_url: null,
    retention_proof_url: null,
  });
  const [expenses, setExpenses] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [ccoItems, setCcoItems] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [showCancelledCco, setShowCancelledCco] = useState(false);

  // Director form states
  const [rapInput, setRapInput] = useState("69000000");
  const [planInput, setPlanInput] = useState("0");
  const [actualInput, setActualInput] = useState("0");
  const [statusInput, setStatusInput] = useState("Berjalan");
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingProofField, setUploadingProofField] = useState(null);

  // Photo upload states
  const [photoStage, setPhotoStage] = useState(STAGE_OPTIONS[0]);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoCaption, setPhotoCaption] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Expense form states
  const [expCategory, setExpCategory] = useState("Material");
  const [expVendor, setExpVendor] = useState("");
  const [expDesc, setExpDesc] = useState("");
  const [expAmount, setExpAmount] = useState("");
  const [expReceipt, setExpReceipt] = useState(null);
  const [savingExpense, setSavingExpense] = useState(false);
  const [editingExpenseId, setEditingExpenseId] = useState(null);

  // CCO form states
  const [ccoDesc, setCcoDesc] = useState("");
  const [ccoAmount, setCcoAmount] = useState("");
  const [savingCco, setSavingCco] = useState(false);
  const [updatingCcoId, setUpdatingCcoId] = useState(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlProjId = params.get("id");
      if (urlProjId) {
        setSelectedProjectId(urlProjId);
      }
      if (params.get("view") === "client") {
        setViewMode("client");
      } else if (params.get("view") === "login") {
        setViewMode("login");
      }
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const currentSession = data?.session || null;
      setSession(currentSession);
      if (currentSession) {
        const userEmail = currentSession.user?.email?.toLowerCase() || "";
        if (typeof window !== "undefined") {
          const params = new URLSearchParams(window.location.search);
          if (params.get("view") !== "client") {
            setViewMode(userEmail === DIRECTOR_EMAIL ? "director" : "admin");
          }
        }
      }
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        setSession(newSession);
        if (newSession) {
          const userEmail = newSession.user?.email?.toLowerCase() || "";
          setViewMode(userEmail === DIRECTOR_EMAIL ? "director" : "admin");
        } else {
          setViewMode("client");
        }
      }
    );

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const userEmail = session?.user?.email?.toLowerCase() || "";
  const isDirector = userEmail === DIRECTOR_EMAIL;

  const loadProjectsList = async () => {
    const { data, error } = await supabase
      .from("projects")
      .select("id, name")
      .order("id", { ascending: false });
    if (!error && data && data.length > 0) {
      setProjectsList(data);
      return data;
    }
    return [];
  };

  const loadAllData = async (targetProjectId = selectedProjectId) => {
    setDataLoading(true);
    try {
      await loadProjectsList();

      const [projRes, expRes, photoRes, ccoRes] = await Promise.all([
        supabase
          .from("projects")
          .select("*")
          .eq("id", targetProjectId)
          .maybeSingle(),
        supabase
          .from("expenses")
          .select("*")
          .eq("project_id", targetProjectId)
          .order("created_at", { ascending: false }),
        supabase
          .from("progress_photos")
          .select("*")
          .eq("project_id", targetProjectId)
          .order("created_at", { ascending: false }),
        supabase
          .from("cco_items")
          .select("*")
          .eq("project_id", targetProjectId)
          .order("created_at", { ascending: false }),
      ]);

      if (projRes.data) {
        setProject((prev) => ({ ...prev, ...projRes.data }));
        setRapInput(String(projRes.data.rap_internal ?? 0));
        setPlanInput(String(projRes.data.plan_progress ?? 0));
        setActualInput(String(projRes.data.actual_progress ?? 0));
        setStatusInput(projRes.data.status || "Berjalan");
      }
      setExpenses(!expRes.error && expRes.data ? expRes.data : []);
      setPhotos(!photoRes.error && photoRes.data ? photoRes.data : []);
      setCcoItems(!ccoRes.error && ccoRes.data ? ccoRes.data : []);
    } catch (err) {
      console.error("Gagal memuat data:", err);
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    loadAllData(selectedProjectId);
  }, [session, selectedProjectId]);

  const openNewProjectModal = () => {
    const suggestedId = generateNextProjectId(projectsList);
    setNewProjId(suggestedId);
    setNewProjName("");
    setNewProjRab("");
    setNewProjRap("");
    setShowNewProjectModal(true);
  };

  const handleCreateNewProject = async (e) => {
    e.preventDefault();
    const idClean = newProjId.trim().toUpperCase();
    const nameClean = newProjName.trim();
    const rabVal = Number(newProjRab) || 0;
    const rapVal = Number(newProjRap) || 0;

    if (!idClean || !nameClean) {
      alert("ID Proyek dan Nama Proyek wajib diisi.");
      return;
    }

    setCreatingProject(true);
    try {
      const { error } = await supabase.from("projects").insert([
        {
          id: idClean,
          name: nameClean,
          rab_contract: rabVal,
          rap_internal: rapVal,
          plan_progress: 0,
          actual_progress: 0,
          status: "Berjalan",
          termin_1_status: "Menunggu",
          termin_2_status: "Belum",
          termin_3_status: "Belum",
          retention_status: "Garansi",
        },
      ]);

      if (error) throw error;

      setShowNewProjectModal(false);
      await loadProjectsList();
      setSelectedProjectId(idClean);
      alert(`Proyek baru "${nameClean}" (${idClean}) berhasil dibuat!`);
    } catch (err) {
      alert("Gagal membuat proyek baru: " + (err.message || err));
    } finally {
      setCreatingProject(false);
    }
  };

  const totalExpenses = useMemo(
    () => expenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
    [expenses]
  );

  const sisaRap = useMemo(
    () => (Number(project.rap_internal) || 0) - totalExpenses,
    [project.rap_internal, totalExpenses]
  );

  const plannedMargin = useMemo(
    () =>
      (Number(project.rab_contract) || 0) - (Number(project.rap_internal) || 0),
    [project.rab_contract, project.rap_internal]
  );

  const activeCcoItems = useMemo(
    () =>
      ccoItems.filter(
        (i) => (i.status || "Menunggu ACC Klien") === "Menunggu ACC Klien"
      ),
    [ccoItems]
  );

  const approvedCcoItems = useMemo(
    () => ccoItems.filter((i) => i.status === "Disetujui Klien"),
    [ccoItems]
  );

  const cancelledCcoItems = useMemo(
    () => ccoItems.filter((i) => i.status === "Dibatalkan"),
    [ccoItems]
  );

  const approvedCcoTotal = useMemo(
    () => approvedCcoItems.reduce((sum, i) => sum + (Number(i.amount) || 0), 0),
    [approvedCcoItems]
  );

  const activePaymentAlert = useMemo(() => {
    const rab = Number(project.rab_contract) || 0;
    const progress = Number(project.actual_progress) || 0;

    if (progress >= 100 && project.termin_3_status === "Lunas") {
      return null;
    }

    if (progress >= 95 && project.termin_3_status !== "Lunas") {
      return {
        title: "Pengingat Pembayaran Termin III (15%)",
        amount: Math.round(rab * 0.15),
        message: `Progres lapangan telah mencapai ${progress}% (menjelang BAST-1). Mohon proses pembayaran Termin III agar penyelesaian akhir berjalan lancar. Sisa 5% (Retensi) tetap menjadi garansi masa pemeliharaan.`,
      };
    }

    if (
      progress >= 35 &&
      progress < 95 &&
      project.termin_2_status !== "Lunas"
    ) {
      return {
        title: "Pengingat Pembayaran Termin II (40%)",
        amount: Math.round(rab * 0.4),
        message: `Progres lapangan telah mencapai ${progress}%. Mohon lakukan pembayaran Termin II agar ritme pengerjaan struktur, atap, plafon & granit serta kelancaran material tetap terjaga.`,
      };
    }

    if (progress < 35 && project.termin_1_status === "Menunggu") {
      return {
        title: "Pengingat Pembayaran Termin I (DP 40%)",
        amount: Math.round(rab * 0.4),
        message:
          "Mohon lakukan pembayaran DP 40% agar pekerjaan persiapan dan pengadaan material dapat segera dimulai.",
      };
    }

    return null;
  }, [project]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      setLoginError(error.message || "Email atau password salah.");
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setViewMode("client");
  };

  const handleUploadTerminProof = async (proofField, file) => {
    if (!file) return;
    setUploadingProofField(proofField);
    try {
      const compressed = await compressImage(file, 1200, 0.78);
      const fileName = `termin_proofs/${selectedProjectId}_${proofField}_${Date.now()}.jpg`;
      const { error: upErr } = await supabase.storage
        .from("mru-uploads")
        .upload(fileName, compressed, { contentType: "image/jpeg" });
      if (upErr) throw upErr;

      const { data: urlData } = supabase.storage
        .from("mru-uploads")
        .getPublicUrl(fileName);
      const publicUrl = urlData?.publicUrl || "";

      const { error: dbErr } = await supabase
        .from("projects")
        .update({ [proofField]: publicUrl })
        .eq("id", selectedProjectId);
      if (dbErr) throw dbErr;

      setProject((prev) => ({ ...prev, [proofField]: publicUrl }));
      alert("Foto bukti pembayaran berhasil diunggah & tampil di Portal Klien!");
    } catch (err) {
      alert("Gagal mengunggah bukti pembayaran: " + (err.message || err));
    } finally {
      setUploadingProofField(null);
    }
  };

  const handleAddPhoto = async () => {
    if (!photoFile) {
      alert("Pilih atau ambil foto terlebih dahulu.");
      return;
    }
    setUploadingPhoto(true);
    try {
      const compressed = await compressImage(photoFile);
      const fileName = `progress/${selectedProjectId}_${Date.now()}.jpg`;
      const { error: uploadError } = await supabase.storage
        .from("mru-uploads")
        .upload(fileName, compressed, { contentType: "image/jpeg" });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("mru-uploads")
        .getPublicUrl(fileName);
      const publicUrl = urlData?.publicUrl || "";

      const { error: insertError } = await supabase
        .from("progress_photos")
        .insert([
          {
            project_id: selectedProjectId,
            date: formatLongDate(),
            stage: photoStage,
            caption: photoCaption.trim() || "Update progres lapangan",
            image_url: publicUrl,
          },
        ]);

      if (insertError) throw insertError;

      setPhotoFile(null);
      setPhotoCaption("");
      await loadAllData(selectedProjectId);
      alert("Foto progres berhasil diunggah!");
    } catch (err) {
      alert("Gagal mengunggah foto: " + (err.message || err));
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleDeletePhoto = async (photo) => {
    if (!confirm("Hapus foto progres ini?")) return;
    try {
      const { error } = await supabase
        .from("progress_photos")
        .delete()
        .eq("id", photo.id);
      if (error) throw error;
      await loadAllData(selectedProjectId);
    } catch (err) {
      alert("Gagal menghapus foto: " + (err.message || err));
    }
  };

  const handleSaveExpense = async (e) => {
    e.preventDefault();
    if (!expAmount || Number(expAmount) <= 0) {
      alert("Masukkan nominal pengeluaran yang valid.");
      return;
    }
    setSavingExpense(true);
    try {
      let receiptUrl = null;
      if (expReceipt) {
        const compressed = await compressImage(expReceipt, 1000, 0.7);
        const fileName = `receipts/${selectedProjectId}_${Date.now()}.jpg`;
        const { error: upErr } = await supabase.storage
          .from("mru-uploads")
          .upload(fileName, compressed, { contentType: "image/jpeg" });
        if (upErr) throw upErr;
        const { data: urlData } = supabase.storage
          .from("mru-uploads")
          .getPublicUrl(fileName);
        receiptUrl = urlData?.publicUrl || null;
      }

      if (editingExpenseId) {
        const updatePayload = {
          category: expCategory,
          vendor: expVendor.trim(),
          description: expDesc.trim(),
          amount: Number(expAmount),
        };
        if (receiptUrl) updatePayload.receipt_url = receiptUrl;

        const { error } = await supabase
          .from("expenses")
          .update(updatePayload)
          .eq("id", editingExpenseId);
        if (error) throw error;
        setEditingExpenseId(null);
      } else {
        const { error } = await supabase.from("expenses").insert([
          {
            project_id: selectedProjectId,
            date: formatShortDate(),
            category: expCategory,
            vendor: expVendor.trim(),
            description: expDesc.trim(),
            amount: Number(expAmount),
            receipt_url: receiptUrl,
          },
        ]);
        if (error) throw error;
      }

      setExpVendor("");
      setExpDesc("");
      setExpAmount("");
      setExpReceipt(null);
      await loadAllData(selectedProjectId);
      alert("Catatan pengeluaran berhasil disimpan!");
    } catch (err) {
      alert("Gagal menyimpan pengeluaran: " + (err.message || err));
    } finally {
      setSavingExpense(false);
    }
  };

  const handleEditExpense = (item) => {
    setEditingExpenseId(item.id);
    setExpCategory(item.category || "Material");
    setExpVendor(item.vendor || "");
    setExpDesc(item.description || "");
    setExpAmount(String(item.amount || ""));
    window.scrollTo({ top: 300, behavior: "smooth" });
  };

  const handleDeleteExpense = async (id) => {
    if (!confirm("Hapus catatan pengeluaran ini?")) return;
    try {
      const { error } = await supabase.from("expenses").delete().eq("id", id);
      if (error) throw error;
      await loadAllData(selectedProjectId);
    } catch (err) {
      alert("Gagal menghapus pengeluaran: " + (err.message || err));
    }
  };

  const handleAddCco = async (e) => {
    e.preventDefault();
    if (!ccoDesc.trim() || !ccoAmount) {
      alert("Lengkapi rincian dan estimasi biaya CCO.");
      return;
    }
    setSavingCco(true);
    try {
      const { error } = await supabase.from("cco_items").insert([
        {
          project_id: selectedProjectId,
          date: formatShortDate(),
          description: ccoDesc.trim(),
          amount: Number(ccoAmount),
          status: "Menunggu ACC Klien",
          applied_amount: 0,
        },
      ]);
      if (error) throw error;
      setCcoDesc("");
      setCcoAmount("");
      await loadAllData(selectedProjectId);
      alert("Item CCO berhasil ditambahkan!");
    } catch (err) {
      alert("Gagal menambah CCO: " + (err.message || err));
    } finally {
      setSavingCco(false);
    }
  };

  const handleUpdateCcoStatus = async (item, newStatus) => {
    if (!item?.id) {
      alert("ID item CCO tidak ditemukan.");
      return;
    }
    setUpdatingCcoId(item.id);
    try {
      const amount = Number(item.amount) || 0;
      const prevApplied = Number(item.applied_amount) || 0;
      const targetApplied = newStatus === "Disetujui Klien" ? amount : 0;
      const delta = targetApplied - prevApplied;

      const { data: updatedCco, error: ccoErr } = await supabase
        .from("cco_items")
        .update({ status: newStatus, applied_amount: targetApplied })
        .eq("id", item.id)
        .select();

      if (ccoErr) throw ccoErr;
      if (!updatedCco || updatedCco.length === 0) {
        throw new Error(
          "Tidak ada baris CCO yang terubah. Pastikan Anda login sebagai Direktur."
        );
      }

      let nextRab = Number(project.rab_contract) || 0;
      let nextRap = Number(project.rap_internal) || 0;

      if (delta !== 0) {
        nextRab = Math.max(0, nextRab + delta);
        nextRap = Math.max(0, nextRap + delta);

        const { error: projErr } = await supabase
          .from("projects")
          .update({ rab_contract: nextRab, rap_internal: nextRap })
          .eq("id", selectedProjectId);

        if (projErr) throw projErr;
      }

      setCcoItems((prev) =>
        prev.map((row) =>
          row.id === item.id
            ? { ...row, status: newStatus, applied_amount: targetApplied }
            : row
        )
      );

      if (delta !== 0) {
        setProject((prev) => ({
          ...prev,
          rab_contract: nextRab,
          rap_internal: nextRap,
        }));
        setRapInput(String(nextRap));
      }

      const deltaNote =
        delta > 0
          ? `\nRAB & RAP otomatis bertambah ${formatRupiah(delta)}.`
          : delta < 0
          ? `\nRAB & RAP otomatis dikurangi ${formatRupiah(Math.abs(delta))}.`
          : "";

      alert(`Status CCO berhasil diubah menjadi: ${newStatus}.${deltaNote}`);
    } catch (err) {
      alert("Gagal mengubah status CCO: " + (err.message || err));
    } finally {
      setUpdatingCcoId(null);
    }
  };

  const handleSaveProjectSettings = async () => {
    setSavingSettings(true);
    try {
      const newActual = Number(actualInput) || 0;
      const updatePayload = {
        rap_internal: Number(rapInput) || 0,
        plan_progress: Number(planInput) || 0,
        actual_progress: newActual,
        status: statusInput,
      };

      let autoAlertMsg = "";

      if (newActual >= 100) {
        updatePayload.termin_1_status = "Lunas";
        updatePayload.termin_2_status = "Lunas";
        updatePayload.termin_3_status = "Lunas";
        updatePayload.status = "Selesai — Masa Pemeliharaan (Retensi 5%)";
        autoAlertMsg =
          "\n\n✅ Otomatis: Progres 100% — Termin I, II, III diset LUNAS & Status Proyek menjadi Masa Pemeliharaan (Retensi 5%).";
      } else if (newActual >= 95) {
        updatePayload.termin_1_status = "Lunas";
        updatePayload.termin_2_status = "Lunas";
        if (project.termin_3_status !== "Lunas") {
          updatePayload.termin_3_status = "Menunggu";
        }
        updatePayload.status = "Finishing — Menunggu Termin III (15%)";
        autoAlertMsg =
          "\n\n🔔 Otomatis: Progres ≥ 95% — Termin I & II diset LUNAS, Termin III menjadi MENUNGGU, dan Status Proyek menjadi Finishing.";
      } else if (newActual >= 35) {
        updatePayload.termin_1_status = "Lunas";
        if (project.termin_2_status !== "Lunas") {
          updatePayload.termin_2_status = "Menunggu";
          updatePayload.status = "Berjalan — Menunggu Termin II (40%)";
        } else {
          updatePayload.status = "Berjalan";
        }
        autoAlertMsg =
          "\n\n🔔 Otomatis: Progres ≥ 35% — Termin I diset LUNAS, Termin II menjadi MENUNGGU, dan Status Proyek otomatis diperbarui.";
      } else if (newActual === 0) {
        updatePayload.termin_1_status = "Menunggu";
        updatePayload.termin_2_status = "Belum";
        updatePayload.termin_3_status = "Belum";
        updatePayload.retention_status = "Garansi";
        updatePayload.status = "Berjalan";
        autoAlertMsg =
          "\n\n🔄 Otomatis: Progres di-reset ke 0% — Termin I menjadi MENUNGGU, Termin II & III menjadi BELUM.";
      } else if (newActual > 0) {
        if (
          !statusInput ||
          statusInput.toLowerCase().includes("menunggu termin i")
        ) {
          updatePayload.status = "Berjalan";
        }
      }

      const { error } = await supabase
        .from("projects")
        .update(updatePayload)
        .eq("id", selectedProjectId);

      if (error) throw error;
      await loadAllData(selectedProjectId);
      alert("Pengaturan proyek berhasil disimpan!" + autoAlertMsg);
    } catch (err) {
      alert("Gagal menyimpan pengaturan: " + (err.message || err));
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSendWhatsAppReminder = () => {
    const portalUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}?view=client&id=${encodeURIComponent(
            selectedProjectId
          )}`
        : "";
    const progress = Number(project.actual_progress) || 0;
    const alertInfo = activePaymentAlert;

    let text = `Halo Bapak/Ibu, berikut update terbaru proyek *${project.name}* (${selectedProjectId}):\n\n• Realisasi Progres: *${progress}%*\n• Status: *${project.status || "Berjalan"}*\n`;

    if (alertInfo) {
      text += `\n🔔 *${alertInfo.title}*\nNominal: *${formatRupiah(
        alertInfo.amount
      )}*\n${alertInfo.message}\n`;
    }

    text += `\nCek dokumentasi foto progres & bukti pembayaran secara real-time di Portal Klien:\n${portalUrl}\n\nTerima kasih.\n*CV Millati Rekayasa Utama*`;

    window.open(
      `https://wa.me/?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const cycleTerminStatus = async (field, currentVal) => {
    const order =
      field === "retention_status"
        ? ["Garansi", "Lunas"]
        : ["Belum", "Menunggu", "Lunas"];
    const nextIdx = (order.indexOf(currentVal) + 1) % order.length;
    const nextVal = order[nextIdx];
    try {
      const { error } = await supabase
        .from("projects")
        .update({ [field]: nextVal })
        .eq("id", selectedProjectId);
      if (error) throw error;
      setProject((prev) => ({ ...prev, [field]: nextVal }));
    } catch (err) {
      alert("Gagal mengubah status termin: " + (err.message || err));
    }
  };

  const handleExportCSV = () => {
    const headers = [
      "Tanggal",
      "Kategori",
      "Toko / Tukang",
      "Rincian",
      "Nominal (Rp)",
      "Link Nota",
    ];
    const rows = expenses.map((e) => [
      e.date || "",
      e.category || "",
      `"${(e.vendor || "").replace(/"/g, '""')}"`,
      `"${(e.description || "").replace(/"/g, '""')}"`,
      Number(e.amount) || 0,
      e.receipt_url || "",
    ]);
    const csvContent =
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n") +
      `\n,,,TOTAL BELANJA,${totalExpenses},`;
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `Rekap_Belanja_${selectedProjectId}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600 text-sm">
        Memuat MRU ICEMS...
      </div>
    );
  }

  // LOGIN SCREEN
  if (viewMode === "login" && !session) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-400 flex items-center justify-center text-slate-900">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-bold text-slate-900 text-lg">MRU ICEMS</h1>
              <p className="text-xs text-slate-500">Login Panel Internal</p>
            </div>
          </div>

          {loginError && (
            <div className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg p-2.5">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-3">
            <input
              type="email"
              required
              placeholder="Email akun"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
            />
            <input
              type="password"
              required
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
            />
            <button
              type="submit"
              className="w-full bg-slate-900 text-white rounded-xl py-2.5 text-sm font-semibold hover:bg-slate-800"
            >
              Masuk
            </button>
          </form>

          <button
            onClick={() => setViewMode("client")}
            className="w-full text-xs text-slate-500 hover:text-slate-800 pt-1"
          >
            ← Kembali ke Portal Klien
          </button>
        </div>
      </div>
    );
  }

  // CLIENT PORTAL
  if (viewMode === "client" || !session) {
    return (
      <div className="min-h-screen bg-slate-50 pb-12">
        <header className="bg-slate-900 text-white px-4 py-4 shadow">
          <div className="max-w-lg mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-900 flex items-center justify-center">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-bold text-base leading-tight">
                  MRU ICEMS — Portal Klien
                </h1>
                <p className="text-xs text-slate-300">{project.name}</p>
              </div>
            </div>
            {session ? (
              <button
                onClick={() => setViewMode(isDirector ? "director" : "admin")}
                className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1.5 rounded-lg font-medium"
              >
                Panel Internal
              </button>
            ) : (
              <button
                onClick={() => setViewMode("login")}
                className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1.5 rounded-lg font-medium flex items-center gap-1"
              >
                <Lock className="w-3.5 h-3.5" /> Internal
              </button>
            )}
          </div>
        </header>

        <main className="max-w-lg mx-auto p-4 space-y-4">
          {activePaymentAlert && (
            <div className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-4 shadow-sm space-y-1.5">
              <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                <Bell className="w-4 h-4 text-amber-600 shrink-0" />
                <span>{activePaymentAlert.title}</span>
              </div>
              <p className="text-lg font-extrabold text-amber-950">
                {formatRupiah(activePaymentAlert.amount)}
              </p>
              <p className="text-xs text-amber-800 leading-relaxed">
                {activePaymentAlert.message}
              </p>
            </div>
          )}

          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs text-slate-500 font-medium">
                Status Proyek
              </span>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-right">
                {project.status || "Berjalan"}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-50 rounded-xl p-3">
                <p className="text-xs text-slate-500">Rencana Progres</p>
                <p className="text-lg font-bold text-slate-900">
                  {project.plan_progress || 0}%
                </p>
              </div>
              <div className="bg-emerald-50 rounded-xl p-3">
                <p className="text-xs text-emerald-700">Realisasi Lapangan</p>
                <p className="text-lg font-bold text-emerald-700">
                  {project.actual_progress || 0}%
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3">
            <h2 className="font-bold text-slate-900 text-sm">
              Jadwal & Status Termin
            </h2>
            {[
              {
                label: "Termin I (DP 40%)",
                desc: "Persiapan & Pengukuran",
                amount: Math.round((project.rab_contract || 0) * 0.4),
                status: project.termin_1_status || "Menunggu",
                proofUrl: project.termin_1_proof_url,
              },
              {
                label: "Termin II (40%)",
                desc: "Struktur, Atap, Plafon & Granit",
                amount: Math.round((project.rab_contract || 0) * 0.4),
                status: project.termin_2_status || "Belum",
                proofUrl: project.termin_2_proof_url,
              },
              {
                label: "Termin III (15%)",
                desc: "Saat BAST-1 Selesai",
                amount: Math.round((project.rab_contract || 0) * 0.15),
                status: project.termin_3_status || "Belum",
                proofUrl: project.termin_3_proof_url,
              },
              {
                label: "Retensi (5%)",
                desc: "14 Hari Masa Pemeliharaan",
                amount: Math.round((project.rab_contract || 0) * 0.05),
                status: project.retention_status || "Garansi",
                proofUrl: project.retention_proof_url,
              },
            ].map((t, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between border-t border-slate-100 pt-2.5 first:border-0 first:pt-0 gap-2"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {t.label}
                  </p>
                  <p className="text-xs text-slate-500">{t.desc}</p>
                  {t.proofUrl && (
                    <a
                      href={t.proofUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline mt-0.5"
                    >
                      <Receipt className="w-3 h-3" /> Lihat Bukti Pembayaran
                    </a>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-slate-900">
                    {formatRupiah(t.amount)}
                  </p>
                  <span
                    className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                      t.status === "Lunas"
                        ? "bg-emerald-100 text-emerald-700"
                        : t.status === "Menunggu"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {t.status}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-emerald-600" />
                <h2 className="font-bold text-slate-900 text-sm">
                  Dokumentasi Progres Lapangan Harian
                </h2>
              </div>
              <span className="text-xs text-slate-500">
                {photos.length} foto
              </span>
            </div>

            {photos.length === 0 ? (
              <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center text-slate-500 text-xs">
                Belum ada foto progres harian yang diunggah.
              </div>
            ) : (
              <div className="space-y-3">
                {photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="rounded-xl overflow-hidden border border-slate-200"
                  >
                    <img
                      src={photo.image_url}
                      alt={photo.caption || "Progres lapangan"}
                      className="w-full h-56 object-cover bg-slate-100"
                    />
                    <div className="p-3 space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-emerald-700 font-semibold">
                          {photo.date}
                        </span>
                        <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                          {photo.stage}
                        </span>
                      </div>
                      <p className="text-sm text-slate-800">{photo.caption}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    );
  }

  // MODAL TAMBAH PROYEK BARU
  const renderNewProjectModal = () =>
    showNewProjectModal && (
      <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderPlus className="w-5 h-5 text-amber-500" />
              <h2 className="font-bold text-slate-900 text-base">
                Buat Proyek Baru
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowNewProjectModal(false)}
              className="text-slate-400 hover:text-slate-700"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleCreateNewProject} className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-slate-600">
                ID Proyek
              </label>
              <input
                type="text"
                required
                value={newProjId}
                onChange={(e) => setNewProjId(e.target.value)}
                placeholder="PRJ-2026-003"
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm mt-1 uppercase"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-slate-600">
                Nama Proyek
              </label>
              <input
                type="text"
                required
                value={newProjName}
                onChange={(e) => setNewProjName(e.target.value)}
                placeholder="Contoh: Renovasi Rumah Bapak Budi Mojokerto"
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm mt-1"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-600">
                  RAB Kontrak (Rp)
                </label>
                <input
                  type="number"
                  required
                  value={newProjRab}
                  onChange={(e) => setNewProjRab(e.target.value)}
                  placeholder="100000000"
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">
                  RAP Internal (Rp)
                </label>
                <input
                  type="number"
                  required
                  value={newProjRap}
                  onChange={(e) => setNewProjRap(e.target.value)}
                  placeholder="80000000"
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm mt-1"
                />
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewProjectModal(false)}
                className="flex-1 border border-slate-300 text-slate-700 rounded-xl py-2.5 text-sm font-semibold hover:bg-slate-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={creatingProject}
                className="flex-1 bg-slate-900 text-white rounded-xl py-2.5 text-sm font-semibold hover:bg-slate-800 disabled:opacity-60"
              >
                {creatingProject ? "Menyimpan..." : "Simpan Proyek"}
              </button>
            </div>
          </form>
        </div>
      </div>
    );

  // INTERNAL PANEL HEADER + PEMILIH PROYEK
  const renderHeader = () => (
    <header className="bg-slate-900 text-white px-4 py-4 shadow sticky top-0 z-20">
      <div className="max-w-lg mx-auto space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-900 flex items-center justify-center shrink-0">
            <Building2 className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-base leading-tight">
              MRU ICEMS — Panel Internal
            </h1>
            <p className="text-xs text-slate-300 truncate">
              {isDirector ? "Direktur" : "Admin / Lapangan"} • {userEmail}
            </p>
          </div>
        </div>

        {/* Selector Proyek + Tombol + Proyek Baru */}
        <div className="flex items-center gap-2">
          <select
            value={selectedProjectId}
            onChange={(e) => setSelectedProjectId(e.target.value)}
            className="flex-1 min-w-0 bg-slate-800 border border-slate-700 text-white text-xs rounded-lg px-2.5 py-2"
          >
            {projectsList.length > 0 ? (
              projectsList.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.id} — {p.name}
                </option>
              ))
            ) : (
              <option value={selectedProjectId}>{selectedProjectId}</option>
            )}
          </select>
          {isDirector && (
            <button
              type="button"
              onClick={openNewProjectModal}
              className="shrink-0 text-xs bg-amber-400 hover:bg-amber-300 text-slate-900 px-3 py-2 rounded-lg font-bold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Proyek Baru
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {isDirector && viewMode === "director" && (
            <button
              onClick={() => setViewMode("admin")}
              className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1.5 rounded-lg font-medium"
            >
              Buka Tab Admin
            </button>
          )}
          {isDirector && viewMode === "admin" && (
            <button
              onClick={() => setViewMode("director")}
              className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1.5 rounded-lg font-medium"
            >
              Kembali ke Direktur
            </button>
          )}
          <button
            onClick={() => setViewMode("client")}
            className="text-xs bg-emerald-600 hover:bg-emerald-500 px-3 py-1.5 rounded-lg font-medium flex items-center gap-1"
          >
            Lihat Link Klien <ExternalLink className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleLogout}
            className="text-xs bg-rose-600 hover:bg-rose-500 px-3 py-1.5 rounded-lg font-medium flex items-center gap-1"
          >
            <LogOut className="w-3.5 h-3.5" /> Keluar
          </button>
        </div>
      </div>
    </header>
  );

  // DIRECTOR DASHBOARD
  if (viewMode === "director" && isDirector) {
    return (
      <div className="min-h-screen bg-slate-50 pb-12">
        {renderHeader()}
        {renderNewProjectModal()}
        <main className="max-w-lg mx-auto p-4 space-y-4">
          {dataLoading && (
            <p className="text-xs text-slate-500 text-center">
              Menyinkronkan data...
            </p>
          )}

          <div className="space-y-3">
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5" /> RAB Kontrak
              </p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {formatRupiah(project.rab_contract)}
              </p>
              {approvedCcoTotal > 0 && (
                <p className="text-[11px] text-emerald-700 mt-0.5">
                  Termasuk CCO disetujui: +{formatRupiah(approvedCcoTotal)}
                </p>
              )}
            </div>
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-rose-500" /> RAP Internal
              </p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {formatRupiah(project.rap_internal)}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                Sisa RAP: {formatRupiah(sisaRap)}
              </p>
            </div>
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <Wallet className="w-3.5 h-3.5 text-blue-600" /> Belanja & Gaji
              </p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {formatRupiah(totalExpenses)}
              </p>
              <p className="text-xs text-blue-600 mt-0.5">
                Margin kotor rencana: {formatRupiah(plannedMargin)}
              </p>
            </div>
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-600" /> Progres
              </p>
              <p className="text-2xl font-bold text-emerald-600 mt-1">
                {project.actual_progress || 0}% / {project.plan_progress || 0}%
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3">
            <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Save className="w-4 h-4 text-amber-500" /> Pengaturan RAP,
              Progres & Termin
            </h2>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-slate-500">
                  RAP Internal (Rp)
                </label>
                <input
                  type="number"
                  value={rapInput}
                  onChange={(e) => setRapInput(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm mt-1"
                />
              </div>
              <div>
                <label className="text-xs text-slate-500">Status Proyek</label>
                <select
                  value={statusInput}
                  onChange={(e) => setStatusInput(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm mt-1 bg-white"
                >
                  <option value="Berjalan">Berjalan</option>
                  <option value="Berjalan — Menunggu Termin II (40%)">
                    Berjalan — Menunggu Termin II (40%)
                  </option>
                  <option value="Finishing">Finishing</option>
                  <option value="Finishing — Menunggu Termin III (15%)">
                    Finishing — Menunggu Termin III (15%)
                  </option>
                  <option value="Selesai — Masa Pemeliharaan (Retensi 5%)">
                    Selesai — Masa Pemeliharaan (Retensi 5%)
                  </option>
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-500">
                  Rencana Progres (%)
                </label>
                <input
                  type="number"
                  value={planInput}
                  onChange={(e) => setPlanInput(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm mt-1"
                />
              </div>
              <div>
                <label className="text-xs text-slate-500">
                  Realisasi Progres (%)
                </label>
                <input
                  type="number"
                  value={actualInput}
                  onChange={(e) => setActualInput(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm mt-1"
                />
              </div>
            </div>

            <div className="text-[11px] bg-blue-50 text-blue-800 border border-blue-200 rounded-xl p-2.5">
              <strong>Otomatisasi Penuh Aktif:</strong> Saat Anda menyimpan{" "}
              <strong>0%</strong>, semua termin otomatis di-reset. Saat{" "}
              <strong>35%–94%</strong>, Termin I otomatis <em>Lunas</em> &
              Termin II <em>Menunggu</em>. Saat <strong>≥ 95%</strong>, Termin I
              & II <em>Lunas</em>, Termin III <em>Menunggu</em>, dan status
              menjadi <em>Finishing</em>.
            </div>

            <div className="space-y-2.5 pt-1">
              <p className="text-xs text-slate-500">
                Status Pembayaran & Bukti Transfer Termin (langsung tampil ke
                klien):
              </p>
              {[
                {
                  key: "termin_1_status",
                  proofKey: "termin_1_proof_url",
                  label: "Termin I (DP 40%)",
                  val: project.termin_1_status || "Menunggu",
                  proofUrl: project.termin_1_proof_url,
                },
                {
                  key: "termin_2_status",
                  proofKey: "termin_2_proof_url",
                  label: "Termin II (40%)",
                  val: project.termin_2_status || "Belum",
                  proofUrl: project.termin_2_proof_url,
                },
                {
                  key: "termin_3_status",
                  proofKey: "termin_3_proof_url",
                  label: "Termin III (15%)",
                  val: project.termin_3_status || "Belum",
                  proofUrl: project.termin_3_proof_url,
                },
                {
                  key: "retention_status",
                  proofKey: "retention_proof_url",
                  label: "Retensi (5%)",
                  val: project.retention_status || "Garansi",
                  proofUrl: project.retention_proof_url,
                },
              ].map((t) => (
                <div
                  key={t.key}
                  className="space-y-1.5 border border-slate-200 rounded-xl p-2 bg-slate-50/60"
                >
                  <button
                    type="button"
                    onClick={() => cycleTerminStatus(t.key, t.val)}
                    className={`w-full py-2 px-3 rounded-lg text-sm font-semibold border transition ${
                      t.val === "Lunas"
                        ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                        : t.val === "Menunggu"
                        ? "bg-amber-50 border-amber-300 text-amber-800"
                        : "bg-white border-slate-200 text-slate-700"
                    }`}
                  >
                    {t.label}: {t.val}
                  </button>
                  <div className="flex items-center justify-between px-1">
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-700 cursor-pointer hover:text-blue-600">
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {uploadingProofField === t.proofKey
                          ? "Mengunggah..."
                          : t.proofUrl
                          ? "Ganti Foto Bukti"
                          : "Upload Foto Bukti"}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={uploadingProofField === t.proofKey}
                        onChange={(e) =>
                          handleUploadTerminProof(
                            t.proofKey,
                            e.target.files?.[0] || null
                          )
                        }
                      />
                    </label>
                    {t.proofUrl && (
                      <a
                        href={t.proofUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11px] font-semibold text-blue-600 hover:underline"
                      >
                        Lihat Bukti ↗
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <button
              onClick={handleSaveProjectSettings}
              disabled={savingSettings}
              className="w-full bg-slate-900 text-white rounded-xl py-2.5 text-sm font-semibold hover:bg-slate-800 disabled:opacity-60"
            >
              {savingSettings ? "Menyimpan..." : "Simpan Pengaturan"}
            </button>

            <button
              type="button"
              onClick={handleSendWhatsAppReminder}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl py-2.5 text-sm font-semibold flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" /> Kirim Pengingat WA ke Klien
            </button>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <FileText className="w-4 h-4 text-blue-600" /> Kontrol Pekerjaan
                Tambah / Kurang (CCO)
              </h2>
              <span className="text-[11px] text-slate-500">
                {activeCcoItems.length} menunggu
              </span>
            </div>

            {activeCcoItems.length === 0 ? (
              <p className="text-xs text-slate-500 italic">
                Tidak ada pengajuan CCO yang menunggu ACC.
              </p>
            ) : (
              <div className="space-y-3">
                {activeCcoItems.map((item) => (
                  <div
                    key={item.id}
                    className="border border-amber-200 bg-amber-50/40 rounded-xl p-3 space-y-2"
                  >
                    <div>
                      <p className="font-semibold text-sm text-slate-900">
                        {item.description}
                      </p>
                      <p className="text-xs text-slate-600">
                        {item.date} • {formatRupiah(item.amount)} •{" "}
                        <span className="font-semibold text-amber-800">
                          Menunggu ACC Klien
                        </span>
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={updatingCcoId === item.id}
                        onClick={() =>
                          handleUpdateCcoStatus(item, "Disetujui Klien")
                        }
                        className="text-xs bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white px-3 py-1.5 rounded-lg font-semibold"
                      >
                        {updatingCcoId === item.id
                          ? "Memproses..."
                          : "ACC Klien"}
                      </button>
                      <button
                        type="button"
                        disabled={updatingCcoId === item.id}
                        onClick={() =>
                          handleUpdateCcoStatus(item, "Dibatalkan")
                        }
                        className="text-xs bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white px-3 py-1.5 rounded-lg font-semibold"
                      >
                        Batalkan
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {approvedCcoItems.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <p className="text-xs font-bold text-emerald-800">
                  CCO Disetujui ({approvedCcoItems.length}) —{" "}
                  {formatRupiah(approvedCcoTotal)}
                </p>
                {approvedCcoItems.map((item) => (
                  <div
                    key={item.id}
                    className="border border-emerald-200 bg-emerald-50/40 rounded-xl p-2.5 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-xs font-semibold text-slate-900">
                        {item.description}
                      </p>
                      <p className="text-[11px] text-emerald-700">
                        {item.date} • {formatRupiah(item.amount)} • Disetujui
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={updatingCcoId === item.id}
                      onClick={() => handleUpdateCcoStatus(item, "Dibatalkan")}
                      className="text-[11px] text-rose-700 hover:underline shrink-0"
                    >
                      Batalkan
                    </button>
                  </div>
                ))}
              </div>
            )}

            {cancelledCcoItems.length > 0 && (
              <div className="pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCancelledCco((v) => !v)}
                  className="w-full flex items-center justify-between text-xs font-semibold text-slate-600 py-1"
                >
                  <span>
                    Riwayat CCO Dibatalkan ({cancelledCcoItems.length})
                  </span>
                  {showCancelledCco ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </button>
                {showCancelledCco && (
                  <div className="space-y-2 mt-2">
                    {cancelledCcoItems.map((item) => (
                      <div
                        key={item.id}
                        className="border border-slate-200 bg-slate-50 rounded-xl p-2.5 flex items-center justify-between gap-2"
                      >
                        <div>
                          <p className="text-xs font-medium text-slate-600 line-through">
                            {item.description}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {item.date} • {formatRupiah(item.amount)} • Dibatalkan
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={updatingCcoId === item.id}
                          onClick={() =>
                            handleUpdateCcoStatus(item, "Menunggu ACC Klien")
                          }
                          className="text-[11px] text-blue-600 hover:underline shrink-0"
                        >
                          Buka Lagi
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleExportCSV}
            className="w-full bg-white border border-slate-300 text-slate-800 rounded-xl py-3 text-sm font-semibold flex items-center justify-center gap-2 hover:bg-slate-50 shadow-sm"
          >
            <Download className="w-4 h-4" /> Export Rekap CSV / Excel
          </button>
        </main>
      </div>
    );
  }

  // ADMIN / LAPANGAN VIEW
  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {renderHeader()}
      {renderNewProjectModal()}
      <main className="max-w-lg mx-auto p-4 space-y-4">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3">
          <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
            <Camera className="w-5 h-5 text-emerald-600" /> Unggah Foto Progres
            Lapangan (Tampil Real-Time ke Klien)
          </h2>
          <select
            value={photoStage}
            onChange={(e) => setPhotoStage(e.target.value)}
            className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm bg-white"
          >
            {STAGE_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
          <label className="block w-full border-2 border-dashed border-slate-300 rounded-xl py-3 text-center text-sm text-slate-600 cursor-pointer hover:bg-slate-50">
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
            />
            {photoFile ? photoFile.name : "Pilih / Ambil Foto"}
          </label>
          <input
            type="text"
            placeholder="Keterangan progres hari ini"
            value={photoCaption}
            onChange={(e) => setPhotoCaption(e.target.value)}
            className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
          />
          <button
            type="button"
            onClick={handleAddPhoto}
            disabled={uploadingPhoto || !photoFile}
            className="w-full bg-slate-900 text-white rounded-xl py-2.5 text-sm font-semibold flex items-center justify-center gap-1.5 disabled:bg-slate-300"
          >
            <Plus className="w-4 h-4" />
            {uploadingPhoto ? "Mengunggah..." : "Posting Foto"}
          </button>

          <div className="pt-2 space-y-2">
            <p className="text-sm font-bold text-slate-800">
              Foto Terunggah ({photos.length})
            </p>
            {photos.length === 0 ? (
              <p className="text-xs text-slate-500 italic">
                Belum ada foto progres yang diunggah.
              </p>
            ) : (
              <div className="space-y-2">
                {photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="relative rounded-xl overflow-hidden border border-slate-200"
                  >
                    <img
                      src={photo.image_url}
                      alt={photo.caption}
                      className="w-full h-44 object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => handleDeletePhoto(photo)}
                      className="absolute top-2 right-2 bg-rose-600 text-white p-1.5 rounded-lg shadow hover:bg-rose-500"
                      title="Hapus foto"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="p-2.5 bg-white">
                      <p className="text-[11px] font-semibold text-emerald-700">
                        {photo.stage}
                      </p>
                      <p className="text-xs text-slate-700">{photo.caption}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3">
          <div className="flex flex-col gap-1">
            <h2 className="font-bold text-slate-900 text-base">
              Catat Belanja Material & Gaji Tukang
            </h2>
            <span className="inline-block w-fit text-xs font-semibold bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full">
              Sisa RAP: {formatRupiah(sisaRap)}
            </span>
          </div>

          <form onSubmit={handleSaveExpense} className="space-y-2.5">
            <select
              value={expCategory}
              onChange={(e) => setExpCategory(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm bg-white"
            >
              <option value="Material">Belanja Material</option>
              <option value="Gaji Tukang">Gaji Tukang</option>
              <option value="Operasional">Operasional / Transport</option>
            </select>
            <input
              type="text"
              placeholder="Nama Toko / Tukang"
              value={expVendor}
              onChange={(e) => setExpVendor(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="Rincian"
              value={expDesc}
              onChange={(e) => setExpDesc(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
            />
            <input
              type="number"
              placeholder="Nominal (Rp)"
              value={expAmount}
              onChange={(e) => setExpAmount(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
            />
            <label className="block w-full border-2 border-dashed border-slate-300 rounded-xl py-2.5 text-center text-sm text-slate-600 cursor-pointer hover:bg-slate-50">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setExpReceipt(e.target.files?.[0] || null)}
              />
              {expReceipt ? expReceipt.name : "Lampirkan Foto Nota"}
            </label>
            <button
              type="submit"
              disabled={savingExpense}
              className="w-full bg-slate-900 text-white rounded-xl py-2.5 text-sm font-semibold hover:bg-slate-800 disabled:opacity-60"
            >
              {savingExpense
                ? "Menyimpan..."
                : editingExpenseId
                ? "Simpan Perubahan"
                : "Simpan Catatan"}
            </button>
          </form>

          <div className="space-y-2 pt-2">
            {expenses.map((item) => (
              <div
                key={item.id}
                className="border border-slate-200 rounded-xl p-3 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="text-[11px] text-slate-500">
                    {item.category} • {item.date} • {item.vendor}
                  </p>
                  <p className="text-sm font-medium text-slate-900">
                    {item.description}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {item.receipt_url && (
                    <a
                      href={item.receipt_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs font-semibold text-blue-600 hover:underline"
                    >
                      Nota
                    </a>
                  )}
                  <span className="text-sm font-bold text-slate-900">
                    {formatRupiah(item.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleEditExpense(item)}
                    className="text-amber-600 hover:text-amber-700"
                    title="Edit"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteExpense(item.id)}
                    className="text-rose-600 hover:text-rose-700"
                    title="Hapus"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3">
          <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
            <Receipt className="w-4 h-4 text-blue-600" /> Catat Pekerjaan Tambah
            / Kurang (CCO)
          </h2>
          <form onSubmit={handleAddCco} className="space-y-2.5">
            <input
              type="text"
              placeholder="Contoh: Tambah 2 titik stopkontak kasir"
              value={ccoDesc}
              onChange={(e) => setCcoDesc(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
            />
            <input
              type="number"
              placeholder="Estimasi Biaya (Rp)"
              value={ccoAmount}
              onChange={(e) => setCcoAmount(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={savingCco}
              className="w-full bg-blue-600 text-white rounded-xl py-2.5 text-sm font-semibold hover:bg-blue-500 disabled:opacity-60"
            >
              {savingCco ? "Menyimpan..." : "Tambah CCO"}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
