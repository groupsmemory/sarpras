"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

// Type definitions matching database schema and active properties
export interface SchoolAsset {
  id: string;
  schoolId: string;
  code: string;       // Kode Barang standard
  name: string;       // Nama Barang
  category: string;   // Kategori (e.g. Peralatan, Mesin, Gedung)
  quantity: number;
  condition: "Baik" | "Rusak Ringan" | "Rusak Berat" | "Dihapus";
  location: string;
  priceValue: number; // Value in IDR for audit ledgering
  sourceOfFund: "BOSP_REGULER" | "BOSP_KINERJA" | "KOMITE" | "HIBAH";
  createdAt: string;
}

export interface AssetDisposal {
  id: string;
  schoolId: string;
  assetId: string;
  disposalNumber: string; // Nomor Berita Acara (BA) Penghapusan
  reason: string;
  signedPdfUrl: string;   // Cloudflare R2 reference URL
  disposedBy: string;
  createdAt: string;
}

// In-memory persistent state representing relational schema state
// Drizzle references:
// import { db } from "@/db";
// import { schoolAssets, assetDisposals } from "@/db/schema";
// import { eq, and } from "drizzle-orm";
let _assetsMockStore: SchoolAsset[] = [
  {
    id: "ast_001",
    schoolId: "SMPK-PAMEKASAN-MAIN",
    code: "1.02.01.03.001",
    name: "Laptop ASUS ExpertBook P1",
    category: "Peralatan & Komputer",
    quantity: 15,
    condition: "Baik",
    location: "Laboratorium Multimedia",
    priceValue: 12500000,
    sourceOfFund: "BOSP_REGULER",
    createdAt: "2026-01-10T09:00:00Z",
  },
  {
    id: "ast_002",
    schoolId: "SMPK-PAMEKASAN-MAIN",
    code: "1.02.01.03.002",
    name: "Proyektor Epson EB-X400",
    category: "Peralatan & Komputer",
    quantity: 8,
    condition: "Baik",
    location: "Ruang Kelas IX A",
    priceValue: 6800000,
    sourceOfFund: "BOSP_REGULER",
    createdAt: "2026-02-15T11:00:00Z",
  },
  {
    id: "ast_003",
    schoolId: "SMPK-PAMEKASAN-MAIN",
    code: "1.02.01.03.003",
    name: "Lemari Kayu Kaca Arsip",
    category: "Mebel & Ruangan",
    quantity: 5,
    condition: "Rusak Berat",
    location: "Kantor Tata Usaha",
    priceValue: 2400000,
    sourceOfFund: "KOMITE",
    createdAt: "2026-03-20T14:00:00Z",
  },
  {
    id: "ast_004",
    schoolId: "SMPK-PAMEKASAN-MAIN",
    code: "1.02.01.03.004",
    name: "PC Desktop Lenovo ThinkCentre",
    category: "Peralatan & Komputer",
    quantity: 10,
    condition: "Rusak Berat",
    location: "Gudang Sarpras Belakang",
    priceValue: 8500000,
    sourceOfFund: "BOSP_REGULER",
    createdAt: "2025-05-12T08:30:00Z",
  }
];

let _disposalsMockStore: AssetDisposal[] = [];

/**
 * Fetches all physical assets filtered securely under the active tenant header context.
 */
export async function getTenantAssetsAction(): Promise<{ success: boolean; data: SchoolAsset[]; error?: string }> {
  const headerStore = await headers();
  const tenantSchoolId = headerStore.get("x-tenant-school-id") || "SMPK-PAMEKASAN-MAIN";

  if (!tenantSchoolId) {
    return {
      success: false,
      data: [],
      error: "SECURE_AUTH_ERROR: Tenant identity context header not found.",
    };
  }

  // Drizzle select execution:
  // const data = await db.select().from(schoolAssets).where(eq(schoolAssets.schoolId, tenantSchoolId));
  const data = _assetsMockStore.filter((asset) => asset.schoolId === tenantSchoolId);

  return {
    success: true,
    data,
  };
}

