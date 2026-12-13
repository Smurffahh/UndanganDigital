import type { GuestData } from "./db/store";
import {
  isTruncatedScientificPhone,
  normalizePhoneNumber,
  parseRawPhoneToString,
} from "./phoneUtils";

const NAME_HEADER_EXACT = [
  "namatamu",
  "namalengkap",
  "nama",
  "guestname",
  "fullname",
  "name",
  "penerima",
  "tamuundangan",
  "tamu",
];

const PHONE_HEADER_EXACT = [
  "nomorwhatsapp",
  "nomorwa",
  "nowa",
  "nowhatsapp",
  "whatsapp",
  "whatsappnumber",
  "kontakwhatsapp",
  "kontakwa",
  "nomorhpwhatsapp",
  "nohpwhatsapp",
  "nomorhpwa",
  "nohpwa",
  "nomorwahp",
  "nowahp",
  "nomorwhatsapphp",
  "nowhatsapphp",
  "hpwhatsapp",
  "hpwa",
  "wahp",
  "nomorhandphone",
  "nohandphone",
  "handphone",
  "nomorhp",
  "nohp",
  "nomorteleponwa",
  "noteleponwa",
  "nomortelepon",
  "notelepon",
  "telepon",
  "nomortelpwa",
  "notelpwa",
  "telpwa",
  "nomortelp",
  "notelp",
  "telp",
  "nomortelpon",
  "notelpon",
  "telpon",
  "nomortlp",
  "notlp",
  "tlp",
  "nomorponsel",
  "noponsel",
  "ponsel",
  "phonenumber",
  "phone",
  "mobilephone",
  "mobilenumber",
  "mobile",
  "cellphone",
  "cell",
  "phone1value",
  "nomorkontak",
  "nokontak",
  "kontak",
  "contactnumber",
  "nocontact",
  "contact",
  "wa",
  "hp",
];

const CATEGORY_HEADER_EXACT = [
  "kategori",
  "category",
  "kelompok",
  "grup",
  "group",
  "sesi",
  "relasi",
];

const PHONE_HEADER_BLOCKLIST_TOKENS = new Set([
  "status",
  "waktu",
  "tanggal",
  "tgl",
  "jam",
  "link",
  "tautan",
  "url",
  "sent",
  "kirim",
  "terkirim",
  "type",
  "tipe",
  "kategori",
  "category",
  "grup",
  "group",
  "nama",
  "name",
  "alamat",
  "address",
  "catatan",
  "note",
  "notes",
  "keterangan",
  "ket",
]);

const PHONE_HEADER_ALLOWED_TOKENS = new Set([
  "whatsapp",
  "handphone",
  "telepon",
  "telpon",
  "telp",
  "tlp",
  "ponsel",
  "mobile",
  "phone",
  "cell",
  "hp",
  "wa",
  "nohp",
  "nowa",
  "nomorhp",
  "nomorwa",
  "kontak",
  "contact",
]);

