"use client";

import React, { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import {
  AlertTriangle,
  Bell,
  Building2,
  Camera,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  FileText,
  FolderOpen,
  FolderPlus,
  HardHat,
  Landmark,
  Lock,
  LogOut,
  MessageCircle,
  Pencil,
  Plus,
  Receipt,
  Save,
  ShieldCheck,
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
const COMPANY_WA = "6281554974033";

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

export default function MRU_ICEMS_App({ initialView = "client" }) {

  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");

  // Navigation: "client" | "director" | "admin" | "login"
  const [viewMode, setViewMode] = useState(() => {
  if (initialView === "login" || initialView === "internal") return "login";
  if (
    typeof window !== "undefined" &&
    window.location.pathname.startsWith("/internal")
  ) {
    return "login";
  }
  return "client";
});
```[span_0](start_span)[span_0](end_span)


  // Multi-project state
  const [projectsList, setProjectsList] = useState([]);
  const [selectedProjectId, setSelectedProjectId] =
    useState(DEFAULT_PROJECT_ID);

  // Client portal states
  const [pinInput, setPinInput] = useState("");
  const [pinUnlocked, setPinUnlocked] = useState(false);
  const [showFullBank, setShowFullBank] = useState(false);
  const [photoFilterStage, setPhotoFilterStage] = useState("Semua");
  const [lightboxPhoto, setLightboxPhoto] = useState(null);
  const [copiedNotice, setCopiedNotice] = useState("");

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
    client_pin: "",
    address: "",
    start_date: "",
    target_end_date: "",
    bank_name: "",
    bank_account_number: "",
    bank_account_name: "",
    approval_threshold: 2000000,
    spk_url: "",
    rab_url: "",
    drawing_url: "",
    bast_url: "",
  });

  const [expenses, setExpenses] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [ccoItems, setCcoItems] = useState([]);
  const [issueLogs, setIssueLogs] = useState([]);
  const [workerLogs, setWorkerLogs] = useState([]);
  const [dataLoading, setDataLoading] = useState(false);
  const [showCancelledCco, setShowCancelledCco] = useState(false);
  const [showDocsConfig, setShowDocsConfig] = useState(false);
  const [showDirIssues, setShowDirIssues] = useState(false);
  const [showDirWorkers, setShowDirWorkers] = useState(false);

  // Director form states
  const [rapInput, setRapInput] = useState("69000000");
  const [planInput, setPlanInput] = useState("0");
  const [actualInput, setActualInput] = useState("0");
  const [statusInput, setStatusInput] = useState("Berjalan");
  const [clientPinInput, setClientPinInput] = useState("");
  const [addressInput, setAddressInput] = useState("");
  const [startDateInput, setStartDateInput] = useState("");
  const [targetEndDateInput, setTargetEndDateInput] = useState("");
  const [bankNameInput, setBankNameInput] = useState("");
  const [bankAccNumInput, setBankAccNumInput] = useState("");
  const [bankAccNameInput, setBankAccNameInput] = useState("");
  const [thresholdInput, setThresholdInput] = useState("2000000");
  const [spkUrlInput, setSpkUrlInput] = useState("");
  const [rabUrlInput, setRabUrlInput] = useState("");
  const [drawingUrlInput, setDrawingUrlInput] = useState("");
  const [bastUrlInput, setBastUrlInput] = useState("");
  const [savingSettings, setSavingSettings] = useState(false);
  const [uploadingProofField, setUploadingProofField] = useState(null);

  // Photo upload states + preview
  const [photoStage, setPhotoStage] = useState(STAGE_OPTIONS[0]);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState("");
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

  // Issue Log states (Admin)
  const [issueCat, setIssueCat] = useState("Kendala Cuaca");
  const [issueDesc, setIssueDesc] = useState("");
  const [issuePhoto, setIssuePhoto] = useState(null);
  const [savingIssue, setSavingIssue] = useState(false);
  const [editingIssueId, setEditingIssueId] = useState(null);

  // Worker Log states (Admin)
  const [workerName, setWorkerName] = useState("");
  const [workerRole, setWorkerRole] = useState("Tukang");
  const [workerAttendance, setWorkerAttendance] = useState("Hadir");
  const [workerKasbon, setWorkerKasbon] = useState("");
  const [workerNotes, setWorkerNotes] = useState("");
  const [savingWorker, setSavingWorker] = useState(false);
  const [editingWorkerId, setEditingWorkerId] = useState(null);

  useEffect(() => {
    if (!photoFile) {
      setPhotoPreviewUrl("");
      return;
    }
    const objUrl = URL.createObjectURL(photoFile);
    setPhotoPreviewUrl(objUrl);
    return () => URL.revokeObjectURL(objUrl);
  }, [photoFile]);

  const showToast = (msg) => {
    setCopiedNotice(msg);
    setTimeout(() => setCopiedNotice(""), 2400);
  };

  const copyToClipboard = async (text, label = "Disalin!") => {
    try {
      await navigator.clipboard.writeText(text);
      showToast(label);
    } catch {
      alert("Gagal menyalin otomatis. Silakan salin manual:\n" + text);
    }
  };

    useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlProjId = params.get("id");
      if (urlProjId) setSelectedProjectId(urlProjId);

      const isInternalPath =
        initialView === "login" ||
        initialView === "internal" ||
        window.location.pathname.startsWith("/internal");

      if (params.get("view") === "client") {
        setViewMode("client");
      } else if (params.get("view") === "login" || isInternalPath) {
        setViewMode("login");
      }
    }
  }, [initialView]);

  useEffect(() => {
    let mounted = true;
    const isInternalRoute = () =>
      initialView === "login" ||
      initialView === "internal" ||
      (typeof window !== "undefined" &&
        window.location.pathname.startsWith("/internal"));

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
      } else if (isInternalRoute()) {
        setViewMode("login");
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
          setViewMode(isInternalRoute() ? "login" : "client");
        }
      }
    );

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, [initialView]);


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
      .select("id, name, rab_contract, status, actual_progress")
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

      const [projRes, expRes, photoRes, ccoRes, issueRes, workerRes] =
        await Promise.all([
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
          supabase
            .from("issue_logs")
            .select("*")
            .eq("project_id", targetProjectId)
            .order("created_at", { ascending: false }),
          supabase
            .from("worker_logs")
            .select("*")
            .eq("project_id", targetProjectId)
            .order("created_at", { ascending: false }),
        ]);

      if (projRes.data) {
        const d = projRes.data;
        setProject((prev) => ({ ...prev, ...d }));
        setRapInput(String(d.rap_internal ?? 0));
        setPlanInput(String(d.plan_progress ?? 0));
        setActualInput(String(d.actual_progress ?? 0));
        setStatusInput(d.status || "Berjalan");
        setClientPinInput(d.client_pin || "");
        setAddressInput(d.address || "");
        setStartDateInput(d.start_date || "");
        setTargetEndDateInput(d.target_end_date || "");
        setBankNameInput(d.bank_name || "");
        setBankAccNumInput(d.bank_account_number || "");
        setBankAccNameInput(d.bank_account_name || "");
        setThresholdInput(String(d.approval_threshold ?? 2000000));
        setSpkUrlInput(d.spk_url || "");
        setRabUrlInput(d.rab_url || "");
        setDrawingUrlInput(d.drawing_url || "");
        setBastUrlInput(d.bast_url || "");
      }
      setExpenses(!expRes.error && expRes.data ? expRes.data : []);
      setPhotos(!photoRes.error && photoRes.data ? photoRes.data : []);
      setCcoItems(!ccoRes.error && ccoRes.data ? ccoRes.data : []);
      setIssueLogs(!issueRes.error && issueRes.data ? issueRes.data : []);
      setWorkerLogs(!workerRes.error && workerRes.data ? workerRes.data : []);
    } catch (err) {
      console.error("Gagal memuat data:", err);
    } finally {
      setDataLoading(false);
    }
  };

  useEffect(() => {
    setPinUnlocked(false);
    setPinInput("");
    setShowFullBank(false);
    setPhotoFilterStage("Semua");
    loadAllData(selectedProjectId);
  }, [session, selectedProjectId]);

  const openNewProjectModal = () => {
    setNewProjId(generateNextProjectId(projectsList));
    setNewProjName("");
    setNewProjRab("");
    setNewProjRap("");
    setShowNewProjectModal(true);
  };

  const handleCreateNewProject = async (e) => {
    e.preventDefault();
    const idClean = newProjId.trim().toUpperCase();
    const nameClean = newProjName.trim();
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
          rab_contract: Number(newProjRab) || 0,
          rap_internal: Number(newProjRap) || 0,
          plan_progress: 0,
          actual_progress: 0,
          status: "Berjalan",
          termin_1_status: "Menunggu",
          termin_2_status: "Belum",
          termin_3_status: "Belum",
          retention_status: "Garansi",
          approval_threshold: 2000000,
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
    () =>
      expenses.reduce((sum, item) => sum + (Number(item.amount) || 0), 0),
    [expenses]
  );

  const totalKasbon = useMemo(
    () => workerLogs.reduce((sum, w) => sum + (Number(w.kasbon) || 0), 0),
    [workerLogs]
  );

  const totalCashIn = useMemo(() => {
    const rab = Number(project.rab_contract) || 0;
    let total = 0;
    if (project.termin_1_status === "Lunas") total += Math.round(rab * 0.4);
    if (project.termin_2_status === "Lunas") total += Math.round(rab * 0.4);
    if (project.termin_3_status === "Lunas") total += Math.round(rab * 0.15);
    if (project.retention_status === "Lunas") total += Math.round(rab * 0.05);
    return total;
  }, [project]);

  const realCashBalance = useMemo(
    () => totalCashIn - (totalExpenses + totalKasbon),
    [totalCashIn, totalExpenses, totalKasbon]
  );

  const sisaRap = useMemo(
    () => (Number(project.rap_internal) || 0) - totalExpenses,
    [project.rap_internal, totalExpenses]
  );

  const rapRatioLeft = useMemo(() => {
    const rap = Number(project.rap_internal) || 0;
    return rap > 0 ? (sisaRap / rap) * 100 : 100;
  }, [project.rap_internal, sisaRap]);

  const plannedMargin = useMemo(
    () =>
      (Number(project.rab_contract) || 0) - (Number(project.rap_internal) || 0),
    [project.rab_contract, project.rap_internal]
  );

  const progressDeviation = useMemo(
    () =>
      (Number(project.actual_progress) || 0) -
      (Number(project.plan_progress) || 0),
    [project.actual_progress, project.plan_progress]
  );

  const filledDocsCount = useMemo(
    () =>
      [
        project.spk_url,
        project.rab_url,
        project.drawing_url,
        project.bast_url,
      ].filter(Boolean).length,
    [project]
  );

  const lastUpdatedText = useMemo(() => {
    if (photos.length > 0 && photos[0].date) return photos[0].date;
    if (expenses.length > 0 && expenses[0].date) return expenses[0].date;
    return formatShortDate();
  }, [photos, expenses]);

  const splitInvoiceAlerts = useMemo(() => {
    const threshold = Number(project.approval_threshold) || 2000000;
    const grouped = {};
    expenses.forEach((e) => {
      const v = (e.vendor || "").trim().toLowerCase();
      if (!v) return;
      const key = `${e.date || ""}__${v}`;
      if (!grouped[key]) {
        grouped[key] = { date: e.date, vendor: e.vendor, total: 0, count: 0 };
      }
      grouped[key].total += Number(e.amount) || 0;
      grouped[key].count += 1;
    });
    return Object.values(grouped).filter(
      (g) => g.count >= 2 && g.total >= threshold
    );
  }, [expenses, project.approval_threshold]);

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

  const filteredPhotos = useMemo(() => {
    if (photoFilterStage === "Semua") return photos;
    return photos.filter((p) => p.stage === photoFilterStage);
  }, [photos, photoFilterStage]);

  const activePaymentAlert = useMemo(() => {
    const rab = Number(project.rab_contract) || 0;
    const progress = Number(project.actual_progress) || 0;

    if (progress >= 100 && project.termin_3_status === "Lunas") return null;

    if (progress >= 95 && project.termin_3_status !== "Lunas") {
      return {
        title: "Pengingat Pembayaran Termin III (15%)",
        amount: Math.round(rab * 0.15),
        message: `Progres lapangan telah mencapai ${progress}% (menjelang BAST-1). Mohon proses pembayaran Termin III agar penyelesaian akhir berjalan lancar. Sisa 5% (Retensi) tetap menjadi garansi masa pemeliharaan.`,
      };
    }

    if (progress >= 35 && progress < 95 && project.termin_2_status !== "Lunas") {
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
    if (error) setLoginError(error.message || "Email atau password salah.");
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
    const amountNum = Number(expAmount) || 0;
    if (amountNum <= 0) {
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

      const threshold = Number(project.approval_threshold) || 2000000;
      const autoApproval = isDirector
        ? "ACC Direktur"
        : amountNum >= threshold
        ? "Menunggu ACC"
        : "Otomatis";

      if (editingExpenseId) {
        const updatePayload = {
          category: expCategory,
          vendor: expVendor.trim(),
          description: expDesc.trim(),
          amount: amountNum,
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
            amount: amountNum,
            receipt_url: receiptUrl,
            approval_status: autoApproval,
            is_locked: isDirector,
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

  const handleApproveExpense = async (item) => {
    try {
      const { error } = await supabase
        .from("expenses")
        .update({ approval_status: "ACC Direktur", is_locked: true })
        .eq("id", item.id);
      if (error) throw error;
      await loadAllData(selectedProjectId);
    } catch (err) {
      alert("Gagal menyetujui pengeluaran: " + (err.message || err));
    }
  };

  const handleEditExpense = (item) => {
    if (item.is_locked && !isDirector) {
      alert("Transaksi ini sudah di-ACC & dikunci oleh Direktur.");
      return;
    }
    setEditingExpenseId(item.id);
    setExpCategory(item.category || "Material");
    setExpVendor(item.vendor || "");
    setExpDesc(item.description || "");
    setExpAmount(String(item.amount || ""));
    window.scrollTo({ top: 180, behavior: "smooth" });
  };

  const handleDeleteExpense = async (item) => {
    if (item.is_locked && !isDirector) {
      alert("Transaksi ini sudah di-ACC & dikunci oleh Direktur.");
      return;
    }
    if (!confirm("Hapus catatan pengeluaran ini?")) return;
    try {
      const { error } = await supabase
        .from("expenses")
        .delete()
        .eq("id", item.id);
      if (error) throw error;
      await loadAllData(selectedProjectId);
    } catch (err) {
      alert("Gagal menghapus pengeluaran: " + (err.message || err));
    }
  };

  const handleSaveIssueLog = async (e) => {
    e.preventDefault();
    if (!issueDesc.trim()) {
      alert("Tuliskan keterangan kendala lapangan.");
      return;
    }
    setSavingIssue(true);
    try {
      let photoUrl = null;
      if (issuePhoto) {
        const compressed = await compressImage(issuePhoto, 1000, 0.72);
        const fileName = `issues/${selectedProjectId}_${Date.now()}.jpg`;
        const { error: upErr } = await supabase.storage
          .from("mru-uploads")
          .upload(fileName, compressed, { contentType: "image/jpeg" });
        if (upErr) throw upErr;
        const { data: urlData } = supabase.storage
          .from("mru-uploads")
          .getPublicUrl(fileName);
        photoUrl = urlData?.publicUrl || null;
      }

      if (editingIssueId) {
        const payload = {
          category: issueCat,
          description: issueDesc.trim(),
        };
        if (photoUrl) payload.photo_url = photoUrl;
        const { error } = await supabase
          .from("issue_logs")
          .update(payload)
          .eq("id", editingIssueId);
        if (error) throw error;
        setEditingIssueId(null);
      } else {
        const { error } = await supabase.from("issue_logs").insert([
          {
            project_id: selectedProjectId,
            date: formatShortDate(),
            category: issueCat,
            description: issueDesc.trim(),
            photo_url: photoUrl,
          },
        ]);
        if (error) throw error;
      }

      setIssueDesc("");
      setIssuePhoto(null);
      await loadAllData(selectedProjectId);
      alert("Laporan kendala berhasil disimpan!");
    } catch (err) {
      alert("Gagal menyimpan kendala: " + (err.message || err));
    } finally {
      setSavingIssue(false);
    }
  };

  const handleDeleteIssue = async (id) => {
    if (!confirm("Hapus laporan kendala ini?")) return;
    try {
      const { error } = await supabase.from("issue_logs").delete().eq("id", id);
      if (error) throw error;
      await loadAllData(selectedProjectId);
    } catch (err) {
      alert("Gagal menghapus kendala: " + (err.message || err));
    }
  };

  const handleSaveWorkerLog = async (e) => {
    e.preventDefault();
    if (!workerName.trim()) {
      alert("Nama tukang / kenek wajib diisi.");
      return;
    }
    setSavingWorker(true);
    try {
      if (editingWorkerId) {
        const { error } = await supabase
          .from("worker_logs")
          .update({
            worker_name: workerName.trim(),
            role: workerRole,
            attendance: workerAttendance,
            kasbon: Number(workerKasbon) || 0,
            notes: workerNotes.trim(),
          })
          .eq("id", editingWorkerId);
        if (error) throw error;
        setEditingWorkerId(null);
      } else {
        const { error } = await supabase.from("worker_logs").insert([
          {
            project_id: selectedProjectId,
            date: formatShortDate(),
            worker_name: workerName.trim(),
            role: workerRole,
            attendance: workerAttendance,
            kasbon: Number(workerKasbon) || 0,
            notes: workerNotes.trim(),
          },
        ]);
        if (error) throw error;
      }

      setWorkerName("");
      setWorkerKasbon("");
      setWorkerNotes("");
      await loadAllData(selectedProjectId);
      alert("Absensi & kasbon tukang berhasil disimpan!");
    } catch (err) {
      alert("Gagal menyimpan absensi: " + (err.message || err));
    } finally {
      setSavingWorker(false);
    }
  };

  const handleDeleteWorker = async (id) => {
    if (!confirm("Hapus catatan absensi tukang ini?")) return;
    try {
      const { error } = await supabase
        .from("worker_logs")
        .delete()
        .eq("id", id);
      if (error) throw error;
      await loadAllData(selectedProjectId);
    } catch (err) {
      alert("Gagal menghapus absensi: " + (err.message || err));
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
    if (!item?.id) return;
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
        client_pin: clientPinInput.trim(),
        address: addressInput.trim(),
        start_date: startDateInput.trim(),
        target_end_date: targetEndDateInput.trim(),
        bank_name: bankNameInput.trim(),
        bank_account_number: bankAccNumInput.trim(),
        bank_account_name: bankAccNameInput.trim(),
        approval_threshold: Number(thresholdInput) || 2000000,
        spk_url: spkUrlInput.trim(),
        rab_url: rabUrlInput.trim(),
        drawing_url: drawingUrlInput.trim(),
        bast_url: bastUrlInput.trim(),
      };

      let autoAlertMsg = "";

      if (newActual >= 100) {
        updatePayload.termin_1_status = "Lunas";
        updatePayload.termin_2_status = "Lunas";
        updatePayload.termin_3_status = "Lunas";
        updatePayload.status = "Selesai — Masa Pemeliharaan (Retensi 5%)";
        autoAlertMsg =
          "\n\n✅ Otomatis: Progres 100% — Termin I, II, III diset LUNAS & Status menjadi Masa Pemeliharaan.";
      } else if (newActual >= 95) {
        updatePayload.termin_1_status = "Lunas";
        updatePayload.termin_2_status = "Lunas";
        if (project.termin_3_status !== "Lunas") {
          updatePayload.termin_3_status = "Menunggu";
        }
        updatePayload.status = "Finishing — Menunggu Termin III (15%)";
        autoAlertMsg =
          "\n\n🔔 Otomatis: Progres ≥ 95% — Termin I & II LUNAS, Termin III MENUNGGU.";
      } else if (newActual >= 35) {
        updatePayload.termin_1_status = "Lunas";
        if (project.termin_2_status !== "Lunas") {
          updatePayload.termin_2_status = "Menunggu";
          updatePayload.status = "Berjalan — Menunggu Termin II (40%)";
        } else {
          updatePayload.status = "Berjalan";
        }
        autoAlertMsg =
          "\n\n🔔 Otomatis: Progres ≥ 35% — Termin I LUNAS, Termin II MENUNGGU.";
      } else if (newActual === 0) {
        updatePayload.termin_1_status = "Menunggu";
        updatePayload.termin_2_status = "Belum";
        updatePayload.termin_3_status = "Belum";
        updatePayload.retention_status = "Garansi";
        updatePayload.status = "Berjalan";
        autoAlertMsg =
          "\n\n🔄 Otomatis: Progres di-reset ke 0% — Termin I MENUNGGU, Termin II & III BELUM.";
      }

      const { error } = await supabase
        .from("projects")
        .update(updatePayload)
        .eq("id", selectedProjectId);

      if (error) throw error;
      await loadAllData(selectedProjectId);
      alert("Pengaturan proyek v4.1 berhasil disimpan!" + autoAlertMsg);
    } catch (err) {
      alert("Gagal menyimpan pengaturan: " + (err.message || err));
    } finally {
      setSavingSettings(false);
    }
  };

  const getPortalUrl = () =>
    typeof window !== "undefined"
      ? `${window.location.origin}?view=client&id=${encodeURIComponent(
          selectedProjectId
        )}`
      : "";

  const handleCopyClientLink = () => {
    const url = getPortalUrl();
    const pinInfo = project.client_pin ? `\nPIN Akses: ${project.client_pin}` : "";
    copyToClipboard(
      `Portal Klien ${project.name} (${selectedProjectId}):\n${url}${pinInfo}`,
      "Link + PIN disalin!"
    );
  };

  const handleSendWhatsAppReminder = () => {
    const portalUrl = getPortalUrl();
    const progress = Number(project.actual_progress) || 0;
    const alertInfo = activePaymentAlert;

    let text = `Halo Bapak/Ibu, berikut update terbaru proyek *${project.name}* (${selectedProjectId}):\n\n• Realisasi Progres: *${progress}%*\n• Status: *${project.status || "Berjalan"}*\n`;
    if (project.client_pin) {
      text += `• PIN Akses Portal: *${project.client_pin}*\n`;
    }
    if (alertInfo) {
      text += `\n🔔 *${alertInfo.title}*\nNominal: *${formatRupiah(
        alertInfo.amount
      )}*\n${alertInfo.message}\n`;
    }
    text += `\nCek dokumentasi progres & bukti pembayaran di Portal Klien:\n${portalUrl}\n\nTerima kasih.\n*CV Millati Rekayasa Utama*`;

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
      "Status Approval",
      "Link Nota",
    ];
    const rows = expenses.map((e) => [
      e.date || "",
      e.category || "",
      `"${(e.vendor || "").replace(/"/g, '""')}"`,
      `"${(e.description || "").replace(/"/g, '""')}"`,
      Number(e.amount) || 0,
      e.approval_status || "Otomatis",
      e.receipt_url || "",
    ]);
    const csvContent =
      [headers.join(","), ...rows.map((r) => r.join(","))].join("\n") +
      `\n,,,TOTAL BELANJA,${totalExpenses},,`;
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
        Memuat MRU ICEMS v4.1...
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
              <h1 className="font-bold text-slate-900 text-lg">
                MRU ICEMS v4.1
              </h1>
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

  // CLIENT PORTAL v4.1
  if (viewMode === "client" || !session) {
    const requiresPin =
      !session && project.client_pin && project.client_pin.trim() !== "";
    if (requiresPin && !pinUnlocked) {
      return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-2xl shadow-xl p-6 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-900 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-bold text-slate-900 text-base">
                  Portal Klien Terproteksi
                </h1>
                <p className="text-xs text-slate-500">{project.name}</p>
              </div>
            </div>
            <p className="text-xs text-slate-600">
              Masukkan PIN proyek yang dikirim oleh tim{" "}
              <strong>CV Millati Rekayasa Utama</strong> untuk melihat progres
              dan status pembayaran.
            </p>
            <input
              type="password"
              inputMode="numeric"
              placeholder="PIN Proyek"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2.5 text-sm text-center tracking-widest"
            />
            <button
              type="button"
              onClick={() => {
                if (pinInput.trim() === project.client_pin.trim()) {
                  setPinUnlocked(true);
                } else {
                  alert("PIN salah. Silakan cek kembali pesan WA resmi.");
                }
              }}
              className="w-full bg-slate-900 text-white rounded-xl py-2.5 text-sm font-semibold hover:bg-slate-800"
            >
              Buka Portal Proyek
            </button>
          </div>
        </div>
      );
    }

    const maskedAccount = project.bank_account_number
      ? `•••• •••• ${project.bank_account_number.slice(-4)}`
      : "";

    const scheduleText =
      project.start_date && project.target_end_date
        ? `${project.start_date} s.d. ${project.target_end_date}`
        : project.start_date || project.target_end_date || "";

    const docLinks = [
      { label: "SPK / Kontrak Kerja", url: project.spk_url },
      { label: "RAB Final", url: project.rab_url },
      { label: "Gambar Kerja (2D/3D)", url: project.drawing_url },
      { label: "BAST-1 / BAST-2", url: project.bast_url },
    ].filter((d) => d.url);

    const planPct = Math.min(100, Math.max(0, Number(project.plan_progress) || 0));
    const actualPct = Math.min(
      100,
      Math.max(0, Number(project.actual_progress) || 0)
    );

    const clientVisibleCco = ccoItems.filter(
      (i) => i.status !== "Dibatalkan"
    );

    return (
      <div className="min-h-screen bg-slate-50 pb-12">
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
              className="absolute top-4 right-4 bg-white/10 hover:bg-white/20 text-white p-2 rounded-full"
            >
              <X className="w-6 h-6" />
            </button>
            <img
              src={lightboxPhoto.image_url}
              alt={lightboxPhoto.caption}
              className="max-h-[75vh] max-w-full rounded-xl object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            <div className="text-center text-white mt-3 space-y-0.5 max-w-md">
              <p className="text-xs font-semibold text-amber-300">
                {lightboxPhoto.stage} • {lightboxPhoto.date}
              </p>
              <p className="text-sm">{lightboxPhoto.caption}</p>
            </div>
          </div>
        )}

        <header className="bg-slate-900 text-white px-4 py-4 shadow">
          <div className="max-w-lg mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-amber-400 text-slate-900 flex items-center justify-center shrink-0">
                <Building2 className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <h1 className="font-bold text-base leading-tight whitespace-nowrap">
                  Portal Klien MRU
                </h1>
                <p className="text-xs text-slate-300 truncate">
                  {project.name}
                </p>
              </div>
            </div>
            {session ? (
              <button
                onClick={() => setViewMode(isDirector ? "director" : "admin")}
                className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1.5 rounded-lg font-medium shrink-0 whitespace-nowrap"
              >
                Panel Internal
              </button>
            ) : (
              <button
                onClick={() => setViewMode("login")}
                className="text-xs bg-slate-700 hover:bg-slate-600 px-3 py-1.5 rounded-lg font-medium flex items-center gap-1 shrink-0 whitespace-nowrap"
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
              <div>
                <span className="text-xs text-slate-500 font-medium block">
                  Status Proyek ({selectedProjectId})
                </span>
                <span className="text-[10px] text-slate-400">
                  Update terakhir: {lastUpdatedText}
                </span>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-right shrink-0 whitespace-nowrap">
                {project.status || "Berjalan"}
              </span>
            </div>

            {(project.address || scheduleText) && (
              <div className="text-xs text-slate-600 bg-slate-50 rounded-xl p-2.5 space-y-0.5">
                {project.address && (
                  <p>
                    <strong>Lokasi:</strong> {project.address}
                  </p>
                )}
                {scheduleText && (
                  <p>
                    <strong>Jadwal:</strong> {scheduleText}
                  </p>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-50 rounded-xl p-3 space-y-1.5">
                <p className="text-xs text-slate-500">Rencana Progres</p>
                <p className="text-lg font-bold text-slate-900">{planPct}%</p>
                <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-slate-500 rounded-full transition-all"
                    style={{ width: `${planPct}%` }}
                  />
                </div>
              </div>
              <div className="bg-emerald-50 rounded-xl p-3 space-y-1.5">
                <p className="text-xs text-emerald-700">Realisasi Lapangan</p>
                <p className="text-lg font-bold text-emerald-700">
                  {actualPct}%
                </p>
                <div className="w-full h-1.5 bg-emerald-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full transition-all"
                    style={{ width: `${actualPct}%` }}
                  />
                </div>
              </div>
            </div>

            <a
              href={`https://wa.me/${COMPANY_WA}?text=${encodeURIComponent(
                `Halo CV Millati Rekayasa Utama, saya ingin menanyakan update proyek ${project.name} (${selectedProjectId}).`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <MessageCircle className="w-4 h-4" /> Hubungi WA Resmi CV Millati
              Rekayasa Utama
            </a>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-bold text-slate-900 text-sm">
                Jadwal & Status Termin
              </h2>
              <span className="text-[11px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
                Total: {formatRupiah(project.rab_contract)}
              </span>
            </div>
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
                    className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${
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

            {project.bank_account_number && (
              <div className="mt-3 pt-3 border-t border-slate-100 bg-slate-50 rounded-xl p-3 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Landmark className="w-3.5 h-3.5 text-amber-600" /> Rekening
                    Resmi Pembayaran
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
                    {project.bank_name || "Bank"} •{" "}
                    <strong className="tracking-wide">
                      {showFullBank
                        ? project.bank_account_number
                        : maskedAccount}
                    </strong>
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      copyToClipboard(
                        project.bank_account_number,
                        "No. rekening disalin!"
                      )
                    }
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-700 bg-white border border-slate-300 px-2 py-0.5 rounded-lg hover:bg-slate-100 shrink-0 whitespace-nowrap"
                  >
                    <Copy className="w-3 h-3" /> Salin
                  </button>
                </div>
                {project.bank_account_name && (
                  <p className="text-[11px] text-slate-500">
                    a.n. {project.bank_account_name}
                  </p>
                )}
              </div>
            )}
          </div>

          {clientVisibleCco.length > 0 && (
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-blue-600 shrink-0" />{" "}
                  Transparansi Kerja Tambah / Kurang (CCO)
                </h2>
                <span className="text-[11px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
                  {clientVisibleCco.length} item
                </span>
              </div>
              <div className="space-y-2">
                {clientVisibleCco.map((item) => (
                  <div
                    key={item.id}
                    className="border border-slate-200 rounded-xl p-2.5 flex items-center justify-between gap-2 bg-slate-50/70"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900">
                        {item.description}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {item.date} • {formatRupiah(item.amount)}
                      </p>
                    </div>
                    <div className="text-right shrink-0 space-y-1">
                      <span
                        className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${
                          item.status === "Disetujui Klien"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {item.status || "Menunggu ACC"}
                      </span>
                      {item.status !== "Disetujui Klien" && (
                        <a
                          href={`https://wa.me/${COMPANY_WA}?text=${encodeURIComponent(
                            `Halo CV Millati Rekayasa Utama, saya ingin berdiskusi / menyetujui CCO proyek ${project.name}: "${item.description}" sebesar ${formatRupiah(item.amount)}.`
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="block text-[10px] font-semibold text-emerald-700 hover:underline whitespace-nowrap"
                        >
                          Diskusi / ACC WA →
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {docLinks.length > 0 && (
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-2.5">
              <h2 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <FolderOpen className="w-4 h-4 text-blue-600" /> Dokumen Resmi
                Proyek
              </h2>
              <div className="space-y-1.5">
                {docLinks.map((d, i) => (
                  <a
                    key={i}
                    href={d.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between text-xs font-semibold text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl px-3 py-2"
                  >
                    <span>{d.label}</span>
                    <ExternalLink className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  </a>
                ))}
              </div>
            </div>
          )}

          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <Camera className="w-4 h-4 text-emerald-600 shrink-0" />
                <h2 className="font-bold text-slate-900 text-sm">
                  Dokumentasi Progres Lapangan
                </h2>
              </div>
              <span className="text-[11px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
                {filteredPhotos.length} foto
              </span>
            </div>

            {photos.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pb-1">
                {["Semua", ...STAGE_OPTIONS].map((st) => {
                  const shortLabel =
                    st === "Semua" ? "Semua" : st.split(" - ")[0];
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setPhotoFilterStage(st)}
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full whitespace-nowrap border ${
                        photoFilterStage === st
                          ? "bg-slate-900 text-white border-slate-900"
                          : "bg-slate-50 text-slate-600 border-slate-200"
                      }`}
                    >
                      {shortLabel}
                    </button>
                  );
                })}
              </div>
            )}

            {filteredPhotos.length === 0 ? (
              <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 text-center text-slate-500 text-xs">
                Belum ada foto progres pada tahap ini.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredPhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="rounded-xl overflow-hidden border border-slate-200"
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxPhoto(photo)}
                      className="block w-full text-left"
                    >
                      <img
                        src={photo.image_url}
                        alt={photo.caption || "Progres lapangan"}
                        className="w-full h-56 object-cover bg-slate-100 hover:opacity-95 transition"
                      />
                    </button>
                    <div className="p-3 space-y-1">
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="text-emerald-700 font-semibold whitespace-nowrap">
                          {photo.date}
                        </span>
                        <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded truncate">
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
                placeholder="Renovasi Rumah Bapak Budi Mojokerto"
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
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm mt-1"
                />
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewProjectModal(false)}
                className="flex-1 border border-slate-300 text-slate-700 rounded-xl py-2.5 text-sm font-semibold"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={creatingProject}
                className="flex-1 bg-slate-900 text-white rounded-xl py-2.5 text-sm font-semibold"
              >
                {creatingProject ? "Menyimpan..." : "Simpan Proyek"}
              </button>
            </div>
          </form>
        </div>
      </div>
    );

  // INTERNAL HEADER
  const renderHeader = () => (
    <header className="bg-slate-900 text-white px-4 py-3.5 shadow sticky top-0 z-20">
      {copiedNotice && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-emerald-600 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-lg">
          {copiedNotice}
        </div>
      )}
      <div className="max-w-lg mx-auto space-y-2.5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-400 text-slate-900 flex items-center justify-center shrink-0">
            <Building2 className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <h1 className="font-bold text-sm leading-tight">
              MRU ICEMS v4.1 — Panel Internal
            </h1>
            <p className="text-[11px] text-slate-300 truncate">
              {isDirector ? "Direktur" : "Admin / Lapangan"} • {userEmail}
            </p>
          </div>
        </div>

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
              className="shrink-0 text-xs bg-amber-400 hover:bg-amber-300 text-slate-900 px-3 py-2 rounded-lg font-bold flex items-center gap-1 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" /> Proyek Baru
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isDirector && viewMode === "director" && (
            <button
              onClick={() => setViewMode("admin")}
              className="flex-1 text-xs bg-slate-700 hover:bg-slate-600 px-2.5 py-1.5 rounded-lg font-medium whitespace-nowrap"
            >
              Tab Admin
            </button>
          )}
          {isDirector && viewMode === "admin" && (
            <button
              onClick={() => setViewMode("director")}
              className="flex-1 text-xs bg-slate-700 hover:bg-slate-600 px-2.5 py-1.5 rounded-lg font-medium whitespace-nowrap"
            >
              Direktur
            </button>
          )}
          <button
            onClick={() => setViewMode("client")}
            className="flex-1 text-xs bg-emerald-600 hover:bg-emerald-500 px-2.5 py-1.5 rounded-lg font-medium flex items-center justify-center gap-1 whitespace-nowrap"
          >
            Link Klien <ExternalLink className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleLogout}
            className="flex-1 text-xs bg-rose-600 hover:bg-rose-500 px-2.5 py-1.5 rounded-lg font-medium flex items-center justify-center gap-1 whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" /> Keluar
          </button>
        </div>
      </div>
    </header>
  );

  // DIRECTOR DASHBOARD v4.1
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

          {progressDeviation <= -10 && (
            <div className="bg-rose-50 border border-rose-300 text-rose-800 rounded-2xl p-3 flex items-start gap-2 text-xs">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>
                <strong>Peringatan Deviasi Jadwal:</strong> Realisasi lapangan
                tertinggal <strong>{Math.abs(progressDeviation)}%</strong> dari
                rencana.
              </span>
            </div>
          )}

          {splitInvoiceAlerts.length > 0 && (
            <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded-2xl p-3 space-y-1 text-xs">
              <p className="font-bold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" /> Deteksi Akumulasi Nota
                Harian (Audit)
              </p>
              {splitInvoiceAlerts.map((a, i) => (
                <p key={i}>
                  • {a.date} — <strong>{a.vendor}</strong> ({a.count} nota, total{" "}
                  <strong>{formatRupiah(a.total)}</strong>)
                </p>
              ))}
            </div>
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
              <p
                className={`text-xs font-semibold mt-0.5 ${
                  rapRatioLeft < 10
                    ? "text-rose-600"
                    : rapRatioLeft < 25
                    ? "text-amber-700"
                    : "text-slate-500"
                }`}
              >
                Sisa RAP: {formatRupiah(sisaRap)} ({Math.round(rapRatioLeft)}%)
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
                Margin kotor rencana: {formatRupiah(plannedMargin)} • Kasbon:{" "}
                {formatRupiah(totalKasbon)}
              </p>
            </div>

            <div
              className={`rounded-2xl p-4 shadow-sm border ${
                realCashBalance < 0
                  ? "bg-rose-50 border-rose-200"
                  : "bg-emerald-50/70 border-emerald-200"
              }`}
            >
              <p className="text-xs text-slate-600 flex items-center gap-1.5 font-medium">
                <Landmark className="w-3.5 h-3.5" /> Saldo Kas Riil Proyek
              </p>
              <p
                className={`text-2xl font-extrabold mt-1 ${
                  realCashBalance < 0 ? "text-rose-700" : "text-emerald-800"
                }`}
              >
                {formatRupiah(realCashBalance)}
              </p>
              <p className="text-[11px] text-slate-600 mt-0.5">
                Masuk (Termin Lunas): {formatRupiah(totalCashIn)} • Keluar:{" "}
                {formatRupiah(totalExpenses + totalKasbon)}
              </p>
            </div>

            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-emerald-600" /> Progres
                & Deviasi
              </p>
              <p className="text-2xl font-bold text-emerald-600 mt-1">
                {project.actual_progress || 0}% / {project.plan_progress || 0}%
              </p>
              <p
                className={`text-xs font-semibold mt-0.5 ${
                  progressDeviation < -5
                    ? "text-rose-600"
                    : progressDeviation > 0
                    ? "text-emerald-700"
                    : "text-slate-500"
                }`}
              >
                Deviasi: {progressDeviation >= 0 ? "+" : ""}
                {progressDeviation}%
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

            <button
              type="button"
              onClick={() => setShowDocsConfig((v) => !v)}
              className="w-full flex items-center justify-between gap-2 text-xs font-bold text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5"
            >
              <span className="text-left">
                PIN, Rekening & Arsip Drive ({filledDocsCount}/4)
                {project.client_pin ? " • PIN Aktif" : ""}
              </span>
              {showDocsConfig ? (
                <ChevronUp className="w-4 h-4 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 shrink-0" />
              )}
            </button>

            {showDocsConfig && (
              <div className="space-y-2.5 bg-slate-50 border border-slate-200 rounded-xl p-3">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] text-slate-500 whitespace-nowrap">
                      PIN Klien (opsional)
                    </label>
                    <input
                      type="text"
                      placeholder="Misal: 1234"
                      value={clientPinInput}
                      onChange={(e) => setClientPinInput(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs mt-0.5 bg-white"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-500 whitespace-nowrap">
                      Batas ACC Admin (Rp)
                    </label>
                    <input
                      type="number"
                      value={thresholdInput}
                      onChange={(e) => setThresholdInput(e.target.value)}
                      className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs mt-0.5 bg-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[11px] text-slate-500">
                    Alamat Lokasi Proyek
                  </label>
                  <input
                    type="text"
                    placeholder="Alamat lengkap lokasi proyek"
                    value={addressInput}
                    onChange={(e) => setAddressInput(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs mt-0.5 bg-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-500">
                    Tgl Mulai / Status Awal
                  </label>
                  <input
                    type="text"
                    placeholder="Misal: 20/12/2026 atau Menunggu SPK & DP"
                    value={startDateInput}
                    onChange={(e) => setStartDateInput(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs mt-0.5 bg-white"
                  />
                </div>
                <div>
                  <label className="text-[11px] text-slate-500">
                    Target Selesai
                  </label>
                  <input
                    type="text"
                    placeholder="Misal: 20/02/2027"
                    value={targetEndDateInput}
                    onChange={(e) => setTargetEndDateInput(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs mt-0.5 bg-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    placeholder="Nama Bank"
                    value={bankNameInput}
                    onChange={(e) => setBankNameInput(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                  />
                  <input
                    type="text"
                    placeholder="Nomor Rekening"
                    value={bankAccNumInput}
                    onChange={(e) => setBankAccNumInput(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Atas Nama Rekening"
                  value={bankAccNameInput}
                  onChange={(e) => setBankAccNameInput(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                />
                <input
                  type="url"
                  placeholder="Link Drive PDF SPK / Kontrak"
                  value={spkUrlInput}
                  onChange={(e) => setSpkUrlInput(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                />
                <input
                  type="url"
                  placeholder="Link Drive PDF RAB Final"
                  value={rabUrlInput}
                  onChange={(e) => setRabUrlInput(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                />
                <input
                  type="url"
                  placeholder="Link Drive Gambar Kerja 2D/3D"
                  value={drawingUrlInput}
                  onChange={(e) => setDrawingUrlInput(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                />
                <input
                  type="url"
                  placeholder="Link Drive BAST-1 / BAST-2"
                  value={bastUrlInput}
                  onChange={(e) => setBastUrlInput(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-white"
                />
              </div>
            )}

            <div className="space-y-2.5 pt-1">
              <p className="text-xs text-slate-500">
                Status Pembayaran & Bukti Transfer Termin:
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

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleSendWhatsAppReminder}
                className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-4 h-4" /> Pengingat WA
              </button>
              <button
                type="button"
                onClick={handleCopyClientLink}
                className="bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 rounded-xl py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5"
              >
                <Copy className="w-4 h-4" /> Salin Link + PIN
              </button>
            </div>
          </div>

          {expenses.some((e) => e.approval_status === "Menunggu ACC") && (
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-amber-300 space-y-2.5">
              <h2 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-amber-600" /> Belanja
                Menunggu ACC Direktur
              </h2>
              {expenses
                .filter((e) => e.approval_status === "Menunggu ACC")
                .map((item) => (
                  <div
                    key={item.id}
                    className="border border-amber-200 bg-amber-50/40 rounded-xl p-2.5 flex items-center justify-between gap-2"
                  >
                    <div>
                      <p className="text-xs font-semibold text-slate-900">
                        {item.description}
                      </p>
                      <p className="text-[11px] text-slate-600">
                        {item.date} • {item.vendor} •{" "}
                        {formatRupiah(item.amount)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleApproveExpense(item)}
                      className="text-xs bg-emerald-600 text-white px-2.5 py-1.5 rounded-lg font-semibold shrink-0 whitespace-nowrap"
                    >
                      ACC & Kunci
                    </button>
                  </div>
                ))}
            </div>
          )}

          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-2.5">
            <h2 className="font-bold text-slate-900 text-sm">
              Pantauan Lapangan (Read-Only)
            </h2>
            <button
              type="button"
              onClick={() => setShowDirIssues((v) => !v)}
              className="w-full flex items-center justify-between text-xs font-semibold bg-amber-50 border border-amber-200 text-amber-900 rounded-xl px-3 py-2"
            >
              <span className="flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" /> Kendala Lapangan (
                {issueLogs.length})
              </span>
              {showDirIssues ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            {showDirIssues && (
              <div className="space-y-1.5">
                {issueLogs.length === 0 ? (
                  <p className="text-xs text-slate-500 italic px-1">
                    Belum ada kendala tercatat.
                  </p>
                ) : (
                  issueLogs.map((log) => (
                    <div
                      key={log.id}
                      className="text-xs border border-slate-200 rounded-xl p-2.5 bg-slate-50"
                    >
                      <p className="font-semibold text-slate-800">
                        {log.category} • {log.date}
                      </p>
                      <p className="text-slate-600">{log.description}</p>
                    </div>
                  ))
                )}
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowDirWorkers((v) => !v)}
              className="w-full flex items-center justify-between text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-800 rounded-xl px-3 py-2"
            >
              <span className="flex items-center gap-1.5">
                <HardHat className="w-3.5 h-3.5" /> Absensi & Kasbon Tukang (
                {workerLogs.length})
              </span>
              {showDirWorkers ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            {showDirWorkers && (
              <div className="space-y-1.5">
                {workerLogs.length === 0 ? (
                  <p className="text-xs text-slate-500 italic px-1">
                    Belum ada data absensi tukang.
                  </p>
                ) : (
                  workerLogs.map((w) => (
                    <div
                      key={w.id}
                      className="text-xs border border-slate-200 rounded-xl p-2.5 flex items-center justify-between gap-2 bg-slate-50"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-800">
                          {w.worker_name} ({w.role}) • {w.attendance}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {w.date} {w.notes ? `• ${w.notes}` : ""}
                        </p>
                      </div>
                      {Number(w.kasbon) > 0 && (
                        <span className="font-bold text-rose-700 shrink-0 whitespace-nowrap">
                          {formatRupiah(w.kasbon)}
                        </span>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-blue-600 shrink-0" /> Kontrol
                CCO
              </h2>
              <span className="text-[11px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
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
                            {item.date} • {formatRupiah(item.amount)} •
                            Dibatalkan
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

  // ADMIN / LAPANGAN VIEW v4.1
  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {renderHeader()}
      {renderNewProjectModal()}
      <main className="max-w-lg mx-auto p-4 space-y-4">
        <div className="grid grid-cols-5 gap-1 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm">
          {[
            { id: "foto", label: "Foto", count: photos.length },
            { id: "belanja", label: "Belanja", count: expenses.length },
            { id: "kendala", label: "Kendala", count: issueLogs.length },
            { id: "tukang", label: "Tukang", count: workerLogs.length },
            { id: "cco", label: "CCO", count: ccoItems.length },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setAdminTab(tab.id)}
              className={`py-2 px-0.5 text-[11px] font-bold rounded-xl transition whitespace-nowrap flex flex-col items-center leading-tight ${
                adminTab === tab.id
                  ? "bg-slate-900 text-amber-400 shadow"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[9px] font-semibold mt-0.5 ${
                  adminTab === tab.id ? "text-slate-300" : "text-slate-400"
                }`}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {adminTab === "foto" && (
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3">
            <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Camera className="w-5 h-5 text-emerald-600" /> Unggah Foto
              Progres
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
            {photoPreviewUrl && (
              <div className="relative rounded-xl overflow-hidden border border-slate-200">
                <img
                  src={photoPreviewUrl}
                  alt="Preview"
                  className="w-full h-44 object-cover"
                />
                <button
                  type="button"
                  onClick={() => setPhotoFile(null)}
                  className="absolute top-2 right-2 bg-slate-900/80 text-white p-1 rounded-full"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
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
                    className="absolute top-2 right-2 bg-rose-600 text-white p-1.5 rounded-lg shadow"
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
          </div>
        )}

        {adminTab === "belanja" && (
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3">
            <div className="flex flex-col gap-1">
              <h2 className="font-bold text-slate-900 text-base">
                Catat Belanja & Gaji Tukang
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
                placeholder="Nama toko / tukang"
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
                className="w-full bg-slate-900 text-white rounded-xl py-2.5 text-sm font-semibold"
              >
                {savingExpense
                  ? "Menyimpan..."
                  : editingExpenseId
                  ? "Simpan Perubahan"
                  : "Simpan Catatan"}
              </button>
            </form>

            {/* KARTU BELANJA v4.1: 2 Baris Lega agar tidak sempit di HP */}
            <div className="space-y-2 pt-2">
              {expenses.map((item) => (
                <div
                  key={item.id}
                  className="border border-slate-200 rounded-xl p-3 space-y-2 bg-slate-50/40"
                >
                  <div>
                    <p className="text-[11px] text-slate-500">
                      {item.category} • {item.date} • {item.vendor}
                    </p>
                    <p className="text-sm font-semibold text-slate-900">
                      {item.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-100">
                    <span
                      className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${
                        item.approval_status === "ACC Direktur"
                          ? "bg-emerald-100 text-emerald-700"
                          : item.approval_status === "Menunggu ACC"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {item.approval_status || "Otomatis"}
                      {item.is_locked ? " • Terkunci" : ""}
                    </span>
                    <div className="flex items-center gap-2.5 shrink-0">
                      {item.receipt_url && (
                        <a
                          href={item.receipt_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-semibold text-blue-600 hover:underline whitespace-nowrap"
                        >
                          Nota
                        </a>
                      )}
                      <span className="text-sm font-bold text-slate-900 whitespace-nowrap">
                        {formatRupiah(item.amount)}
                      </span>
                      {(!item.is_locked || isDirector) && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleEditExpense(item)}
                            className="text-amber-600"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteExpense(item)}
                            className="text-rose-600"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {adminTab === "kendala" && (
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3">
            <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" /> Laporan
              Kendala (Issue Log)
            </h2>
            <form onSubmit={handleSaveIssueLog} className="space-y-2.5">
              <select
                value={issueCat}
                onChange={(e) => setIssueCat(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
              >
                <option value="Kendala Cuaca">Kendala Cuaca / Hujan</option>
                <option value="Material Kosong">Material Kosong di Toko</option>
                <option value="Revisi Owner">Revisi dari Owner</option>
                <option value="Lainnya">Kendala Teknis Lainnya</option>
              </select>
              <input
                type="text"
                placeholder="Detail kendala di lapangan"
                value={issueDesc}
                onChange={(e) => setIssueDesc(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
              />
              <label className="block w-full border-2 border-dashed border-slate-300 rounded-xl py-2 text-center text-xs text-slate-600 cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => setIssuePhoto(e.target.files?.[0] || null)}
                />
                {issuePhoto ? issuePhoto.name : "Foto Bukti Kendala (opsional)"}
              </label>
              <button
                type="submit"
                disabled={savingIssue}
                className="w-full bg-amber-500 hover:bg-amber-400 text-slate-900 rounded-xl py-2 text-sm font-bold"
              >
                {savingIssue
                  ? "Menyimpan..."
                  : editingIssueId
                  ? "Simpan Perubahan"
                  : "Catat Kendala"}
              </button>
            </form>
            {issueLogs.length > 0 && (
              <div className="space-y-1.5 pt-1">
                {issueLogs.map((log) => (
                  <div
                    key={log.id}
                    className="text-xs border border-slate-200 rounded-xl p-2.5 bg-slate-50 flex items-start justify-between gap-2"
                  >
                    <div>
                      <p className="font-semibold text-slate-800">
                        {log.category} • {log.date}
                      </p>
                      <p className="text-slate-600">{log.description}</p>
                      {log.photo_url && (
                        <a
                          href={log.photo_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-600 font-semibold hover:underline"
                        >
                          Lihat Foto ↗
                        </a>
                      )}
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingIssueId(log.id);
                          setIssueCat(log.category || "Kendala Cuaca");
                          setIssueDesc(log.description || "");
                        }}
                        className="text-amber-600"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteIssue(log.id)}
                        className="text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {adminTab === "tukang" && (
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <HardHat className="w-4 h-4 text-slate-700 shrink-0" /> Absensi
                & Kasbon
              </h2>
              <span className="text-[11px] font-semibold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full whitespace-nowrap shrink-0">
                Kasbon: {formatRupiah(totalKasbon)}
              </span>
            </div>
            <form onSubmit={handleSaveWorkerLog} className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Nama tukang"
                  value={workerName}
                  onChange={(e) => setWorkerName(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                />
                <select
                  value={workerRole}
                  onChange={(e) => setWorkerRole(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
                >
                  <option value="Mandor">Mandor</option>
                  <option value="Tukang">Tukang</option>
                  <option value="Kenek">Kenek</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={workerAttendance}
                  onChange={(e) => setWorkerAttendance(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
                >
                  <option value="Hadir">Hadir</option>
                  <option value="Setengah Hari">Setengah Hari</option>
                  <option value="Lembur">Lembur</option>
                  <option value="Izin">Izin / Absen</option>
                </select>
                <input
                  type="number"
                  placeholder="Kasbon (Rp)"
                  value={workerKasbon}
                  onChange={(e) => setWorkerKasbon(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>
              <input
                type="text"
                placeholder="Catatan singkat (opsional)"
                value={workerNotes}
                onChange={(e) => setWorkerNotes(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={savingWorker}
                className="w-full bg-slate-800 hover:bg-slate-700 text-white rounded-xl py-2 text-sm font-semibold"
              >
                {savingWorker
                  ? "Menyimpan..."
                  : editingWorkerId
                  ? "Simpan Perubahan"
                  : "Simpan Absensi"}
              </button>
            </form>
            {workerLogs.length > 0 && (
              <div className="space-y-1.5 pt-1">
                {workerLogs.map((w) => (
                  <div
                    key={w.id}
                    className="text-xs border border-slate-200 rounded-xl p-2.5 flex items-center justify-between gap-2 bg-slate-50"
                  >
                    <div>
                      <p className="font-semibold text-slate-800">
                        {w.worker_name} ({w.role}) • {w.attendance}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {w.date} {w.notes ? `• ${w.notes}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {Number(w.kasbon) > 0 && (
                        <span className="font-bold text-rose-700">
                          {formatRupiah(w.kasbon)}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setEditingWorkerId(w.id);
                          setWorkerName(w.worker_name || "");
                          setWorkerRole(w.role || "Tukang");
                          setWorkerAttendance(w.attendance || "Hadir");
                          setWorkerKasbon(String(w.kasbon || ""));
                          setWorkerNotes(w.notes || "");
                        }}
                        className="text-amber-600"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteWorker(w.id)}
                        className="text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {adminTab === "cco" && (
          <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 space-y-3">
            <h2 className="font-bold text-slate-900 text-base flex items-center gap-2">
              <Receipt className="w-4 h-4 text-blue-600" /> Catat Tambah /
              Kurang (CCO)
            </h2>
            <form onSubmit={handleAddCco} className="space-y-2.5">
              <input
                type="text"
                placeholder="Contoh: Tambah 2 titik stopkontak"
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
                className="w-full bg-blue-600 text-white rounded-xl py-2.5 text-sm font-semibold"
              >
                {savingCco ? "Menyimpan..." : "Tambah CCO"}
              </button>
            </form>

            {ccoItems.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <p className="text-xs font-bold text-slate-700">
                  Riwayat Pengajuan CCO ({ccoItems.length})
                </p>
                {ccoItems.map((item) => (
                  <div
                    key={item.id}
                    className="border border-slate-200 rounded-xl p-2.5 flex items-center justify-between gap-2 bg-slate-50"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900">
                        {item.description}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {item.date} • {formatRupiah(item.amount)}
                      </p>
                    </div>
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap ${
                        item.status === "Disetujui Klien"
                          ? "bg-emerald-100 text-emerald-700"
                          : item.status === "Dibatalkan"
                          ? "bg-slate-200 text-slate-600"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {item.status || "Menunggu ACC"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
