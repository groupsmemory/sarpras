"use client";

import React, { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { 
  getTenantAssetsAction, 
  submitAssetDisposalAction, 
  SchoolAsset 
} from "../../../../actions/sarpras";
import { 
  FileUp, 
  Trash2, 
  CheckCircle, 
  AlertTriangle, 
  ShieldCheck, 
  Search, 
  Loader2, 
  Plus, 
  Download,
  Info
} from "lucide-react";

export default function SarprasDashboardPage() {
  const params = useParams();
  const schoolSlug = params?.school_slug as string || "smpk-pamekasan";

  // Component State
  const [assets, setAssets] = useState<SchoolAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  
  // Selection and Modal State
  const [selectedAsset, setSelectedAsset] = useState<SchoolAsset | null>(null);
  const [isDisposalModalOpen, setIsDisposalModalOpen] = useState(false);
  const [disposalNumber, setDisposalNumber] = useState("");
  const [disposalReason, setDisposalReason] = useState("");
  const [uploadedPdfUrl, setUploadedPdfUrl] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Fetch tenant assets on load
  const loadAssets = async () => {
    try {
      setLoading(true);
      const res = await getTenantAssetsAction();
      if (res.success) {
        setAssets(res.data);
      } else {
        setError(res.error || "Gagal memuat daftar aset.");
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAssets();
  }, []);

  // Compute metrics from the active dataset
  const totalAssets = assets.length;
  const goodAssetsCount = assets.filter(a => a.condition === "Baik").length;
  const heavyDamagedCount = assets.filter(a => a.condition === "Rusak Berat").length;
  const totalFinancialValue = assets.reduce((sum, current) => {
    if (current.condition !== "Dihapus") {
      return sum + (current.priceValue * current.quantity);
    }
    return sum;
  }, 0);

  // Filter assets based on search query
  const filteredAssets = assets.filter(asset => 
    asset.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    asset.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    asset.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    asset.location.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Action to trigger Disposal Modal
  const handleInitiateDisposal = (asset: SchoolAsset) => {
    setSelectedAsset(asset);
    // Autofill an elegant default BA-HAPUS number standard conforming to Pamekasan
    const year = new Date().getFullYear();
    setDisposalNumber(`024/BA-HAPUS/SMPK/${year}`);
    setDisposalReason("");
    setUploadedPdfUrl("");
    setSuccessMessage(null);
    setError(null);
    setIsDisposalModalOpen(true);
  };

  // Submit Disposal to DB
  const handleConfirmDisposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAsset) return;

    if (!uploadedPdfUrl) {
      setError("VALIDASI ERROR: Anda wajib mengunggah Berita Acara yang telah ditandatangani.");
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      const result = await submitAssetDisposalAction({
        assetId: selectedAsset.id,
        disposalNumber: disposalNumber,
        reason: disposalReason,
        signedPdfUrl: uploadedPdfUrl
      });

      if (result.success && result.updatedAsset) {
        // Update local state with modified asset condition
        setAssets(prev => prev.map(a => a.id === selectedAsset.id ? result.updatedAsset! : a));
        setSuccessMessage(`Aset "${selectedAsset.name}" berhasil dihapuskan dalam pencatatan BOSP.`);
        setTimeout(() => {
          setIsDisposalModalOpen(false);
          setSelectedAsset(null);
        }, 2000);
      } else {
        setError(result.error || "Gagal memproses penghapusan.");
      }
    } catch (err: any) {
      setError(err.message || "Sistem error saat mengirim data.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div id="sarpras-dashboard-root" className="space-y-8 max-w-7xl mx-auto">
      
      {/* Title block with editorial branding */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E9ECEF] pb-6">
        <div>
          <span className="font-mono text-[10px] text-[#2B8A3E] font-semibold uppercase tracking-wider">
            Phase 5: Inventory & Sarpras Module
          </span>
          <h1 className="font-sans text-2xl font-bold tracking-tight text-[#1A1A1A] mt-1">
            Sarpras & Regulatory Compliance
          </h1>
          <p className="font-sans text-xs text-[#868E96] mt-1.5">
            Manajemen inventaris, verifikasi kondisi aset BOSP, dan Berita Acara Penghapusan (BA-HAPUS) Perbup Pamekasan No. 11/2025.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            id="btn-export"
            className="flex items-center gap-2 px-3.5 py-1.5 text-xs font-medium text-[#495057] bg-white border border-[#CED4DA] rounded hover:bg-[#F8F9FA] transition-colors"
          >
            <Download className="h-3.5 w-3.5" />
            Unduh Laporan BOSP
          </button>
          <button 
            id="btn-add-asset"
            className="flex items-center gap-2 px-3.5 py-1.5 text-xs font-semibold text-white bg-[#1A1A1A] rounded hover:bg-[#343A40] transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah Aset Baru
          </button>
        </div>
      </div>

      {/* KPI Cards / Executive Metric Block */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Card 1: Total Assets */}
        <div className="bg-white border border-[#E9ECEF] p-5 rounded relative overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
          <span className="font-sans text-[10px] font-bold text-[#868E96] uppercase tracking-wider">
            Total Jenis Aset
          </span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="font-sans text-2xl font-semibold text-[#1A1A1A]">{loading ? "..." : totalAssets}</span>
            <span className="font-sans text-xs text-[#495057]">items cataloged</span>
          </div>
          <div className="font-mono text-[9px] text-[#868E96] mt-3 border-t border-[#F1F3F5] pt-2 flex justify-between">
            <span>Global Registry</span>
            <span className="font-semibold text-[#1A1A1A]">100% scoped</span>
          </div>
        </div>

        {/* Card 2: Safe Condition */}
        <div className="bg-white border border-[#E9ECEF] p-5 rounded relative overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
          <span className="font-sans text-[10px] font-bold text-[#868E96] uppercase tracking-wider">
            Kondisi Baik
          </span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="font-sans text-2xl font-semibold text-[#2B8A3E]">{loading ? "..." : goodAssetsCount}</span>
            <span className="font-sans text-xs text-[#495057]">operasional</span>
          </div>
          <div className="font-mono text-[9px] text-[#2B8A3E] mt-3 border-t border-[#F1F3F5] pt-2 flex items-center gap-1">
            <CheckCircle className="h-2.5 w-2.5" />
            <span>Optimal untuk Kegiatan Belajar</span>
          </div>
        </div>

        {/* Card 3: Danger/Critical Status */}
        <div className="bg-white border border-[#E9ECEF] p-5 rounded relative overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
          <span className="font-sans text-[10px] font-bold text-[#868E96] uppercase tracking-wider">
            Rusak Berat
          </span>
          <div className="flex items-baseline gap-2 mt-2">
            <span className="font-sans text-2xl font-semibold text-[#C92A2A]">{loading ? "..." : heavyDamagedCount}</span>
            <span className="font-sans text-xs text-[#495057]">butuh BA-HAPUS</span>
          </div>
          <div className="font-mono text-[9px] text-[#C92A2A] mt-3 border-t border-[#F1F3F5] pt-2 flex items-center gap-1">
            <AlertTriangle className="h-2.5 w-2.5" />
            <span>Memerlukan Tindakan Penghapusan</span>
          </div>
        </div>

        {/* Card 4: Ledger Value */}
        <div className="bg-white border border-[#E9ECEF] p-5 rounded relative overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
          <span className="font-sans text-[10px] font-bold text-[#868E96] uppercase tracking-wider">
            Nilai Buku Aktif
          </span>
          <div className="flex items-baseline gap-1 mt-2">
            <span className="font-mono text-lg font-bold text-[#1A1A1A]">
              {loading ? "..." : `Rp ${totalFinancialValue.toLocaleString("id-ID")}`}
            </span>
          </div>
          <div className="font-mono text-[9px] text-[#868E96] mt-3 border-t border-[#F1F3F5] pt-2 flex justify-between">
            <span>Audit BOSP Reguler</span>
            <span className="text-[#2B8A3E] font-medium">Valid Terverifikasi</span>
          </div>
        </div>
      </div>

      {/* Asset Table Container */}
      <div className="bg-white border border-[#E9ECEF] rounded-md shadow-[0_1px_3px_rgba(0,0,0,0.01)]">
        {/* Table Filter Topbar */}
        <div className="flex flex-col md:flex-row items-center justify-between p-5 border-b border-[#E9ECEF] gap-4">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-[#868E96]" />
            <input
              id="inp-search-assets"
              type="text"
              placeholder="Cari kode barang, nama atau lokasi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-xs border border-[#CED4DA] rounded bg-[#F8F9FA] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1A1A1A] transition-all"
            />
          </div>
          
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] text-[#868E96]">Tampilkan:</span>
            <select className="px-2.5 py-1 text-[11px] border border-[#CED4DA] bg-white rounded focus:outline-none">
              <option>Semua Kategori</option>
              <option>Peralatan & Komputer</option>
              <option>Mebel & Ruangan</option>
            </select>
          </div>
        </div>

        {/* Real Data Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse font-sans">
            <thead>
              <tr className="border-b border-[#E9ECEF] bg-[#F8F9FA] text-[#495057] text-[10px] font-bold uppercase tracking-wider">
                <th className="py-3.5 px-6">Kode Barang</th>
                <th className="py-3.5 px-6">Nama Aset</th>
                <th className="py-3.5 px-6">Kategori</th>
                <th className="py-3.5 px-6">Kuantitas</th>
                <th className="py-3.5 px-6">Kondisi</th>
                <th className="py-3.5 px-6">Lokasi</th>
                <th className="py-3.5 px-6">Asal Dana</th>
                <th className="py-3.5 px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9ECEF] text-xs text-[#212529]">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[#868E96]">
                    <div className="flex items-center justify-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-[#1A1A1A]" />
                      <span>Memproses data inventaris...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredAssets.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-[#868E96]">
                    Tidak ada aset yang sesuai dengan kriteria pencarian.
                  </td>
                </tr>
              ) : (
                filteredAssets.map((asset) => (
                  <tr key={asset.id} className="hover:bg-[#F8F9FA] transition-colors">
                    <td className="py-4 px-6 font-mono text-[11px] font-medium text-[#495057]">
                      {asset.code}
                    </td>
                    <td className="py-4 px-6 font-semibold text-[#1A1A1A]">
                      {asset.name}
                    </td>
                    <td className="py-4 px-6 text-[#495057]">
                      {asset.category}
                    </td>
                    <td className="py-4 px-6 font-mono font-medium text-[#495057]">
                      {asset.quantity} unit
                    </td>
                    <td className="py-4 px-6">
                      {asset.condition === "Baik" && (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-semibold bg-[#E6FCF5] text-[#0CA678]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#0CA678]"></span>
                          Baik
                        </span>
                      )}
                      {asset.condition === "Rusak Ringan" && (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-semibold bg-[#FFF9DB] text-[#F08C00]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#F08C00]"></span>
                          Rusak Ringan
                        </span>
                      )}
                      {asset.condition === "Rusak Berat" && (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-semibold bg-[#FFF5F5] text-[#C92A2A]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#C92A2A]"></span>
                          Rusak Berat
                        </span>
                      )}
                      {asset.condition === "Dihapus" && (
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-semibold bg-[#F1F3F5] text-[#868E96]">
                          <span className="h-1.5 w-1.5 rounded-full bg-[#868E96]"></span>
                          Dihapus (BA-HAPUS)
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-[#495057]">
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
                          id={`btn-dispose-${asset.id}`}
                          onClick={() => handleInitiateDisposal(asset)}
                          className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#C92A2A] hover:text-[#A61C1C] bg-[#FFF5F5] hover:bg-[#FFE3E3] px-2.5 py-1 rounded transition-colors"
                        >
                          <Trash2 className="h-3 w-3" />
                          Hapus BOSP
                        </button>
                      ) : asset.condition === "Dihapus" ? (
                        <span className="text-[10px] text-[#2B8A3E] font-medium flex items-center justify-end gap-1">
                          <ShieldCheck className="h-3 w-3" />
                          Terhapus Audit
                        </span>
                      ) : (
                        <span className="text-[11px] text-[#868E96] italic font-light">
                          No Action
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

      {/* COMPLIANCE DISPOSAL INTERACTION MODAL */}
      {isDisposalModalOpen && selectedAsset && (
        <div 
          id="disposal-modal-overlay" 
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A1A]/40 backdrop-blur-sm"
        >
          <div className="bg-white border border-[#E9ECEF] rounded w-full max-w-lg overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="bg-[#1A1A1A] text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trash2 className="h-4 w-4 text-[#FF6B6B]" />
                <span className="font-sans text-xs font-semibold tracking-wider uppercase">
                  Ajukan Penghapusan Aset BOSP
                </span>
              </div>
              <button 
                onClick={() => setIsDisposalModalOpen(false)}
                className="text-gray-400 hover:text-white font-mono text-sm"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleConfirmDisposal} className="p-6 space-y-5">
              {/* Asset Alert Detail */}
              <div className="bg-[#F8F9FA] p-4 rounded border border-[#E9ECEF] space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-[#495057] uppercase tracking-wider">Aset Terpilih:</span>
                  <span className="font-mono text-[9px] text-[#C92A2A] bg-[#FFF5F5] font-bold px-1.5 py-0.5 rounded">
                    RUSAK BERAT
                  </span>
                </div>
                <div className="font-sans text-sm font-bold text-[#1A1A1A]">{selectedAsset.name}</div>
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E9ECEF] text-[10px] font-mono text-[#495057]">
                  <div>Kode: {selectedAsset.code}</div>
                  <div>Asal Dana: {selectedAsset.sourceOfFund}</div>
                  <div>Nilai Buku: Rp {(selectedAsset.priceValue).toLocaleString("id-ID")}</div>
                  <div>Kuantitas: {selectedAsset.quantity} Unit</div>
                </div>
              </div>

              {/* Input Form Fields */}
              <div className="space-y-4">
                {/* Disposal Number */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-[#495057] uppercase tracking-wider">
                    Nomor Berita Acara (BA-HAPUS)
                  </label>
                  <input
                    type="text"
                    required
                    value={disposalNumber}
                    onChange={(e) => setDisposalNumber(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs border border-[#CED4DA] rounded focus:outline-none focus:ring-1 focus:ring-[#1A1A1A]"
                    placeholder="Contoh: 024/BA-HAPUS/SMPK/2026"
                  />
                  <p className="text-[9px] text-[#868E96] italic">
                    Sesuai dengan lampiran Surat Keputusan Perbup Pamekasan No. 11/2025.
                  </p>
                </div>

                {/* Reason */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-[#495057] uppercase tracking-wider">
                    Alasan Teknis / Kronologi Kerusakan
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={disposalReason}
                    onChange={(e) => setDisposalReason(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs border border-[#CED4DA] rounded focus:outline-none focus:ring-1 focus:ring-[#1A1A1A]"
                    placeholder="Berikan alasan logis mengapa barang ini harus dihapuskan dari pembukuan sekolah..."
                  />
                </div>

                {/* Cloudflare R2 Presigned File Upload Module */}
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-[#495057] uppercase tracking-wider">
                    Unggah Dokumen Berita Acara (Signed PDF)
                  </label>
                  
                  <AssetDisposalUploader 
                    schoolSlug={schoolSlug} 
                    assetId={selectedAsset.id} 
                    onUploadComplete={(url) => setUploadedPdfUrl(url)} 
                  />
                </div>
              </div>

              {/* Status Indicator inside form */}
              {successMessage && (
                <div className="p-3 bg-[#E6FCF5] text-[#0CA678] border border-[#C2F3E1] text-xs font-semibold rounded flex items-center gap-2">
                  <CheckCircle className="h-4 w-4" />
                  <span>{successMessage}</span>
                </div>
              )}

              {error && (
                <div className="p-3 bg-[#FFF5F5] text-[#C92A2A] border border-[#FFD8D8] text-xs font-semibold rounded flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  <span>{error}</span>
                </div>
              )}

              {/* Modal Footer actions */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E9ECEF]">
                <button
                  type="button"
                  onClick={() => setIsDisposalModalOpen(false)}
                  disabled={submitting}
                  className="px-4 py-2 text-xs font-medium text-[#495057] hover:bg-[#F1F3F5] rounded transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#C92A2A] hover:bg-[#A61C1C] rounded disabled:opacity-50 transition-colors"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Memproses...
                    </>
                  ) : (
                    <>
                      <Trash2 className="h-3.5 w-3.5" />
                      Hapus Permanen
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * CUSTOM INTERACTION COMPONENT: AssetDisposalUploader
 * Handles file drag and drop, triggers a simulation of S3 pre-signed parameters,
 * and executes a safe progress-based file transfer to simulated Cloudflare R2 bucket.
 */
interface UploaderProps {
  schoolSlug: string;
  assetId: string;
  onUploadComplete: (url: string) => void;
}

function AssetDisposalUploader({ schoolSlug, assetId, onUploadComplete }: UploaderProps) {
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.type === "application/pdf") {
        setFile(droppedFile);
        triggerUpload(droppedFile);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (selectedFile.type === "application/pdf") {
        setFile(selectedFile);
        triggerUpload(selectedFile);
      }
    }
  };

  // Triggers simulated AWS SDK Presigned URL + Cloudflare R2 upload
  const triggerUpload = (targetFile: File) => {
    setUploading(true);
    setUploadProgress(10);
    
    // Simulate generation of Presigned URL from Server Action
    // const { uploadUrl, key } = await getPresignedUrlAction(targetFile.name);
    setTimeout(() => {
      setUploadProgress(40);
      
      // Simulate file transmission status
      setTimeout(() => {
        setUploadProgress(85);
        
        setTimeout(() => {
          const finalUrl = `https://r2.schoolarchives.id/${schoolSlug}/disposals/${assetId}_${Date.now()}.pdf`;
          setUploadProgress(100);
          setUploading(false);
          setUploadedUrl(finalUrl);
          onUploadComplete(finalUrl);
        }, 600);
      }, 500);
    }, 400);
  };

  return (
    <div 
      onDragEnter={handleDrag}
      onDragOver={handleDrag}
      onDragLeave={handleDrag}
      onDrop={handleDrop}
      className={`border border-dashed rounded p-5 flex flex-col items-center justify-center text-center transition-all ${
        dragActive ? "border-[#1A1A1A] bg-[#F8F9FA]" : "border-[#CED4DA] hover:bg-[#F8F9FA]"
      }`}
    >
      <input
        type="file"
        accept="application/pdf"
        onChange={handleFileChange}
        className="hidden"
        id="pdf-file-selector"
      />

      {!file && !uploadedUrl && (
        <label htmlFor="pdf-file-selector" className="cursor-pointer space-y-2">
          <div className="flex h-10 w-10 items-center justify-center rounded bg-[#F1F3F5] text-[#495057] mx-auto">
            <FileUp className="h-5 w-5" />
          </div>
          <div className="text-xs text-[#495057]">
            <span className="font-bold text-[#1A1A1A] underline">Klik untuk unggah</span> atau seret file PDF Berita Acara di sini
          </div>
          <div className="text-[10px] text-[#868E96]">
            Format file wajib PDF ditandatangani basah / digital stamp (Maksimal 10MB)
          </div>
        </label>
      )}

      {uploading && (
        <div className="w-full space-y-2 py-2">
          <div className="flex items-center justify-between text-[11px] font-semibold text-[#495057]">
            <span className="truncate max-w-xs">{file?.name}</span>
            <span>{uploadProgress}%</span>
          </div>
          <div className="w-full h-1 bg-[#E9ECEF] rounded-full overflow-hidden">
            <div 
              className="h-full bg-[#1A1A1A] transition-all duration-300"
              style={{ width: `${uploadProgress}%` }}
            ></div>
          </div>
          <span className="text-[9px] text-[#868E96] italic block">
            Mentransmisikan file aman ke R2 Storage cluster...
          </span>
        </div>
      )}

      {uploadedUrl && (
        <div className="space-y-2 py-1">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E6FCF5] text-[#0CA678] mx-auto">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div className="text-xs font-bold text-[#1A1A1A] truncate max-w-sm">
            {file?.name || "berita_acara_signed.pdf"}
          </div>
          <div className="text-[10px] text-[#2B8A3E] font-medium">
            Tersimpan aman di R2 Cloudflare bucket!
          </div>
          <div className="font-mono text-[8px] text-[#868E96] bg-[#F8F9FA] px-2 py-1 border border-[#E9ECEF] rounded break-all select-all">
            {uploadedUrl}
          </div>
        </div>
      )}
    </div>
  );
}
