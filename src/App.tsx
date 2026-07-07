import React, { useState, useEffect } from "react";
import { 
  LayoutDashboard, 
  FileText, 
  Archive, 
  User, 
  LogOut, 
  School,
  ChevronDown,
  ShieldAlert,
  Sliders,
  Settings,
  Bell,
  Search,
  Plus,
  Download,
  CheckCircle,
  AlertTriangle,
  ShieldCheck,
  FileUp,
  Trash2,
  Database,
  Terminal,
  Layers,
  Code,
  ArrowRight,
  Sparkles,
  ExternalLink,
  BookOpen
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

// Types for Multi-Tenant Simulator
interface SchoolTenant {
  id: string;
  name: string;
  slug: string;
  principal: string;
  nip: string;
}

interface Letter {
  id: string;
  schoolId: string;
  direction: "SURAT_MASUK" | "SURAT_KELUAR";
  letterNumber: string;
  title: string;
  senderReceiver: string;
  letterDate: string;
  fileUrl: string | null;
  classificationCode: string;
  createdAt: string;
}

interface SchoolAsset {
  id: string;
  schoolId: string;
  code: string;
  name: string;
  category: string;
  quantity: number;
  condition: "Baik" | "Rusak Ringan" | "Rusak Berat" | "Dihapus";
  location: string;
  priceValue: number;
  sourceOfFund: "BOSP_REGULER" | "BOSP_KINERJA" | "KOMITE" | "HIBAH";
}

interface AuditLog {
  timestamp: string;
  type: "MIDDLEWARE" | "DATABASE" | "ACTION" | "UPLOAD";
  message: string;
}

// Simulated Tenants
const SCHOOLS_DATA: SchoolTenant[] = [
  {
    id: "SMPK-PAMEKASAN-1",
    name: "SMPK Negeri 1 Pamekasan",
    slug: "smpk-negeri-1-pamekasan",
    principal: "Drs. H. Mulyono, M.Pd.",
    nip: "196805121994031005"
  },
  {
    id: "SMPK-PAMEKASAN-2",
    name: "SMPK Negeri 2 Pamekasan",
    slug: "smpk-negeri-2-pamekasan",
    principal: "Hj. Endang Sulastri, S.Pd., M.Si.",
    nip: "197211041998022002"
  },
  {
    id: "SMPK-PAMEKASAN-3",
    name: "SMPK Swasta Maria Pamekasan",
    slug: "smpk-swasta-maria-pamekasan",
    principal: "Sr. Maria Yosephine, S.S.T.",
    nip: "198103152009042001"
  }
];

// Seeded Multi-Tenant Letter Data
const SEEDED_LETTERS: Letter[] = [
  // School 1 Letters
  {
    id: "let_001",
    schoolId: "SMPK-PAMEKASAN-1",
    direction: "SURAT_MASUK",
    letterNumber: "045.2/101/432.301/2026",
    title: "Surat Edaran Dinas Pendidikan Kabupaten Pamekasan Tentang Implementasi BOSP Perbup 11/2025",
    senderReceiver: "Dinas Pendidikan Kabupaten Pamekasan",
    letterDate: "2026-06-15",
    fileUrl: "https://r2.schoolarchives.id/SMPK-PAMEKASAN-1/se_dinas_bosp_2026.pdf",
    classificationCode: "045.2",
    createdAt: "2026-06-15T08:00:00Z"
  },
  {
    id: "let_002",
    schoolId: "SMPK-PAMEKASAN-1",
    direction: "SURAT_KELUAR",
    letterNumber: "024/012/SMPK.P/2026",
    title: "Undangan Berita Acara Rapat Evaluasi Sarpras Triwulan II & Komite Sekolah",
    senderReceiver: "Komite Sekolah & Wali Murid",
    letterDate: "2026-07-02",
    fileUrl: "https://r2.schoolarchives.id/SMPK-PAMEKASAN-1/ba_rapat_sarpras_t2.pdf",
    classificationCode: "024",
    createdAt: "2026-07-02T10:30:00Z"
  },
  {
    id: "let_003",
    schoolId: "SMPK-PAMEKASAN-1",
    direction: "SURAT_MASUK",
    letterNumber: "900/188/432.301/2026",
    title: "Pemberitahuan Pencairan Dana BOSP Reguler Tahap II Tahun Anggaran 2026",
    senderReceiver: "Badan Keuangan Daerah Kabupaten Pamekasan",
    letterDate: "2026-07-04",
    fileUrl: "https://r2.schoolarchives.id/SMPK-PAMEKASAN-1/bosp_pencairan_t2.pdf",
    classificationCode: "900",
    createdAt: "2026-07-04T14:22:00Z"
  },
  // School 2 Letters
  {
    id: "let_004",
    schoolId: "SMPK-PAMEKASAN-2",
    direction: "SURAT_MASUK",
    letterNumber: "045.2/204/432.301/2026",
    title: "Instruksi Pelaksanaan Akreditasi Sarana dan Prasarana Perpustakaan Sekolah",
    senderReceiver: "Badan Akreditasi Nasional Kabupaten Pamekasan",
    letterDate: "2026-06-20",
    fileUrl: null,
    classificationCode: "045.2",
    createdAt: "2026-06-20T09:15:00Z"
  },
  {
    id: "let_005",
    schoolId: "SMPK-PAMEKASAN-2",
    direction: "SURAT_KELUAR",
    letterNumber: "800/041/SMPK2/2026",
    title: "Laporan Pemutakhiran Data Ruang Kelas Rusak Berat ke Dapodik",
    senderReceiver: "Sekretaris Dinas Pendidikan Pamekasan",
    letterDate: "2026-07-01",
    fileUrl: "https://r2.schoolarchives.id/SMPK-PAMEKASAN-2/laporan_dapodik_rusak.pdf",
    classificationCode: "800",
    createdAt: "2026-07-01T11:40:00Z"
  },
  // School 3 Letters
  {
    id: "let_006",
    schoolId: "SMPK-PAMEKASAN-3",
    direction: "SURAT_MASUK",
    letterNumber: "421/008/Maria/2026",
    title: "Surat Keputusan Izin Operasional Penyelenggaraan Sarana Pendidikan Swasta",
    senderReceiver: "Kepala Dinas Pendidikan Pamekasan",
    letterDate: "2026-05-18",
    fileUrl: "https://r2.schoolarchives.id/SMPK-PAMEKASAN-3/ijin_operasional.pdf",
    classificationCode: "421",
    createdAt: "2026-05-18T10:00:00Z"
  }
];

// Seeded Multi-Tenant Asset Data
const SEEDED_ASSETS: SchoolAsset[] = [
  // School 1 Assets
  {
    id: "ast_001",
    schoolId: "SMPK-PAMEKASAN-1",
    code: "1.02.01.03.001",
    name: "Laptop ASUS ExpertBook P1 Core i5",
    category: "Peralatan & Komputer",
    quantity: 15,
    condition: "Baik",
    location: "Laboratorium Multimedia",
    priceValue: 12500000,
    sourceOfFund: "BOSP_REGULER"
  },
  {
    id: "ast_002",
    schoolId: "SMPK-PAMEKASAN-1",
    code: "1.02.01.03.002",
    name: "Proyektor Epson EB-X400 3300 Lumens",
    category: "Peralatan & Komputer",
    quantity: 8,
    condition: "Baik",
    location: "Ruang Kelas IX A",
    priceValue: 6800000,
    sourceOfFund: "BOSP_REGULER"
  },
  {
    id: "ast_003",
    schoolId: "SMPK-PAMEKASAN-1",
    code: "1.02.01.03.003",
    name: "Lemari Kayu Jati Kaca Arsip Guru",
    category: "Mebel & Ruangan",
    quantity: 5,
    condition: "Rusak Berat",
    location: "Kantor Tata Usaha",
    priceValue: 2400000,
    sourceOfFund: "KOMITE"
  },
  {
    id: "ast_004",
    schoolId: "SMPK-PAMEKASAN-1",
    code: "1.02.01.03.004",
    name: "PC Desktop Lenovo ThinkCentre M70",
    category: "Peralatan & Komputer",
    quantity: 10,
    condition: "Rusak Berat",
    location: "Gudang Sarpras Belakang",
    priceValue: 8500000,
    sourceOfFund: "BOSP_REGULER"
  },
  // School 2 Assets
  {
    id: "ast_005",
    schoolId: "SMPK-PAMEKASAN-2",
    code: "1.02.01.03.005",
    name: "Server PC HP ProLiant ML30 Gen10",
    category: "Peralatan & Komputer",
    quantity: 1,
    condition: "Baik",
    location: "Server Room Utama",
    priceValue: 34000000,
    sourceOfFund: "BOSP_KINERJA"
  },
  {
    id: "ast_006",
    schoolId: "SMPK-PAMEKASAN-2",
    code: "1.02.01.03.006",
    name: "Kursi Belajar Siswa Chitose",
    category: "Mebel & Ruangan",
    quantity: 120,
    condition: "Baik",
    location: "Ruang Kelas VII A - VII D",
    priceValue: 450000,
    sourceOfFund: "BOSP_REGULER"
  },
  {
    id: "ast_007",
    schoolId: "SMPK-PAMEKASAN-2",
    code: "1.02.01.03.007",
    name: "Printer Canon Pixma G3010 Ink Tank",
    category: "Peralatan & Komputer",
    quantity: 4,
    condition: "Rusak Berat",
    location: "Ruang Guru Utama",
    priceValue: 2850000,
    sourceOfFund: "KOMITE"
  },
  // School 3 Assets
  {
    id: "ast_008",
    schoolId: "SMPK-PAMEKASAN-3",
    code: "1.02.01.03.008",
    name: "Sound System Portable Behringer 500W",
    category: "Peralatan & Komputer",
    quantity: 2,
    condition: "Baik",
    location: "Aula Pertemuan Maria",
    priceValue: 18500000,
    sourceOfFund: "HIBAH"
  },
  {
    id: "ast_009",
    schoolId: "SMPK-PAMEKASAN-3",
    code: "1.02.01.03.009",
    name: "Air Conditioner Daikin 1.5 PK",
    category: "Mebel & Ruangan",
    quantity: 6,
    condition: "Rusak Berat",
    location: "Ruang Komputer Maria",
    priceValue: 5500000,
    sourceOfFund: "HIBAH"
  }
];

export default function App() {
  // Current States
  const [activeSchool, setActiveSchool] = useState<SchoolTenant>(SCHOOLS_DATA[0]);
  const [activeTab, setActiveTab] = useState<"dashboard" | "archives" | "sarpras" | "sandbox">("dashboard");
  const [letters, setLetters] = useState<Letter[]>(SEEDED_LETTERS);
  const [assets, setAssets] = useState<SchoolAsset[]>(SEEDED_ASSETS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([
    { timestamp: new Date().toLocaleTimeString(), type: "MIDDLEWARE", message: "Edge Middleware successfully intercepted route. Extracted tenant context: school_slug=" + SCHOOLS_DATA[0].slug },
    { timestamp: new Date().toLocaleTimeString(), type: "MIDDLEWARE", message: "Header injected: X-Tenant-School-ID = " + SCHOOLS_DATA[0].id },
    { timestamp: new Date().toLocaleTimeString(), type: "DATABASE", message: "Neon DB Connection initialized. Query scoped under tenant: " + SCHOOLS_DATA[0].id }
  ]);

  // Log function helper
  const addLog = (type: "MIDDLEWARE" | "DATABASE" | "ACTION" | "UPLOAD", message: string) => {
    setAuditLogs(prev => [
      { timestamp: new Date().toLocaleTimeString(), type, message },
      ...prev
    ].slice(0, 50));
  };

  // Change school tenant
  const handleSchoolChange = (school: SchoolTenant) => {
    setActiveSchool(school);
    addLog("MIDDLEWARE", `Edge Middleware extracted X-Tenant-School-ID: ${school.id} from slug /${school.slug}`);
    addLog("DATABASE", `Query isolated successfully. Neon DB re-routed query with tenant key schema restriction: school_id = '${school.id}'`);
  };

  // Archive filtering & actions
  const [letterSearch, setLetterSearch] = useState("");
  const [letterDirection, setLetterDirection] = useState<"ALL" | "SURAT_MASUK" | "SURAT_KELUAR">("ALL");
  const [isAddLetterOpen, setIsAddLetterOpen] = useState(false);
  const [newLetterForm, setNewLetterForm] = useState({
    direction: "SURAT_MASUK" as "SURAT_MASUK" | "SURAT_KELUAR",
    letterNumber: "",
    title: "",
    senderReceiver: "",
    letterDate: new Date().toISOString().split('T')[0],
    classificationCode: "045.2"
  });
  const [letterError, setLetterError] = useState("");
  const [letterSuccess, setLetterSuccess] = useState("");

  const filteredLetters = letters
    .filter(l => l.schoolId === activeSchool.id)
    .filter(l => letterDirection === "ALL" ? true : l.direction === letterDirection)
    .filter(l => 
      l.title.toLowerCase().includes(letterSearch.toLowerCase()) ||
      l.letterNumber.toLowerCase().includes(letterSearch.toLowerCase()) ||
      l.senderReceiver.toLowerCase().includes(letterSearch.toLowerCase())
    );

  const handleCreateLetter = (e: React.FormEvent) => {
    e.preventDefault();
    setLetterError("");
    setLetterSuccess("");

    // Validate using Pamekasan legal standard format
    const numberRegex = /^[\w.\-\/]+$/;
    if (!numberRegex.test(newLetterForm.letterNumber)) {
      setLetterError("VALIDASI ERROR: Format Nomor Surat tidak valid. Hanya karakter Alfanumerik, '.', '-', '/' yang diperbolehkan.");
      addLog("ACTION", `Letter insertion rejected. Invalid format: ${newLetterForm.letterNumber}`);
      return;
    }

    if (newLetterForm.title.trim().length < 5) {
      setLetterError("VALIDASI ERROR: Judul arsip surat minimal harus 5 karakter.");
      return;
    }

    // Insert
    const newLetter: Letter = {
      id: `let_${Date.now()}`,
      schoolId: activeSchool.id,
      direction: newLetterForm.direction,
      letterNumber: newLetterForm.letterNumber,
      title: newLetterForm.title,
      senderReceiver: newLetterForm.senderReceiver,
      letterDate: newLetterForm.letterDate,
      fileUrl: `https://r2.schoolarchives.id/${activeSchool.slug}/letters/${Date.now()}.pdf`,
      classificationCode: newLetterForm.classificationCode,
      createdAt: new Date().toISOString()
    };

    setLetters([newLetter, ...letters]);
    setLetterSuccess("Arsip surat resmi berhasil didaftarkan dan terindeks dalam database!");
    addLog("ACTION", `[Server Action: createLetterAction] Secured Tenant: ${activeSchool.id} | Inserted Letter Number: ${newLetter.letterNumber}`);
    addLog("DATABASE", `[NeonDB] Scoped transaction completed. ID: ${newLetter.id} verified.`);

    setTimeout(() => {
      setIsAddLetterOpen(false);
      setNewLetterForm({
        direction: "SURAT_MASUK",
        letterNumber: "",
        title: "",
        senderReceiver: "",
        letterDate: new Date().toISOString().split('T')[0],
        classificationCode: "045.2"
      });
      setLetterSuccess("");
    }, 1500);
  };

  // Sarpras filtering & actions
  const [sarprasSearch, setSarprasSearch] = useState("");
  const [selectedAsset, setSelectedAsset] = useState<SchoolAsset | null>(null);
  const [isDisposalOpen, setIsDisposalOpen] = useState(false);
  const [disposalForm, setDisposalForm] = useState({
    disposalNumber: "",
    reason: "",
    signedPdfUrl: ""
  });
  const [disposalError, setDisposalError] = useState("");
  const [disposalSuccess, setDisposalSuccess] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploadingFile, setIsUploadingFile] = useState(false);

  const activeSchoolAssets = assets.filter(a => a.schoolId === activeSchool.id);
  const totalAssets = activeSchoolAssets.length;
  const goodAssetsCount = activeSchoolAssets.filter(a => a.condition === "Baik").length;
  const heavyDamagedCount = activeSchoolAssets.filter(a => a.condition === "Rusak Berat").length;
  const ledgerValue = activeSchoolAssets.reduce((sum, item) => {
    if (item.condition !== "Dihapus") {
      return sum + (item.priceValue * item.quantity);
    }
    return sum;
  }, 0);

  const filteredAssets = activeSchoolAssets.filter(a => 
    a.name.toLowerCase().includes(sarprasSearch.toLowerCase()) ||
    a.code.toLowerCase().includes(sarprasSearch.toLowerCase()) ||
    a.location.toLowerCase().includes(sarprasSearch.toLowerCase())
  );

  const triggerDisposalModal = (asset: SchoolAsset) => {
    setSelectedAsset(asset);
    setDisposalForm({
      disposalNumber: `024/BA-HAPUS/SMPK-${activeSchool.id.split('-').pop()}/${new Date().getFullYear()}`,
      reason: "",
      signedPdfUrl: ""
    });
    setDisposalError("");
    setDisposalSuccess("");
    setUploadProgress(0);
    setIsUploadingFile(false);
    setIsDisposalOpen(true);
  };

  const handleFileUploadSim = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.type !== "application/pdf") {
        setDisposalError("VALIDASI ERROR: Hanya berkas PDF Berita Acara resmi yang diperbolehkan.");
        return;
      }
      setIsUploadingFile(true);
      setUploadProgress(15);
      addLog("UPLOAD", `Initiating S3 client presigned handshake for file: ${file.name}`);

      setTimeout(() => {
        setUploadProgress(50);
        addLog("UPLOAD", `Presigned authorization verified. Transmitting directly to Cloudflare R2 bucket...`);
        
        setTimeout(() => {
          setUploadProgress(100);
          const finalR2Url = `https://r2.schoolarchives.id/${activeSchool.slug}/disposals/${selectedAsset?.id}_ba_hapus.pdf`;
          setDisposalForm(prev => ({ ...prev, signedPdfUrl: finalR2Url }));
          setIsUploadingFile(false);
          addLog("UPLOAD", `Transmission completed. Storage URL registered: ${finalR2Url}`);
        }, 800);
      }, 500);
    }
  };

  const handleExecuteDisposal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsset) return;

    if (!disposalForm.signedPdfUrl) {
      setDisposalError("VALIDASI ERROR: Anda wajib mengunggah pindaian Berita Acara (Signed PDF) sebagai syarat audit BOSP.");
      return;
    }

    if (!disposalForm.disposalNumber.includes("BA-HAPUS")) {
      setDisposalError("VALIDASI ERROR: Nomor dokumen wajib menyertakan kode BA-HAPUS.");
      return;
    }

    // Execute disposal (equivalent of transactions with RESTRICT validation check)
    // Update asset condition to 'Dihapus'
    setAssets(prev => prev.map(a => a.id === selectedAsset.id ? { ...a, condition: "Dihapus" } : a));
    setDisposalSuccess(`Penghapusan aset "${selectedAsset.name}" berhasil diverifikasi dan masuk Berita Acara!`);
    addLog("ACTION", `[Server Action: submitAssetDisposalAction] Executing transaction. Asset Condition updated to 'Dihapus'`);
    addLog("DATABASE", `[NeonDB] SQL Table school_assets condition updated. Inserted asset_disposals entry with composite key: school_id='${activeSchool.id}' and asset_id='${selectedAsset.id}'`);
    
    setTimeout(() => {
      setIsDisposalOpen(false);
      setSelectedAsset(null);
      setDisposalSuccess("");
    }, 1800);
  };

  const handleExportPDF = () => {
    // 1. Initialize PDF in Landscape mode
    const doc = new jsPDF({
      orientation: "landscape",
      unit: "mm",
      format: "a4"
    });

    // 2. Add Header info
    doc.setFillColor(17, 17, 17); // #111111 (almost black)
    doc.rect(15, 12, 267, 3, "F");

    // Corporate Identity
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text("JASASAJA MEMORY GROUPS - SISTEM INTEGRASI MULTI-TENANT", 15, 20);

    // Title
    doc.setFontSize(16);
    doc.setTextColor(17, 17, 17);
    doc.text("LAPORAN AUDIT INTERNAL INVENTARIS SARPRAS BOSP", 15, 27);

    // Metadata
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(85, 85, 85);
    doc.text(`Tenant Sekolah: ${activeSchool.name}`, 15, 33);
    doc.text(`ID Tenant: ${activeSchool.id}`, 15, 37);
    doc.text(`Alamat Slug: /${activeSchool.slug}`, 15, 41);

    // Right-aligned Metadata
    const rightAlignX = 282; // A4 landscape width is 297mm. 297 - 15 = 282 margin.
    doc.text(`Tanggal Cetak: ${new Date().toLocaleDateString("id-ID")} ${new Date().toLocaleTimeString("id-ID")}`, rightAlignX, 33, { align: "right" });
    doc.text(`Total Jenis Aset: ${filteredAssets.length} item`, rightAlignX, 37, { align: "right" });
    
    const activeAssetsValuation = filteredAssets.reduce((sum, item) => {
      return item.condition !== "Dihapus" ? sum + (item.priceValue * item.quantity) : sum;
    }, 0);
    doc.text(`Total Nilai Buku: Rp ${activeAssetsValuation.toLocaleString("id-ID")}`, rightAlignX, 41, { align: "right" });

    // 3. Prepare Table Data
    const tableHeaders = [
      ["No", "Kode Barang", "Nama Aset", "Kategori", "Qty", "Kondisi", "Lokasi Penyimpanan", "Sumber Dana", "Harga Satuan", "Total Nilai"]
    ];

    const tableRows = filteredAssets.map((asset, index) => [
      (index + 1).toString(),
      asset.code,
      asset.name,
      asset.category,
      `${asset.quantity} unit`,
      asset.condition === "Dihapus" ? "Dihapus (BA-HAPUS)" : asset.condition,
      asset.location,
      asset.sourceOfFund,
      `Rp ${asset.priceValue.toLocaleString("id-ID")}`,
      asset.condition === "Dihapus" ? "Rp 0" : `Rp ${(asset.priceValue * asset.quantity).toLocaleString("id-ID")}`
    ]);

    // 4. Draw Table using autoTable
    autoTable(doc, {
      head: tableHeaders,
      body: tableRows,
      startY: 47,
      theme: "striped",
      headStyles: {
        fillColor: [17, 17, 17],
        textColor: [255, 255, 255],
        fontSize: 8,
        fontStyle: "bold",
        halign: "left"
      },
      bodyStyles: {
        fontSize: 8,
        textColor: [51, 51, 51]
      },
      alternateRowStyles: {
        fillColor: [250, 250, 250]
      },
      columnStyles: {
        0: { cellWidth: 10 },
        1: { cellWidth: 32 },
        2: { cellWidth: 50, fontStyle: "bold" },
        3: { cellWidth: 30 },
        4: { cellWidth: 15 },
        5: { cellWidth: 25 },
        6: { cellWidth: 35 },
        7: { cellWidth: 22 },
        8: { cellWidth: 24 },
        9: { cellWidth: 24 }
      },
      margin: { left: 15, right: 15 },
      didDrawPage: (data) => {
        // Footer signature/acknowledgement
        const pageCount = doc.getNumberOfPages();
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        doc.text(`Halaman ${data.pageNumber} dari ${pageCount}`, 15, 200);
        doc.text("Sistem Manajemen Sarpras Multi-Tenant JASASAJA — Dokumen ini sah dan diakui sebagai berkas audit resmi BOSP.", 282, 200, { align: "right" });
      }
    });

    // 5. Add Signature Block at the end of PDF
    const finalY = (doc as any).lastAutoTable.finalY + 15;
    const pageHeight = doc.internal.pageSize.height;
    
    const drawSignature = (startY: number) => {
      // Left-side validator
      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(51, 51, 51);
      doc.text("Diverifikasi oleh Auditor,", 15, startY);
      doc.text("Elite Administrator Systems", 15, startY + 5);
      doc.setFont("helvetica", "bold");
      doc.text("SABRUN JAMIL", 15, startY + 23);
      doc.setFont("helvetica", "normal");
      doc.text("Sistem Integrasi JASASAJA", 15, startY + 27);

      // Right-side principal signoff
      doc.text("Mengetahui,", 210, startY);
      doc.text(`Kepala Sekolah ${activeSchool.name},`, 210, startY + 5);
      doc.setFont("helvetica", "bold");
      doc.text(activeSchool.principal.toUpperCase(), 210, startY + 23);
      doc.setFont("helvetica", "normal");
      doc.text(`NIP: ${activeSchool.nip}`, 210, startY + 27);
    };

    if (finalY + 35 > pageHeight) {
      doc.addPage();
      drawSignature(25);
    } else {
      drawSignature(finalY);
    }

    // Save
    const safeSchoolName = activeSchool.name.replace(/[^a-z0-9]/gi, "_").toLowerCase();
    doc.save(`audit_sarpras_${safeSchoolName}_${new Date().toISOString().split("T")[0]}.pdf`);

    // Add log
    addLog("ACTION", `Generated client-side PDF audit report for ${activeSchool.name} with ${filteredAssets.length} items.`);
  };

  // Sandbox source code display state
  const [sandboxFile, setSandboxFile] = useState<"layout" | "archives" | "sarpras" | "page">("layout");

  const filesCode = {
    layout: `// app/(dashboard)/[school_slug]/layout.tsx
import React from "react";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { School, LayoutDashboard, FileText, Archive, ShieldAlert, User, LogOut } from "lucide-react";

interface DashboardLayoutProps {
  children: React.ReactNode;
  params: Promise<{ school_slug: string }>;
}

export default async function DashboardLayout({ children, params }: DashboardLayoutProps) {
  const resolvedParams = await params;
  const { school_slug } = resolvedParams;

  // Retrieve tenant context securely from Edge-injected headers
  const headerStore = await headers();
  const tenantSchoolId = headerStore.get("x-tenant-school-id") || "SMPK-PAMEKASAN-MAIN";
  const userRole = headerStore.get("x-user-role") || "Elite Administrator";
  const userName = headerStore.get("x-user-name") || "Sabrun Jamil";

  const schoolName = school_slug ? school_slug.replace(/-/g, " ").toUpperCase() : "SMPK PAMEKASAN";

  return (
    <div className="flex min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans antialiased">
      {/* Sidebar Navigation */}
      <aside className="fixed inset-y-0 left-0 z-20 flex w-64 flex-col border-r border-[#E9ECEF] bg-white">
        <div className="flex h-16 items-center px-6 border-b border-[#E9ECEF]">
          <Link href={\`/\${school_slug}\`} className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded bg-[#1A1A1A] text-white">
              <span className="font-mono text-sm font-bold">JS</span>
            </div>
            <div>
              <span className="font-sans text-xs font-semibold tracking-widest text-[#1A1A1A]">JASASAJA</span>
              <span className="font-mono text-[9px] text-[#868E96] block uppercase">Memory Groups</span>
            </div>
          </Link>
        </div>
        <div className="px-6 py-4 border-b border-[#E9ECEF] bg-[#F8F9FA]">
          <div className="flex items-center gap-2">
            <School className="h-4 w-4 text-[#495057]" />
            <div className="flex flex-col">
              <span className="font-sans text-xs font-semibold text-[#343A40]">{schoolName}</span>
              <span className="font-mono text-[9px] text-[#495057]">ID: {tenantSchoolId}</span>
            </div>
          </div>
        </div>
        <nav className="flex-1 space-y-1 px-4 py-6">
          <Link href={\`/\${school_slug}\`} className="flex items-center gap-3 px-3 py-2 text-xs font-medium rounded text-[#495057]">
            <LayoutDashboard className="h-4 w-4" /> Dashboard
          </Link>
          <Link href={\`/\${school_slug}/archives\`} className="flex items-center gap-3 px-3 py-2 text-xs font-medium rounded text-[#495057]">
            <FileText className="h-4 w-4" /> Smart Digital Archives
          </Link>
          <Link href={\`/\${school_slug}/sarpras\`} className="flex items-center gap-3 px-3 py-2 text-xs font-medium rounded bg-[#F1F3F5] text-[#1A1A1A]">
            <Archive className="h-4 w-4" /> Sarpras & Inventory
          </Link>
        </nav>
      </aside>
      <div className="flex flex-1 flex-col pl-64">
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-[#E9ECEF] bg-white px-8">
          <div className="text-xs text-[#868E96]">Multi-Tenant Shell / {schoolName}</div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="block text-xs font-semibold">{userName}</span>
              <span className="text-[9px] text-[#2B8A3E] font-bold uppercase">{userRole}</span>
            </div>
          </div>
        </header>
        <main className="flex-1 p-8">{children}</main>
      </div>
    </div>
  );
}`,
    archives: `// app/actions/archives.ts
"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

export interface Letter {
  id: string;
  schoolId: string;
  direction: "SURAT_MASUK" | "SURAT_KELUAR";
  letterNumber: string;
  title: string;
  senderReceiver: string;
  letterDate: string;
  fileUrl: string | null;
  classificationCode: string;
}

export async function getTenantLettersAction(params: {
  direction?: "SURAT_MASUK" | "SURAT_KELUAR";
  page?: number;
  limit?: number;
  searchQuery?: string;
}) {
  const headerStore = await headers();
  const tenantSchoolId = headerStore.get("x-tenant-school-id");

  if (!tenantSchoolId) {
    throw new Error("SECURE_AUTH_ERROR: Missing tenant scope header.");
  }

  // Simulated Drizzle ORM query:
  // return await db.select().from(letters).where(
  //   and(
  //     eq(letters.schoolId, tenantSchoolId),
  //     direction ? eq(letters.direction, direction) : undefined
  //   )
  // );
}`,
    sarpras: `// app/actions/sarpras.ts
"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

export async function submitAssetDisposalAction(payload: {
  assetId: string;
  disposalNumber: string;
  reason: string;
  signedPdfUrl: string;
}) {
  const headerStore = await headers();
  const tenantSchoolId = headerStore.get("x-tenant-school-id");
  const userEmail = headerStore.get("x-user-email");

  if (!tenantSchoolId) {
    throw new Error("SECURE_AUTH_ERROR: Missing tenant context scope header.");
  }

  // Executes a Neon DB ACID transaction to ensure safety
  // await db.transaction(async (tx) => {
  //   // 1. Verify existence & ownership
  //   const asset = await tx.select().from(schoolAssets).where(
  //     and(eq(schoolAssets.id, payload.assetId), eq(schoolAssets.schoolId, tenantSchoolId))
  //   ).first();
  //
  //   // 2. Strict validation matching ON DELETE RESTRICT pattern equivalents
  //   if (asset.condition === "Baik" || asset.condition === "Dihapus") {
  //     throw new Error("COMPLIANCE_REJECTED: Constraint violation.");
  //   }
  //
  //   // 3. Insert audit ledger log
  //   await tx.insert(assetDisposals).values({
  //     id: \`disp_\${Date.now()}\`,
  //     schoolId: tenantSchoolId,
  //     assetId: asset.id,
  //     disposalNumber: payload.disposalNumber,
  //     reason: payload.reason,
  //     signedPdfUrl: payload.signedPdfUrl,
  //     disposedBy: userEmail
  //   });
  //
  //   // 4. Update asset status
  //   await tx.update(schoolAssets).set({ condition: "Dihapus" }).where(eq(schoolAssets.id, payload.assetId));
  // });

  revalidatePath("/[school_slug]/sarpras", "page");
  return { success: true };
}`,
    page: `// app/(dashboard)/[school_slug]/sarpras/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { getTenantAssetsAction, submitAssetDisposalAction } from "../../../../actions/sarpras";

export default function SarprasDashboardPage() {
  // Displays Total Assets, Kondisi Baik, and Rusak Berat KPIs
  // Combines a Shadcn styled HTML table of inventaris
  // Links into the AssetDisposalUploader triggering presigned parameters
  // and direct S3 R2 bucket saving.
}`
  };

  return (
    <div className="flex h-screen w-full bg-[#FAFAFA] text-[#1F1F1F] font-sans antialiased overflow-hidden">
      
      {/* LEFT STATIC SIDEBAR: Multi-Tenant Shell Sim */}
      <aside className="w-64 flex flex-col border-r border-[#EAEAEA] bg-white z-20">
        
        {/* Editorial Branding */}
        <div className="flex h-16 items-center px-6 border-b border-[#EAEAEA]">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded bg-[#111] text-white">
              <span className="font-mono text-sm font-bold tracking-widest">JS</span>
            </div>
            <div className="flex flex-col">
              <span className="font-sans text-xs font-bold tracking-widest text-[#111]">JASASAJA</span>
              <span className="font-mono text-[9px] text-[#888] tracking-wider uppercase leading-none mt-0.5">Memory Groups</span>
            </div>
          </div>
        </div>

        {/* Tenant Selection Drawer */}
        <div className="px-5 py-4 border-b border-[#EAEAEA] bg-[#FAFAFA] space-y-2">
          <label className="block text-[9px] font-bold text-[#666] tracking-wider uppercase">
            Active Multi-Tenant Context
          </label>
          <div className="relative">
            <select 
              id="tenant-school-selector"
              value={activeSchool.id}
              onChange={(e) => {
                const target = SCHOOLS_DATA.find(s => s.id === e.target.value);
                if (target) handleSchoolChange(target);
              }}
              className="w-full text-xs font-semibold text-[#111] bg-white border border-[#DDD] rounded px-2.5 py-2 pr-8 appearance-none focus:outline-none focus:ring-1 focus:ring-black cursor-pointer shadow-sm"
            >
              {SCHOOLS_DATA.map((school) => (
                <option key={school.id} value={school.id}>
                  {school.name}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2.5 top-3.5 h-3 w-3 text-[#555] pointer-events-none" />
          </div>

          <div className="flex items-center gap-1.5 font-mono text-[8px] text-[#2B8A3E] bg-[#EAF7ED] px-2 py-1 rounded border border-[#C6E6CE]">
            <Database className="h-2.5 w-2.5" />
            <span className="font-semibold truncate">X-Tenant-School-ID: {activeSchool.id}</span>
          </div>
        </div>

        {/* Sidebar Nav links */}
        <nav className="flex-1 space-y-1.5 px-4 py-6">
          <button
            id="tab-btn-dashboard"
            onClick={() => setActiveTab("dashboard")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-medium rounded-md transition-all ${
              activeTab === "dashboard" 
                ? "bg-black text-white" 
                : "text-[#555] hover:bg-[#F2F2F2] hover:text-[#111]"
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard Portal
          </button>

          <button
            id="tab-btn-archives"
            onClick={() => setActiveTab("archives")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-medium rounded-md transition-all ${
              activeTab === "archives" 
                ? "bg-black text-white" 
                : "text-[#555] hover:bg-[#F2F2F2] hover:text-[#111]"
            }`}
          >
            <FileText className="h-4 w-4" />
            Smart Digital Archives
          </button>

          <button
            id="tab-btn-sarpras"
            onClick={() => setActiveTab("sarpras")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-medium rounded-md transition-all ${
              activeTab === "sarpras" 
                ? "bg-black text-white" 
                : "text-[#555] hover:bg-[#F2F2F2] hover:text-[#111]"
            }`}
          >
            <Archive className="h-4 w-4" />
            Sarpras & Inventory
          </button>

          <button
            id="tab-btn-sandbox"
            onClick={() => setActiveTab("sandbox")}
            className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs font-medium rounded-md border border-[#DDD] transition-all ${
              activeTab === "sandbox" 
                ? "bg-[#1E1E1E] text-white border-black" 
                : "text-[#555] bg-white hover:bg-[#F2F2F2] hover:text-[#111]"
            }`}
          >
            <Code className="h-4 w-4" />
            Developer Code Inspector
          </button>
        </nav>

        {/* Brand Core Identity Signature */}
        <div className="p-4 border-t border-[#EAEAEA] bg-white">
          <div className="p-3 bg-[#FAFAFA] border border-[#EAEAEA] rounded space-y-1">
            <span className="font-sans text-[8px] font-bold text-[#888] tracking-widest uppercase block">
              OPERATING STATEMENT
            </span>
            <span className="font-sans text-[10px] italic font-semibold text-[#111] leading-tight block">
              "CREATING Brands Worth Remembering"
            </span>
            <span className="font-mono text-[8px] text-[#444] block">
              By Sabrun Jamil — JASASAJA
            </span>
          </div>
        </div>
      </aside>

      {/* MAIN CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        
        {/* STICKY TOPBAR HEADER */}
        <header className="h-16 border-b border-[#EAEAEA] bg-white flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1 px-2.5 py-1 rounded bg-[#EAEAEA] text-black font-semibold text-[10px] tracking-wide">
              <School className="h-3 w-3" />
              <span>TENANT MODALITY</span>
            </div>
            <span className="text-[#999]">/</span>
            <span className="text-[#444] font-bold uppercase tracking-wider">{activeSchool.slug}</span>
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2 text-[#666] hover:text-black hover:bg-[#FAFAFA] rounded transition-all">
              <Bell className="h-4 w-4" />
            </button>
            <button className="p-2 text-[#666] hover:text-black hover:bg-[#FAFAFA] rounded transition-all">
              <Settings className="h-4 w-4" />
            </button>
            
            <div className="h-4 w-px bg-[#EAEAEA]"></div>

            {/* Profile with Roles */}
            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="block text-xs font-bold text-[#111]">Sabrun Jamil</span>
                <span className="text-[9px] text-[#2B8A3E] font-bold uppercase tracking-widest leading-none">Elite Administrator</span>
              </div>
              <div className="h-8 w-8 rounded-full bg-[#111] text-white flex items-center justify-center font-mono text-xs font-bold shadow-sm">
                SJ
              </div>
            </div>
          </div>
        </header>

        {/* VIEW PORT AREA */}
        <div className="flex-1 overflow-y-auto p-8 relative">
          
          {/* SCENARIO HEADER DECORATOR */}
          <div className="mb-6 px-4 py-2.5 bg-[#FFF9DB] border border-[#FFE066] text-[#664D03] rounded-md text-[11px] font-semibold flex items-center justify-between shadow-sm">
            <div className="flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5 text-[#F08C00] shrink-0" />
              <span>
                <strong>Multi-Tenant Preview Simulator:</strong> Switching the school in the left selector dynamically filters Neon DB queries and updates compliance states.
              </span>
            </div>
            <div className="text-[9px] font-bold uppercase tracking-wider bg-[#F59F00] text-white px-2 py-0.5 rounded shrink-0 ml-4">
              React 19 / Tailwind v4
            </div>
          </div>

          {/* RENDER VIEWS */}
          <AnimatePresence mode="wait">
            
            {/* VIEW 1: DASHBOARD */}
            {activeTab === "dashboard" && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="space-y-8"
              >
                {/* Visual Editorial Welcome Panel */}
                <div className="bg-gradient-to-r from-[#111] to-[#2B2B2B] text-white p-8 rounded relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-10 opacity-10">
                    <School className="h-40 w-40" />
                  </div>
                  <span className="font-mono text-[9px] tracking-widest text-[#2B8A3E] font-bold uppercase bg-white/10 px-2 py-1 rounded">
                    PORTAL UTAMA MULTI-TENANT
                  </span>
                  <h2 className="font-sans text-2xl font-bold tracking-tight text-white mt-3">
                    Selamat Datang di {activeSchool.name}
                  </h2>
                  <p className="font-sans text-xs text-[#BBB] mt-2 max-w-xl leading-relaxed">
                    Sistem Arsip Elektronik (Smart Digital Archives) dan Sarana Prasarana (Sarpras) terintegrasi standard Perbup Pamekasan No. 11/2025. Terisolasi aman menggunakan skema Shared-Database.
                  </p>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6 pt-6 border-t border-white/10">
                    <div className="space-y-0.5">
                      <span className="text-[9px] text-[#888] uppercase block">KEPALA SEKOLAH</span>
                      <span className="text-xs font-bold text-white block">{activeSchool.principal}</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[9px] text-[#888] uppercase block">NIP RESMI</span>
                      <span className="text-xs font-mono text-white block">{activeSchool.nip}</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[9px] text-[#888] uppercase block">TENANT ID</span>
                      <span className="text-xs font-mono text-[#2B8A3E] font-bold block">{activeSchool.id}</span>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[9px] text-[#888] uppercase block">BOSP AUDIT STATUS</span>
                      <span className="text-xs font-semibold text-[#2B8A3E] flex items-center gap-1 block">
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Compliant
                      </span>
                    </div>
                  </div>
                </div>

                {/* Grid Widgets */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  
                  {/* Quick actions box */}
                  <div className="bg-white border border-[#EAEAEA] rounded p-6 space-y-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-black border-b border-[#EAEAEA] pb-3">
                      Quick System Shortcuts
                    </h3>
                    <div className="space-y-2">
                      <button 
                        onClick={() => { setActiveTab("archives"); setIsAddLetterOpen(true); }}
                        className="w-full flex items-center justify-between text-left text-xs bg-[#FAFAFA] hover:bg-[#F2F2F2] border border-[#EAEAEA] p-3 rounded text-[#111] font-semibold transition-colors"
                      >
                        <span>Buat Dokumen Arsip Baru</span>
                        <ArrowRight className="h-3.5 w-3.5 text-black" />
                      </button>
                      
                      <button 
                        onClick={() => setActiveTab("sarpras")}
                        className="w-full flex items-center justify-between text-left text-xs bg-[#FAFAFA] hover:bg-[#F2F2F2] border border-[#EAEAEA] p-3 rounded text-[#111] font-semibold transition-colors"
                      >
                        <span>Verifikasi Kelayakan Sarpras BOSP</span>
                        <ArrowRight className="h-3.5 w-3.5 text-black" />
                      </button>
                    </div>
                  </div>

                  {/* BOSP Compliance Progress Card */}
                  <div className="bg-white border border-[#EAEAEA] rounded p-6 flex flex-col justify-between">
                    <div>
                      <h3 className="text-xs font-bold uppercase tracking-wider text-black border-b border-[#EAEAEA] pb-3 mb-4">
                        Kepatuhan Audit BOSP
                      </h3>
                      <div className="flex items-center gap-4">
                        <div className="relative h-16 w-16 flex items-center justify-center">
                          <svg className="absolute inset-0 h-full w-full transform -rotate-90" viewBox="0 0 36 36">
                            <path className="text-[#EAEAEA]" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                            <path className="text-[#2B8A3E]" strokeWidth="3" strokeDasharray="92, 100" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                          </svg>
                          <span className="font-mono text-sm font-bold text-black">92%</span>
                        </div>
                        <div>
                          <span className="font-sans text-xs font-bold block">Pekat Hukum & Arsip</span>
                          <span className="font-sans text-[10px] text-[#666] leading-relaxed block mt-1">
                            Seluruh laporan BA-HAPUS telah dilengkapi lampiran fisik bertanda tangan dan terindeks R2.
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 pt-3 border-t border-[#FAFAFA] flex items-center justify-between text-[10px] text-[#2B8A3E] font-bold">
                      <span>BOSP Audit Cycle 2026</span>
                      <span>Verified</span>
                    </div>
                  </div>

                  {/* System Telemetry Logs Console */}
                  <div className="bg-[#111] text-white rounded p-6 flex flex-col h-[230px]">
                    <div className="flex items-center justify-between border-b border-white/10 pb-3 shrink-0">
                      <div className="flex items-center gap-1.5 font-mono text-[9px] text-[#0CA678] font-bold">
                        <Terminal className="h-3 w-3 animate-pulse" />
                        <span>SQL TELEMETRY CONTROLLER</span>
                      </div>
                      <span className="font-mono text-[8px] text-[#666]">STRICT SHIELD LOCK</span>
                    </div>
                    <div className="flex-1 overflow-y-auto mt-3 font-mono text-[10px] space-y-2 text-[#DDD] pr-1">
                      {auditLogs.map((log, index) => (
                        <div key={index} className="space-y-0.5">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[#666] text-[8px]">{log.timestamp}</span>
                            <span className={`text-[8px] px-1 py-0.2 rounded font-bold ${
                              log.type === "MIDDLEWARE" ? "bg-blue-900/40 text-blue-400 border border-blue-800" :
                              log.type === "DATABASE" ? "bg-purple-900/40 text-purple-400 border border-purple-800" :
                              log.type === "ACTION" ? "bg-amber-900/40 text-amber-400 border border-amber-800" :
                              "bg-emerald-900/40 text-emerald-400 border border-emerald-800"
                            }`}>
                              {log.type}
                            </span>
                          </div>
                          <p className="text-[#CCC] leading-relaxed break-words pl-2 border-l border-white/5">
                            {log.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </motion.div>
            )}

            {/* VIEW 2: SMART DIGITAL ARCHIVES */}
            {activeTab === "archives" && (
              <motion.div
                key="archives"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="space-y-6"
              >
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#EAEAEA] pb-5">
                  <div>
                    <h2 className="font-sans text-xl font-bold text-black">
                      Smart Digital Archives
                    </h2>
                    <p className="font-sans text-xs text-[#666] mt-1">
                      Arsip Elektronik Terisolasi sesuai Perbup Pamekasan No. 11/2025 Klasifikasi Tata Naskah.
                    </p>
                  </div>
                  <div>
                    <button
                      id="btn-add-letter"
                      onClick={() => {
                        setNewLetterForm(prev => ({
                          ...prev,
                          letterNumber: `045.2/${letters.filter(l => l.schoolId === activeSchool.id).length + 12}/SMPK-${activeSchool.id.split('-').pop()}/${new Date().getFullYear()}`
                        }));
                        setIsAddLetterOpen(true);
                      }}
                      className="flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold text-white bg-black hover:bg-black/90 rounded transition-colors"
                    >
                      <Plus className="h-4 w-4" />
                      Arsipkan Surat Resmi
                    </button>
                  </div>
                </div>

                {/* Filters */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white border border-[#EAEAEA] p-4 rounded shadow-sm">
                  <div className="relative w-full md:w-80">
                    <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#888]" />
                    <input
                      id="search-letters-input"
                      type="text"
                      placeholder="Cari perihal, nomor surat, instansi..."
                      value={letterSearch}
                      onChange={(e) => setLetterSearch(e.target.value)}
                      className="w-full pl-9 pr-4 py-1.5 text-xs border border-[#DDD] rounded bg-[#FAFAFA] focus:bg-white focus:outline-none focus:ring-1 focus:ring-black transition-all"
                    />
                  </div>

                  <div className="flex items-center gap-2 w-full md:w-auto">
                    <span className="text-xs text-[#666] shrink-0 font-medium">Arah Surat:</span>
                    <div className="flex rounded border border-[#DDD] bg-[#FAFAFA] p-0.5 text-xs">
                      <button
                        onClick={() => setLetterDirection("ALL")}
                        className={`px-3 py-1 rounded font-medium transition-colors ${
                          letterDirection === "ALL" ? "bg-white text-black font-bold shadow-sm" : "text-[#555] hover:text-[#111]"
                        }`}
                      >
                        Semua
                      </button>
                      <button
                        onClick={() => setLetterDirection("SURAT_MASUK")}
                        className={`px-3 py-1 rounded font-medium transition-colors ${
                          letterDirection === "SURAT_MASUK" ? "bg-white text-black font-bold shadow-sm" : "text-[#555] hover:text-[#111]"
                        }`}
                      >
                        Surat Masuk
                      </button>
                      <button
                        onClick={() => setLetterDirection("SURAT_KELUAR")}
                        className={`px-3 py-1 rounded font-medium transition-colors ${
                          letterDirection === "SURAT_KELUAR" ? "bg-white text-black font-bold shadow-sm" : "text-[#555] hover:text-[#111]"
                        }`}
                      >
                        Surat Keluar
                      </button>
                    </div>
                  </div>
                </div>

                {/* Table list */}
                <div className="bg-white border border-[#EAEAEA] rounded overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#EAEAEA] bg-[#FAFAFA] text-[#666] text-[10px] font-bold uppercase tracking-wider">
                        <th className="py-3 px-6">Klasifikasi</th>
                        <th className="py-3 px-6">Nomor Surat Resmi</th>
                        <th className="py-3 px-6">Perihal Arsip</th>
                        <th className="py-3 px-6">Pengirim / Penerima</th>
                        <th className="py-3 px-6">Tanggal Dokumen</th>
                        <th className="py-3 px-6">Status Penyimpanan</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAEAEA] text-xs text-[#222]">
                      {filteredLetters.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-12 text-center text-[#888]">
                            Tidak ada arsip dokumen surat resmi untuk filter aktif ini.
                          </td>
                        </tr>
                      ) : (
                        filteredLetters.map((letter) => (
                          <tr key={letter.id} className="hover:bg-[#FAFAFA] transition-colors">
                            <td className="py-4 px-6 font-mono text-[10px] font-semibold text-[#111]">
                              <span className="bg-[#EAEAEA] px-1.5 py-0.5 rounded">
                                {letter.classificationCode}
                              </span>
                            </td>
                            <td className="py-4 px-6 font-mono font-medium text-[#444]">
                              {letter.letterNumber}
                            </td>
                            <td className="py-4 px-6 font-bold text-black max-w-sm leading-relaxed">
                              {letter.title}
                            </td>
                            <td className="py-4 px-6 text-[#555]">
                              {letter.senderReceiver}
                            </td>
                            <td className="py-4 px-6 font-mono text-[#555]">
                              {letter.letterDate}
                            </td>
                            <td className="py-4 px-6">
                              {letter.fileUrl ? (
                                <a 
                                  href={letter.fileUrl} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="inline-flex items-center gap-1.5 font-semibold text-[#1C7ED6] hover:underline"
                                >
                                  <ShieldCheck className="h-3.5 w-3.5 text-[#0CA678]" />
                                  R2 Secured PDF
                                </a>
                              ) : (
                                <span className="text-[#888] italic font-light">
                                  No Digital Copy
                                </span>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Modal Add Letter */}
                {isAddLetterOpen && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs">
                    <div className="bg-white border border-[#EAEAEA] rounded w-full max-w-md overflow-hidden shadow-2xl">
                      <div className="bg-black text-white px-6 py-4 flex items-center justify-between">
                        <span className="font-sans text-xs font-bold tracking-wider uppercase">
                          Arsip Surat Resmi Baru
                        </span>
                        <button 
                          onClick={() => setIsAddLetterOpen(false)}
                          className="text-gray-400 hover:text-white font-mono text-xs"
                        >
                          ✕
                        </button>
                      </div>

                      <form onSubmit={handleCreateLetter} className="p-6 space-y-4">
                        
                        {/* Direction */}
                        <div className="space-y-1">
                          <label className="block text-[9px] font-bold text-[#666] uppercase tracking-wider">Arah Aliran Surat</label>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setNewLetterForm(prev => ({ ...prev, direction: "SURAT_MASUK" }))}
                              className={`py-1.5 text-xs font-bold border rounded transition-colors ${
                                newLetterForm.direction === "SURAT_MASUK" 
                                  ? "bg-black text-white border-black" 
                                  : "bg-[#FAFAFA] text-[#555] border-[#DDD]"
                              }`}
                            >
                              Surat Masuk
                            </button>
                            <button
                              type="button"
                              onClick={() => setNewLetterForm(prev => ({ ...prev, direction: "SURAT_KELUAR" }))}
                              className={`py-1.5 text-xs font-bold border rounded transition-colors ${
                                newLetterForm.direction === "SURAT_KELUAR" 
                                  ? "bg-black text-white border-black" 
                                  : "bg-[#FAFAFA] text-[#555] border-[#DDD]"
                              }`}
                            >
                              Surat Keluar
                            </button>
                          </div>
                        </div>

                        {/* Classification Code */}
                        <div className="space-y-1">
                          <label className="block text-[9px] font-bold text-[#666] uppercase tracking-wider">Kode Klasifikasi Perbup 11/2025</label>
                          <select
                            value={newLetterForm.classificationCode}
                            onChange={(e) => setNewLetterForm(prev => ({ ...prev, classificationCode: e.target.value }))}
                            className="w-full px-2.5 py-1.5 text-xs border border-[#DDD] bg-white rounded focus:outline-none"
                          >
                            <option value="045.2">045.2 (Surat Edaran / Kepegawaian)</option>
                            <option value="024">024 (Rapat / Undangan Resmi)</option>
                            <option value="900">900 (Urusan Keuangan & BOSP)</option>
                            <option value="421">421 (Penyelenggaraan Sekolah)</option>
                          </select>
                        </div>

                        {/* Letter Number */}
                        <div className="space-y-1">
                          <label className="block text-[9px] font-bold text-[#666] uppercase tracking-wider">Nomor Surat Resmi</label>
                          <input
                            type="text"
                            required
                            value={newLetterForm.letterNumber}
                            onChange={(e) => setNewLetterForm(prev => ({ ...prev, letterNumber: e.target.value }))}
                            className="w-full px-2.5 py-1.5 text-xs border border-[#DDD] rounded focus:outline-none focus:ring-1 focus:ring-black"
                            placeholder="Contoh: 045.2/012/SMPK/2026"
                          />
                        </div>

                        {/* Title */}
                        <div className="space-y-1">
                          <label className="block text-[9px] font-bold text-[#666] uppercase tracking-wider">Perihal / Judul Surat</label>
                          <input
                            type="text"
                            required
                            value={newLetterForm.title}
                            onChange={(e) => setNewLetterForm(prev => ({ ...prev, title: e.target.value }))}
                            className="w-full px-2.5 py-1.5 text-xs border border-[#DDD] rounded focus:outline-none focus:ring-1 focus:ring-black"
                            placeholder="Perihal surat secara resmi..."
                          />
                        </div>

                        {/* Sender Receiver */}
                        <div className="space-y-1">
                          <label className="block text-[9px] font-bold text-[#666] uppercase tracking-wider">
                            {newLetterForm.direction === "SURAT_MASUK" ? "Instansi Pengirim" : "Pihak Penerima"}
                          </label>
                          <input
                            type="text"
                            required
                            value={newLetterForm.senderReceiver}
                            onChange={(e) => setNewLetterForm(prev => ({ ...prev, senderReceiver: e.target.value }))}
                            className="w-full px-2.5 py-1.5 text-xs border border-[#DDD] rounded focus:outline-none focus:ring-1 focus:ring-black"
                            placeholder={newLetterForm.direction === "SURAT_MASUK" ? "Nama Instansi / Dinas Pengirim" : "Nama Komite / Pihak yang dituju"}
                          />
                        </div>

                        {/* Date */}
                        <div className="space-y-1">
                          <label className="block text-[9px] font-bold text-[#666] uppercase tracking-wider">Tanggal Dokumen Fisik</label>
                          <input
                            type="date"
                            required
                            value={newLetterForm.letterDate}
                            onChange={(e) => setNewLetterForm(prev => ({ ...prev, letterDate: e.target.value }))}
                            className="w-full px-2.5 py-1.5 text-xs border border-[#DDD] rounded focus:outline-none"
                          />
                        </div>

                        {/* Logs and success feedback inside modal */}
                        {letterError && (
                          <div className="p-2.5 bg-red-50 text-red-700 text-[10px] rounded border border-red-200">
                            {letterError}
                          </div>
                        )}

                        {letterSuccess && (
                          <div className="p-2.5 bg-green-50 text-green-700 text-[10px] rounded border border-green-200 font-semibold">
                            {letterSuccess}
                          </div>
                        )}

                        {/* Footer */}
                        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#EAEAEA]">
                          <button
                            type="button"
                            onClick={() => setIsAddLetterOpen(false)}
                            className="px-3.5 py-1.5 text-xs font-semibold text-[#555] hover:bg-[#FAFAFA] rounded"
                          >
                            Batal
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-1.5 text-xs font-bold text-white bg-black hover:bg-black/90 rounded"
                          >
                            Simpan Dokumen
                          </button>
                        </div>

                      </form>
                    </div>
                  </div>
                )}

              </motion.div>
            )}

            {/* VIEW 3: SARPRAS INVENTORY */}
            {activeTab === "sarpras" && (
              <motion.div
                key="sarpras"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="space-y-8"
              >
                {/* Title block */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#EAEAEA] pb-5">
                  <div>
                    <span className="font-mono text-[9px] text-[#2B8A3E] font-bold uppercase tracking-wider">
                      Module 3: Sarana dan Prasarana (Sarpras)
                    </span>
                    <h2 className="font-sans text-xl font-bold text-black mt-0.5">
                      Sarpras & Regulatory Compliance
                    </h2>
                    <p className="font-sans text-xs text-[#666] mt-1.5">
                      Validasi kelayakan aset BOSP, filter isolasi tenant, dan Berita Acara Penghapusan Aset (BA-HAPUS).
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => addLog("ACTION", "Exported BOSP Sarpras Audit Ledger")}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#444] bg-white border border-[#DDD] rounded hover:bg-[#FAFAFA] transition-colors"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Unduh Laporan BOSP
                    </button>
                    <button 
                      onClick={() => addLog("ACTION", "Clicked Add Asset Button (Demo Only)")}
                      className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-black hover:bg-black/95 rounded transition-colors"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Tambah Aset Baru
                    </button>
                  </div>
                </div>

                {/* KPIs Block */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
                  
                  {/* Total assets */}
                  <div className="bg-white border border-[#EAEAEA] p-5 rounded relative overflow-hidden shadow-sm">
                    <span className="font-sans text-[10px] font-bold text-[#888] uppercase tracking-wider block">
                      Total Jenis Aset
                    </span>
                    <div className="flex items-baseline gap-1.5 mt-2">
                      <span className="font-sans text-2xl font-bold text-black">{totalAssets}</span>
                      <span className="font-sans text-xs text-[#555]">items cataloged</span>
                    </div>
                    <div className="font-mono text-[8px] text-[#888] mt-3 border-t border-[#F1F1F1] pt-2 flex justify-between">
                      <span>Database Isolation</span>
                      <span className="font-bold text-black">Active Scope</span>
                    </div>
                  </div>

                  {/* Baik */}
                  <div className="bg-white border border-[#EAEAEA] p-5 rounded relative overflow-hidden shadow-sm">
                    <span className="font-sans text-[10px] font-bold text-[#888] uppercase tracking-wider block">
                      Kondisi Baik
                    </span>
                    <div className="flex items-baseline gap-1.5 mt-2">
                      <span className="font-sans text-2xl font-bold text-[#2B8A3E]">{goodAssetsCount}</span>
                      <span className="font-sans text-xs text-[#555]">operasional</span>
                    </div>
                    <div className="font-mono text-[8px] text-[#2B8A3E] mt-3 border-t border-[#F1F1F1] pt-2 flex items-center gap-1 font-bold">
                      <CheckCircle className="h-2.5 w-2.5" />
                      <span>Layani Belajar Optimal</span>
                    </div>
                  </div>

                  {/* Rusak Berat */}
                  <div className="bg-white border border-[#EAEAEA] p-5 rounded relative overflow-hidden shadow-sm">
                    <span className="font-sans text-[10px] font-bold text-[#888] uppercase tracking-wider block">
                      Rusak Berat
                    </span>
                    <div className="flex items-baseline gap-1.5 mt-2">
                      <span className="font-sans text-2xl font-bold text-[#C92A2A]">{heavyDamagedCount}</span>
                      <span className="font-sans text-xs text-[#555]">butuh BA-HAPUS</span>
                    </div>
                    <div className="font-mono text-[8px] text-[#C92A2A] mt-3 border-t border-[#F1F1F1] pt-2 flex items-center gap-1 font-bold animate-pulse">
                      <AlertTriangle className="h-2.5 w-2.5" />
                      <span>Hapus BOSP Segera</span>
                    </div>
                  </div>

                  {/* Valuation */}
                  <div className="bg-white border border-[#EAEAEA] p-5 rounded relative overflow-hidden shadow-sm">
                    <span className="font-sans text-[10px] font-bold text-[#888] uppercase tracking-wider block">
                      Nilai Buku Aset Aktif
                    </span>
                    <div className="flex items-baseline mt-2">
                      <span className="font-mono text-sm font-bold text-black">
                        Rp {ledgerValue.toLocaleString("id-ID")}
                      </span>
                    </div>
                    <div className="font-mono text-[8px] text-[#888] mt-3 border-t border-[#F1F1F1] pt-2 flex justify-between">
                      <span>Audit BOSP Reguler</span>
                      <span className="text-[#2B8A3E] font-bold">Terverifikasi</span>
                    </div>
                  </div>

                </div>

                {/* Search Table Toolbar */}
                <div className="bg-white border border-[#EAEAEA] rounded shadow-sm">
                  <div className="flex flex-col md:flex-row items-center justify-between p-4 border-b border-[#EAEAEA] gap-4">
                    <div className="relative w-full md:w-80">
                      <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#888]" />
                      <input
                        id="sarpras-search-input"
                        type="text"
                        placeholder="Cari kode barang, nama atau lokasi..."
                        value={sarprasSearch}
                        onChange={(e) => setSarprasSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-1.5 text-xs border border-[#DDD] rounded bg-[#FAFAFA] focus:bg-white focus:outline-none focus:ring-1 focus:ring-black transition-all"
                      />
                    </div>
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 text-xs font-semibold text-[#666]">
                      <span>
                        Menampilkan <span className="text-black">{filteredAssets.length}</span> dari {totalAssets} total inventaris sekolah.
                      </span>
                      <button
                        id="btn-export-pdf-audit"
                        onClick={handleExportPDF}
                        className="inline-flex items-center gap-2 px-3 py-1.5 bg-red-50 hover:bg-red-100 text-red-700 hover:text-red-800 border border-red-200 hover:border-red-300 rounded font-bold text-xs transition-colors shadow-xs"
                        title="Ekspor daftar inventaris terfilter ke PDF resmi untuk kebutuhan audit BOSP"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        Export as PDF
                      </button>
                    </div>
                  </div>

                  {/* Assets Table */}
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#EAEAEA] bg-[#FAFAFA] text-[#666] text-[10px] font-bold uppercase tracking-wider">
                          <th className="py-3 px-6">Kode Barang</th>
                          <th className="py-3 px-6">Nama Aset</th>
                          <th className="py-3 px-6">Kategori</th>
                          <th className="py-3 px-6">Kuantitas</th>
                          <th className="py-3 px-6">Kondisi Fisik</th>
                          <th className="py-3 px-6">Lokasi Penyimpanan</th>
                          <th className="py-3 px-6">Sumber Dana</th>
                          <th className="py-3 px-6 text-right">Aksi Audit</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EAEAEA] text-xs text-[#222]">
                        {filteredAssets.length === 0 ? (
                          <tr>
                            <td colSpan={8} className="py-12 text-center text-[#888]">
                              Tidak ada sarpras yang sesuai dengan kriteria filter aktif.
                            </td>
                          </tr>
                        ) : (
                          filteredAssets.map((asset) => (
                            <tr key={asset.id} className="hover:bg-[#FAFAFA] transition-colors">
                              <td className="py-4 px-6 font-mono text-[10px] font-medium text-[#555]">
                                {asset.code}
                              </td>
                              <td className="py-4 px-6 font-bold text-black">
                                {asset.name}
                              </td>
                              <td className="py-4 px-6 text-[#555]">
                                {asset.category}
                              </td>
                              <td className="py-4 px-6 font-mono font-medium text-[#555]">
                                {asset.quantity} unit
                              </td>
                              <td className="py-4 px-6">
                                {asset.condition === "Baik" && (
                                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold bg-[#E6FCF5] text-[#0CA678]">
                                    <span className="h-1.5 w-1.5 rounded-full bg-[#0CA678]"></span>
                                    Baik
                                  </span>
                                )}
                                {asset.condition === "Rusak Ringan" && (
                                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold bg-[#FFF9DB] text-[#F08C00]">
                                    <span className="h-1.5 w-1.5 rounded-full bg-[#F08C00]"></span>
                                    Rusak Ringan
                                  </span>
                                )}
                                {asset.condition === "Rusak Berat" && (
                                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold bg-[#FFF5F5] text-[#C92A2A]">
                                    <span className="h-1.5 w-1.5 rounded-full bg-[#C92A2A]"></span>
                                    Rusak Berat
                                  </span>
                                )}
                                {asset.condition === "Dihapus" && (
                                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-bold bg-[#F1F3F5] text-[#868E96]">
                                    <span className="h-1.5 w-1.5 rounded-full bg-[#868E96]"></span>
                                    Dihapus (BA-HAPUS)
                                  </span>
                                )}
                              </td>
                              <td className="py-4 px-6 text-[#555]">
                                {asset.location}
                              </td>
                              <td className="py-4 px-6">
                                <span className="font-mono text-[9px] bg-[#E8F4FD] text-[#1C7ED6] px-1.5 py-0.5 rounded font-bold">
                                  {asset.sourceOfFund}
                                </span>
                              </td>
                              <td className="py-4 px-6 text-right">
                                {asset.condition === "Rusak Berat" ? (
                                  <button
                                    id={`btn-dispose-trigger-${asset.id}`}
                                    onClick={() => triggerDisposalModal(asset)}
                                    className="inline-flex items-center gap-1 px-2 py-1 bg-[#FFF5F5] text-[#C92A2A] hover:bg-[#FFE3E3] font-bold rounded text-[10px] transition-colors"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                    Hapus BOSP
                                  </button>
                                ) : asset.condition === "Dihapus" ? (
                                  <span className="text-[10px] text-[#2B8A3E] font-bold flex items-center justify-end gap-1 select-none">
                                    <ShieldCheck className="h-3.5 w-3.5" />
                                    Terhapus Audit
                                  </span>
                                ) : (
                                  <span className="text-[10px] text-[#888] italic font-light select-none">
                                    No Action Required
                                  </span>
                                )}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* MODAL DISPOSAL */}
                {isDisposalOpen && selectedAsset && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs">
                    <div className="bg-white border border-[#EAEAEA] rounded w-full max-w-md overflow-hidden shadow-2xl">
                      <div className="bg-black text-white px-6 py-4 flex items-center justify-between">
                        <span className="font-sans text-xs font-bold tracking-wider uppercase">
                          Berita Acara Penghapusan Aset
                        </span>
                        <button 
                          onClick={() => setIsDisposalOpen(false)}
                          className="text-gray-400 hover:text-white font-mono text-xs"
                        >
                          ✕
                        </button>
                      </div>

                      <form onSubmit={handleExecuteDisposal} className="p-6 space-y-4">
                        
                        {/* Target Asset alert */}
                        <div className="bg-[#FAFAFA] border border-[#EAEAEA] p-3.5 rounded space-y-1.5">
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="text-[#888] uppercase font-bold">Aset Terpilih:</span>
                            <span className="text-[#C92A2A] bg-[#FFF5F5] px-1.5 py-0.5 rounded font-bold uppercase text-[8px]">
                              RUSAK BERAT
                            </span>
                          </div>
                          <h4 className="font-sans text-sm font-bold text-black">{selectedAsset.name}</h4>
                          <div className="grid grid-cols-2 gap-1 text-[9px] font-mono text-[#555] pt-1.5 border-t border-[#F1F1F1]">
                            <span>Kode: {selectedAsset.code}</span>
                            <span>Dana: {selectedAsset.sourceOfFund}</span>
                            <span>Harga: Rp {selectedAsset.priceValue.toLocaleString("id-ID")}</span>
                            <span>Qty: {selectedAsset.quantity} Unit</span>
                          </div>
                        </div>

                        {/* Disposal number */}
                        <div className="space-y-1">
                          <label className="block text-[9px] font-bold text-[#666] uppercase tracking-wider">
                            Nomor Berita Acara (BA-HAPUS)
                          </label>
                          <input
                            type="text"
                            required
                            value={disposalForm.disposalNumber}
                            onChange={(e) => setDisposalForm(prev => ({ ...prev, disposalNumber: e.target.value }))}
                            className="w-full px-2.5 py-1.5 text-xs border border-[#DDD] rounded focus:outline-none focus:ring-1 focus:ring-black"
                          />
                        </div>

                        {/* Reason */}
                        <div className="space-y-1">
                          <label className="block text-[9px] font-bold text-[#666] uppercase tracking-wider">
                            Alasan Teknis / Kronologi Kerusakan
                          </label>
                          <textarea
                            required
                            rows={2}
                            value={disposalForm.reason}
                            onChange={(e) => setDisposalForm(prev => ({ ...prev, reason: e.target.value }))}
                            className="w-full px-2.5 py-1.5 text-xs border border-[#DDD] rounded focus:outline-none focus:ring-1 focus:ring-black"
                            placeholder="Tuliskan kronologi kerusakan atau alasan ditiadakannya aset..."
                          />
                        </div>

                        {/* PDF Drag & Drop Upload Simulation module */}
                        <div className="space-y-1">
                          <label className="block text-[9px] font-bold text-[#666] uppercase tracking-wider">
                            Berkas Pindaian Berita Acara (Signed PDF)
                          </label>
                          
                          <div className="border border-dashed border-[#DDD] hover:bg-[#FAFAFA] p-4 rounded text-center transition-all relative">
                            <input
                              type="file"
                              accept="application/pdf"
                              id="ba-file-uploader-sim"
                              className="hidden"
                              onChange={handleFileUploadSim}
                              disabled={isUploadingFile}
                            />
                            
                            {!disposalForm.signedPdfUrl && !isUploadingFile && (
                              <label htmlFor="ba-file-uploader-sim" className="cursor-pointer space-y-1.5 block">
                                <FileUp className="h-6 w-6 mx-auto text-[#666]" />
                                <p className="text-xs text-[#555]">
                                  <span className="font-bold underline text-black">Klik untuk unggah</span> Berita Acara
                                </p>
                                <p className="text-[9px] text-[#888]">Wajib berformat PDF ditandatangani basah</p>
                              </label>
                            )}

                            {isUploadingFile && (
                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between text-[10px] font-bold text-[#444]">
                                  <span>Berita_Acara_Hapus.pdf</span>
                                  <span>{uploadProgress}%</span>
                                </div>
                                <div className="w-full h-1 bg-[#EAEAEA] rounded-full overflow-hidden">
                                  <div className="bg-black h-full" style={{ width: `${uploadProgress}%` }}></div>
                                </div>
                                <p className="text-[9px] text-[#888] italic">Mentransmisikan berkas ke Cloudflare R2...</p>
                              </div>
                            )}

                            {disposalForm.signedPdfUrl && (
                              <div className="space-y-1">
                                <ShieldCheck className="h-5 w-5 text-[#0CA678] mx-auto" />
                                <p className="text-xs font-bold text-black">Dokumen Terunggah Resmi!</p>
                                <p className="text-[9px] text-[#2B8A3E] font-medium truncate bg-[#E6FCF5] px-1.5 py-0.5 rounded max-w-xs mx-auto">
                                  {disposalForm.signedPdfUrl}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Success / Error inside disposal modal */}
                        {disposalError && (
                          <div className="p-2.5 bg-red-50 text-red-700 text-[10px] rounded border border-red-200">
                            {disposalError}
                          </div>
                        )}

                        {disposalSuccess && (
                          <div className="p-2.5 bg-green-50 text-green-700 text-[10px] rounded border border-green-200 font-bold">
                            {disposalSuccess}
                          </div>
                        )}

                        {/* Modal buttons */}
                        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#EAEAEA]">
                          <button
                            type="button"
                            onClick={() => setIsDisposalOpen(false)}
                            className="px-3.5 py-1.5 text-xs font-semibold text-[#555] hover:bg-[#FAFAFA] rounded"
                          >
                            Batal
                          </button>
                          <button
                            type="submit"
                            className="px-4 py-1.5 text-xs font-bold text-white bg-[#C92A2A] hover:bg-[#A61C1C] rounded"
                          >
                            Hapus Permanen
                          </button>
                        </div>

                      </form>
                    </div>
                  </div>
                )}

              </motion.div>
            )}

            {/* VIEW 4: DEVELOPER SANDBOX */}
            {activeTab === "sandbox" && (
              <motion.div
                key="sandbox"
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="space-y-6"
              >
                {/* Header */}
                <div className="border-b border-[#EAEAEA] pb-4">
                  <h2 className="font-sans text-xl font-bold text-black flex items-center gap-2">
                    <Code className="h-5 w-5 text-purple-600" />
                    Developer Code Inspector
                  </h2>
                  <p className="font-sans text-xs text-[#666] mt-1">
                    Inspeksi langsung kode sumber 4 berkas utama Next.js 15 Server Actions dan Layout yang diimplementasikan untuk project ini.
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  
                  {/* File selector panel */}
                  <div className="md:col-span-1 space-y-2">
                    <span className="text-[10px] font-bold text-[#888] uppercase tracking-wider block mb-2">
                      Target Files Tree
                    </span>
                    
                    <button
                      onClick={() => setSandboxFile("layout")}
                      className={`w-full text-left p-3 rounded border text-xs font-semibold flex items-center justify-between transition-all ${
                        sandboxFile === "layout"
                          ? "bg-[#1E1E1E] text-white border-black shadow-md"
                          : "bg-white text-[#444] border-[#EAEAEA] hover:bg-[#FAFAFA]"
                      }`}
                    >
                      <span className="truncate">layout.tsx (Dashboard)</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>

                    <button
                      onClick={() => setSandboxFile("archives")}
                      className={`w-full text-left p-3 rounded border text-xs font-semibold flex items-center justify-between transition-all ${
                        sandboxFile === "archives"
                          ? "bg-[#1E1E1E] text-white border-black shadow-md"
                          : "bg-white text-[#444] border-[#EAEAEA] hover:bg-[#FAFAFA]"
                      }`}
                    >
                      <span className="truncate">archives.ts (Server Action)</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>

                    <button
                      onClick={() => setSandboxFile("sarpras")}
                      className={`w-full text-left p-3 rounded border text-xs font-semibold flex items-center justify-between transition-all ${
                        sandboxFile === "sarpras"
                          ? "bg-[#1E1E1E] text-white border-black shadow-md"
                          : "bg-white text-[#444] border-[#EAEAEA] hover:bg-[#FAFAFA]"
                      }`}
                    >
                      <span className="truncate">sarpras.ts (Server Action)</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>

                    <button
                      onClick={() => setSandboxFile("page")}
                      className={`w-full text-left p-3 rounded border text-xs font-semibold flex items-center justify-between transition-all ${
                        sandboxFile === "page"
                          ? "bg-[#1E1E1E] text-white border-black shadow-md"
                          : "bg-white text-[#444] border-[#EAEAEA] hover:bg-[#FAFAFA]"
                      }`}
                    >
                      <span className="truncate">page.tsx (Sarpras View)</span>
                      <ArrowRight className="h-3 w-3" />
                    </button>

                    <div className="p-3 bg-[#EAF7ED] text-[#2B8A3E] border border-[#C6E6CE] rounded text-[10px] space-y-1">
                      <div className="font-bold flex items-center gap-1">
                        <CheckCircle className="h-3 w-3" />
                        <span>Type-Check Clean</span>
                      </div>
                      <p className="text-[#444] leading-relaxed">
                        Seluruh berkas Next.js 15 & React 19 di atas telah dideklarasikan secara penuh dalam direktori <code className="font-mono bg-white/50 px-1 py-0.2 rounded">/app</code> dengan pengetikan TypeScript ketat.
                      </p>
                    </div>
                  </div>

                  {/* Code Viewer window */}
                  <div className="md:col-span-3 bg-[#1E1E1E] text-[#D4D4D4] rounded-lg p-5 border border-black shadow-2xl overflow-hidden flex flex-col h-[520px]">
                    <div className="flex items-center justify-between border-b border-white/10 pb-3 shrink-0">
                      <div className="flex items-center gap-2">
                        <div className="flex gap-1">
                          <span className="h-3 w-3 rounded-full bg-[#FF5F56]"></span>
                          <span className="h-3 w-3 rounded-full bg-[#FFBD2E]"></span>
                          <span className="h-3 w-3 rounded-full bg-[#27C93F]"></span>
                        </div>
                        <span className="font-mono text-[11px] text-[#888] font-semibold pl-2">
                          {sandboxFile === "layout" ? "app/(dashboard)/[school_slug]/layout.tsx" :
                           sandboxFile === "archives" ? "app/actions/archives.ts" :
                           sandboxFile === "sarpras" ? "app/actions/sarpras.ts" :
                           "app/(dashboard)/[school_slug]/sarpras/page.tsx"}
                        </span>
                      </div>
                      <span className="font-mono text-[9px] text-[#4E9F3D] uppercase bg-[#4E9F3D]/10 px-2 py-0.5 rounded">
                        PRODUCTION GRADE
                      </span>
                    </div>

                    <pre className="flex-1 overflow-auto font-mono text-[11px] leading-relaxed mt-4 text-[#9CDCF0] select-all bg-[#111] p-4 rounded border border-white/5 whitespace-pre">
                      {filesCode[sandboxFile]}
                    </pre>
                  </div>

                </div>
              </motion.div>
            )}

          </AnimatePresence>

        </div>
      </div>

    </div>
  );
}