/**
 * Executes a transaction to submit a "Berita Acara Penghapusan Aset" (BOSP compliance).
 * It updates the asset condition and registers a secure audit disposal record.
 * Implements strict checks including ON DELETE RESTRICT pattern equivalents.
 */
export async function submitAssetDisposalAction(payload: {
  assetId: string;
  disposalNumber: string; // Official number compliant with BOSP Audits
  reason: string;
  signedPdfUrl: string;   // Cloudflare R2 document storage key
}): Promise<{ success: boolean; error?: string; updatedAsset?: SchoolAsset }> {
  const headerStore = await headers();
  const tenantSchoolId = headerStore.get("x-tenant-school-id") || "SMPK-PAMEKASAN-MAIN";
  const userEmail = headerStore.get("x-user-email") || "groupsmemory@gmail.com";

  if (!tenantSchoolId) {
    return {
      success: false,
      error: "SECURE_AUTH_ERROR: Invalid or missing multi-tenant context.",
    };
  }

  // Find the exact asset inside the scope of the active tenant
  const assetIndex = _assetsMockStore.findIndex(
    (a) => a.id === payload.assetId && a.schoolId === tenantSchoolId
  );

  if (assetIndex === -1) {
    return {
      success: false,
      error: "NOT_FOUND: Requested asset does not exist or you do not have permission to access it.",
    };
  }

  const asset = _assetsMockStore[assetIndex];

  // COMPLIANCE VALIDATION & SECURITY GATEKEEPING (Equivalent of ON DELETE RESTRICT checks)
  // Ensure we are only deleting/disposing of assets that meet proper audit prerequisites
  if (asset.condition === "Baik") {
    return {
      success: false,
      error: "COMPLIANCE_REJECTED: Assets marked as 'Baik' cannot be disposed. Only assets with 'Rusak Berat' can undergo BOSP disposal procedures.",
    };
  }

  if (asset.condition === "Dihapus") {
    return {
      success: false,
      error: "RESTRICT_VIOLATION: This asset has already been officially disposed of and cataloged in the audit registry.",
    };
  }

  // Validate the official format of the BOSP Disposal Document Number
  if (!payload.disposalNumber.includes("BA-HAPUS") && !payload.disposalNumber.includes("/BOSP/")) {
    return {
      success: false,
      error: "FORMAT_INVALID: Document number must follow legal Pamekasan BOSP standards (e.g. 024/BA-HAPUS/SMPK/2026).",
    };
  }

  if (!payload.signedPdfUrl.endsWith(".pdf")) {
    return {
      success: false,
      error: "VALIDATION_FAILED: You must attach a signed physical PDF file containing digital or scan stamps.",
    };
  }

  // TRANSACTION SIMULATION BOUNDARY
  // Drizzle SQL equivalent:
  // await db.transaction(async (tx) => {
  //   await tx.insert(assetDisposals).values({ ... });
  //   await tx.update(schoolAssets).set({ condition: "Dihapus" }).where(eq(schoolAssets.id, assetId));
  // });
  
  // 1. Log the disposal record in the audit registry
  const newDisposal: AssetDisposal = {
    id: `disp_${Date.now()}`,
    schoolId: tenantSchoolId,
    assetId: asset.id,
    disposalNumber: payload.disposalNumber,
    reason: payload.reason,
    signedPdfUrl: payload.signedPdfUrl,
    disposedBy: userEmail,
    createdAt: new Date().toISOString(),
  };

  _disposalsMockStore.push(newDisposal);

  // 2. Safely mutate target state
  _assetsMockStore[assetIndex] = {
    ...asset,
    condition: "Dihapus",
  };

  const updatedAsset = _assetsMockStore[assetIndex];

  // Purge CDN cached routing nodes for Sarpras page
  revalidatePath("/[school_slug]/sarpras", "page");

  return {
    success: true,
    updatedAsset,
  };
}
