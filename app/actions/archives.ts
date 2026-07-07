"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

// Type definitions matching our Drizzle schema and business layer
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
  createdAt: string;
}

export interface GetLettersResponse {
  data: Letter[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// In-memory/simulated production database store matching schema structures.
// In actual production, this connects to drizzle:
// import { db } from "@/db";
// import { letters } from "@/db/schema";
// import { eq, and, like, or } from "drizzle-orm";
let _lettersMockStore: Letter[] = [
  {
    id: "let_101",
    schoolId: "SMPK-PAMEKASAN-MAIN",
    direction: "SURAT_MASUK",
    letterNumber: "045.2/101/432.301/2026",
    title: "Surat Edaran Dinas Pendidikan tentang Akreditasi BOSP",
    senderReceiver: "Dinas Pendidikan Kabupaten Pamekasan",
    letterDate: "2026-06-15",
    fileUrl: "https://r2.schoolarchives.id/SMPK-PAMEKASAN-MAIN/se_dinas_bosp_2026.pdf",
    classificationCode: "045.2", // Perbup Pamekasan No. 11/2025: Kepegawaian & Edaran
    createdAt: "2026-06-16T08:00:00Z",
  },
  {
    id: "let_102",
    schoolId: "SMPK-PAMEKASAN-MAIN",
    direction: "SURAT_KELUAR",
    letterNumber: "024/012/SMPK.P/2026",
    title: "Undangan Berita Acara Rapat Evaluasi Sarpras Triwulan II",
    senderReceiver: "Komite Sekolah & Orang Tua Murid",
    letterDate: "2026-07-02",
    fileUrl: "https://r2.schoolarchives.id/SMPK-PAMEKASAN-MAIN/ba_rapat_sarpras_t2.pdf",
    classificationCode: "024", // Perbup Pamekasan No. 11/2025: Undangan/Rapat
    createdAt: "2026-07-02T10:30:00Z",
  },
  {
    id: "let_103",
    schoolId: "SMPK-PAMEKASAN-MAIN",
    direction: "SURAT_MASUK",
    letterNumber: "900/188/432.301/2026",
    title: "Pemberitahuan Pencairan Dana BOSP Reguler Tahap II",
    senderReceiver: "Badan Keuangan Daerah Kabupaten Pamekasan",
    letterDate: "2026-07-04",
    fileUrl: "https://r2.schoolarchives.id/SMPK-PAMEKASAN-MAIN/bosp_pencairan_t2.pdf",
    classificationCode: "900", // Perbup Pamekasan No. 11/2025: Keuangan
    createdAt: "2026-07-04T14:22:00Z",
  }
];

/**
 * Fetches letters matching the active tenant and filters.
 * Implements strict tenant-isolation by reading header X-Tenant-School-ID.
 */
export async function getTenantLettersAction(params: {
  direction?: "SURAT_MASUK" | "SURAT_KELUAR";
  page?: number;
  limit?: number;
  searchQuery?: string;
}): Promise<GetLettersResponse> {
  const headerStore = await headers();
  const tenantSchoolId = headerStore.get("x-tenant-school-id");

  if (!tenantSchoolId) {
    throw new Error("SECURE_AUTH_ERROR: Missing tenant scope header. Access denied.");
  }

  const direction = params.direction;
  const page = params.page || 1;
  const limit = params.limit || 10;
  const searchQuery = params.searchQuery?.toLowerCase() || "";

  // Query database securely scoped to tenant
  // Drizzle equivalent:
  // const queryConditions = [eq(letters.schoolId, tenantSchoolId)];
  // if (direction) queryConditions.push(eq(letters.direction, direction));
  // if (searchQuery) queryConditions.push(or(like(letters.title, `%${searchQuery}%`), ...));
  // const data = await db.select().from(letters).where(and(...queryConditions)).limit(limit).offset((page - 1) * limit);

  let filtered = _lettersMockStore.filter(
    (l) => l.schoolId === tenantSchoolId
  );

  if (direction) {
    filtered = filtered.filter((l) => l.direction === direction);
  }

  if (searchQuery) {
    filtered = filtered.filter(
      (l) =>
        l.title.toLowerCase().includes(searchQuery) ||
        l.letterNumber.toLowerCase().includes(searchQuery) ||
        l.senderReceiver.toLowerCase().includes(searchQuery)
    );
  }

  // Handle Pagination metrics
  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const startIndex = (page - 1) * limit;
  const paginatedData = filtered.slice(startIndex, startIndex + limit);

  return {
    data: paginatedData,
    meta: {
      total,
      page,
      limit,
      totalPages,
    },
  };
}

/**
 * Inserts a new Official Letter following Perbup Pamekasan No. 11/2025 criteria.
 * Implicitly scopes the record under the authenticated tenant context.
 */
export async function createLetterAction(payload: {
  direction: "SURAT_MASUK" | "SURAT_KELUAR";
  letterNumber: string;
  title: string;
  senderReceiver: string;
  letterDate: string;
  classificationCode: string;
  fileUrl?: string;
}): Promise<{ success: boolean; data?: Letter; error?: string }> {
  const headerStore = await headers();
  const tenantSchoolId = headerStore.get("x-tenant-school-id");

  if (!tenantSchoolId) {
    return {
      success: false,
      error: "SECURE_AUTH_ERROR: Missing tenant context scope header.",
    };
  }

  // Validation rules based on Perbup Pamekasan No. 11/2025
  const numberRegex = /^[\w.\-\/]+$/;
  if (!numberRegex.test(payload.letterNumber)) {
    return {
      success: false,
      error: "VALIDATION_FAILED: Letter Number contains invalid characters. Must comply with Pamekasan official standards.",
    };
  }

  if (payload.title.trim().length < 5) {
    return {
      success: false,
      error: "VALIDATION_FAILED: Title must be at least 5 characters long and match physical receipt parameters.",
    };
  }

  if (!payload.classificationCode || payload.classificationCode.trim().length === 0) {
    return {
      success: false,
      error: "VALIDATION_FAILED: Official classification code is required under Perbup compliance.",
    };
  }

  const newLetter: Letter = {
    id: `let_${Date.now()}`,
    schoolId: tenantSchoolId,
    direction: payload.direction,
    letterNumber: payload.letterNumber,
    title: payload.title,
    senderReceiver: payload.senderReceiver,
    letterDate: payload.letterDate,
    fileUrl: payload.fileUrl || null,
    classificationCode: payload.classificationCode,
    createdAt: new Date().toISOString(),
  };

  // Push to persistent storage (Drizzle database execution)
  // await db.insert(letters).values({
  //   id: newLetter.id,
  //   schoolId: newLetter.schoolId,
  //   direction: newLetter.direction,
  //   ...
  // });
  _lettersMockStore.unshift(newLetter);

  // Trigger dynamic path updates to purge stale CDN/layouts cache
  revalidatePath("/[school_slug]/archives", "page");

  return {
    success: true,
    data: newLetter,
  };
}