function normalizeHeaderToken(header: string): string {
  return header.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function splitHeaderTokens(header: string): string[] {
  return header
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

export function isNameHeaderKey(header: string): boolean {
  const norm = normalizeHeaderToken(header);
  return NAME_HEADER_EXACT.includes(norm);
}

export function isCategoryHeaderKey(header: string): boolean {
  const norm = normalizeHeaderToken(header);
  return CATEGORY_HEADER_EXACT.includes(norm);
}

export function isPhoneHeaderKey(header: string): boolean {
  const norm = normalizeHeaderToken(header);
  if (!norm) return false;
  if (PHONE_HEADER_EXACT.includes(norm)) return true;

  const tokens = splitHeaderTokens(header);
  if (tokens.some((t) => PHONE_HEADER_BLOCKLIST_TOKENS.has(t))) {
    return false;
  }
  return tokens.some((t) => PHONE_HEADER_ALLOWED_TOKENS.has(t));
}

function normalizeNameKey(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

function normalizePhoneKey(phone: string): string {
  return phone.replace(/\D/g, "");
}

function findPrioritizedValue(
  row: Record<string, unknown>,
  exactCandidates: string[],
  fallbackPredicate?: (header: string) => boolean
): unknown {
  const entries = Object.entries(row);

  for (const candidate of exactCandidates) {
    for (const [key, value] of entries) {
      if (normalizeHeaderToken(key) === candidate) {
        if (value !== undefined && value !== null && String(value).trim() !== "") {
          return value;
        }
      }
    }
  }

  if (fallbackPredicate) {
    for (const [key, value] of entries) {
      if (fallbackPredicate(key)) {
        if (value !== undefined && value !== null && String(value).trim() !== "") {
          return value;
        }
      }
    }
  }

  return "";
}

function detectPhoneHeaderColumn(rawRows: Array<Record<string, unknown>>): string | null {
  const seenKeys = new Set<string>();
  for (const row of rawRows.slice(0, 5)) {
    for (const key of Object.keys(row)) {
      seenKeys.add(key);
    }
  }

  const keys = Array.from(seenKeys);
  for (const candidate of PHONE_HEADER_EXACT) {
    const hit = keys.find((k) => normalizeHeaderToken(k) === candidate);
    if (hit) return hit;
  }
  return keys.find((k) => isPhoneHeaderKey(k)) ?? null;
}

export interface ValidatedGuest {
  rowNumber: number;
  name: string;
  whatsappNumber: string | null;
  category: string;
  isUpdate?: boolean;
}

export interface InvalidGuestRow {
  rowNumber: number;
  rawName: string;
  rawPhone: string;
  rawCategory: string;
  reason: string;
}

export interface GuestValidationResult {
  totalRows: number;
  validGuests: ValidatedGuest[];
  invalidRows: InvalidGuestRow[];
  hasPhoneColumn: boolean;
  detectedPhoneColumn: string | null;
  withPhoneCount: number;
  withoutPhoneCount: number;
}

export function validateGuestImport(
  rawRows: Array<Record<string, unknown>>,
  existingGuests: GuestData[] = []
): GuestValidationResult {
  const validGuests: ValidatedGuest[] = [];
  const invalidRows: InvalidGuestRow[] = [];

  const seenNameIndices = new Set<string>();
  const seenPhoneIndices = new Set<string>();

  const existingNameMap = new Map<string, GuestData>();
  const existingPhoneMap = new Map<string, GuestData>();

  for (const g of existingGuests) {
    if (g.name) {
      existingNameMap.set(normalizeNameKey(g.name), g);
    }
    if (g.whatsappNumber) {
      existingPhoneMap.set(normalizePhoneKey(g.whatsappNumber), g);
    }
  }

  const detectedPhoneColumn = detectPhoneHeaderColumn(rawRows);
  let withPhoneCount = 0;
  let withoutPhoneCount = 0;

  rawRows.forEach((row, index) => {
    const rowNumber = index + 2;

    const rawName = findPrioritizedValue(row, NAME_HEADER_EXACT);
    const rawPhone = findPrioritizedValue(row, PHONE_HEADER_EXACT, isPhoneHeaderKey);
    const rawCategory = findPrioritizedValue(row, CATEGORY_HEADER_EXACT) || "Reguler";

    const cleanName = String(rawName).trim();
    const phoneInput = parseRawPhoneToString(rawPhone);
    const cleanCategory = String(rawCategory).trim() || "Reguler";

    if (!cleanName || cleanName.length < 2) {
      invalidRows.push({
        rowNumber,
        rawName: cleanName || "(kosong)",
        rawPhone: phoneInput || "-",
        rawCategory: cleanCategory,
        reason: "Nama tamu wajib diisi (minimal 2 karakter)",
      });
      return;
    }

    let normalizedPhone: string | null = null;
    if (phoneInput && phoneInput !== "-" && phoneInput !== "—" && phoneInput !== "0") {
      normalizedPhone = normalizePhoneNumber(rawPhone);
      if (!normalizedPhone) {
        let reason = "Nomor WhatsApp tidak valid (harus 10-15 digit angka)";
        if (isTruncatedScientificPhone(phoneInput)) {
          reason =
            "Nomor terpotong notasi ilmiah Excel (mis. 8,12E+11). Ubah format kolom menjadi Text sebelum menyimpan CSV.";
        } else if (/[a-zA-Z]/.test(phoneInput)) {
          reason = "Nomor WhatsApp tidak boleh mengandung huruf";
        } else if (/^0[2-9]/.test(phoneInput.replace(/\D/g, ""))) {
          reason = "Nomor telepon rumah (PSTN) tidak didukung untuk WhatsApp";
        } else if (phoneInput.replace(/\D/g, "").length < 10) {
          reason = "Nomor WhatsApp terlalu pendek (minimal 10 digit)";
        } else if (phoneInput.replace(/\D/g, "").length > 15) {
          reason = "Nomor WhatsApp terlalu panjang (maksimal 15 digit)";
        }

        invalidRows.push({
          rowNumber,
          rawName: cleanName,
          rawPhone: phoneInput,
          rawCategory: cleanCategory,
          reason,
        });
        return;
      }
    }

    const nameBindex = normalizeNameKey(cleanName);
    if (seenNameIndices.has(nameBindex)) {
      invalidRows.push({
        rowNumber,
        rawName: cleanName,
        rawPhone: phoneInput || "-",
        rawCategory: cleanCategory,
        reason: "Duplikat nama di dalam berkas impor yang sama",
      });
      return;
    }

    if (normalizedPhone) {
      const phoneBindex = normalizePhoneKey(normalizedPhone);
      if (seenPhoneIndices.has(phoneBindex)) {
        invalidRows.push({
          rowNumber,
          rawName: cleanName,
          rawPhone: phoneInput,
          rawCategory: cleanCategory,
          reason: "Duplikat nomor WhatsApp di dalam berkas impor yang sama",
        });
        return;
      }
      seenPhoneIndices.add(phoneBindex);
    }

    const isExisting = existingNameMap.has(nameBindex);
    seenNameIndices.add(nameBindex);

    if (normalizedPhone) {
      withPhoneCount++;
    } else {
      withoutPhoneCount++;
    }

    validGuests.push({
      rowNumber,
      name: cleanName,
      whatsappNumber: normalizedPhone,
      category: cleanCategory,
      isUpdate: isExisting,
    });
  });

  return {
    totalRows: rawRows.length,
    validGuests,
    invalidRows,
    hasPhoneColumn: detectedPhoneColumn !== null,
    detectedPhoneColumn,
    withPhoneCount,
    withoutPhoneCount,
  };
}
