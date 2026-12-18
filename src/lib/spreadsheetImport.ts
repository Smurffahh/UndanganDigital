import * as XLSX from "xlsx";
import {
  isCategoryHeaderKey,
  isNameHeaderKey,
  isPhoneHeaderKey,
} from "./guestValidator";
import { normalizePhoneNumber } from "./phoneUtils";

const DELIMITER_CANDIDATES = [";", ",", "\t", "|"] as const;

function decodeTextBuffer(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  if (bytes.length >= 2 && bytes[0] === 0xff && bytes[1] === 0xfe) {
    return new TextDecoder("utf-16le").decode(bytes.subarray(2));
  }
  if (bytes.length >= 2 && bytes[0] === 0xfe && bytes[1] === 0xff) {
    const swapped = new Uint8Array(bytes.length - 2);
    for (let i = 2; i + 1 < bytes.length; i += 2) {
      swapped[i - 2] = bytes[i + 1];
      swapped[i - 1] = bytes[i];
    }
    return new TextDecoder("utf-16le").decode(swapped);
  }
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    return new TextDecoder("utf-8").decode(bytes.subarray(3));
  }

  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
}

function countDelimiterOutsideQuotes(line: string, delimiter: string): number {
  let count = 0;
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (!inQuotes && ch === delimiter) {
      count++;
    }
  }
  return count;
}

function detectDelimiter(text: string): string {
  const lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 15);

  if (lines.length === 0) return ",";

  let bestDelimiter = ",";
  let bestScore = -1;

  for (const delim of DELIMITER_CANDIDATES) {
    const counts = lines.map((line) => countDelimiterOutsideQuotes(line, delim));
    const nonZeroCounts = counts.filter((c) => c > 0);
    if (nonZeroCounts.length === 0) continue;

    const first = counts[0];
    const matchingLines = counts.filter((c) => first > 0 && c === first).length;
    const consistencyRatio = matchingLines / lines.length;
    const score =
      first > 0
        ? consistencyRatio * 100 + nonZeroCounts.length * 5 + Math.min(first, 6)
        : nonZeroCounts.length * 2;

    if (score > bestScore) {
      bestScore = score;
      bestDelimiter = delim;
    }
  }

  return bestDelimiter;
}

export function parseCsvTextToMatrix(rawText: string): string[][] {
  let normalized = rawText
    .replace(/^\uFEFF/, "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n");

  let forcedDelimiter: string | null = null;
  const firstNewline = normalized.indexOf("\n");
  const firstLine = (firstNewline >= 0 ? normalized.slice(0, firstNewline) : normalized).trim();
  const sepMatch = firstLine.match(/^sep=(.|tab|\\t)$/i);
  if (sepMatch) {
    const token = sepMatch[1].toLowerCase();
    forcedDelimiter = token === "tab" || token === "\\t" ? "\t" : sepMatch[1];
    normalized = firstNewline >= 0 ? normalized.slice(firstNewline + 1) : "";
  }

  const delimiter = forcedDelimiter || detectDelimiter(normalized);
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let i = 0; i < normalized.length; i++) {
    const ch = normalized[i];

    if (inQuotes) {
      if (ch === '"') {
        if (normalized[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    // FIX #1: changed field.trim() === "" to field === ""
    // A field like "  foo  " inside quotes is legitimate; we only want to
    // open a quoted field when no characters have been accumulated yet.
    if (ch === '"' && field === "") {
      field = "";
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field.trim());
      field = "";
    } else if (ch === "\n") {
      row.push(field.trim());
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    rows.push(row);
  }

  return rows;
}

function scoreHeaderRow(row: unknown[]): number {
  let score = 0;
  let hasName = false;
  let hasPhone = false;

  for (const cell of row) {
    const label = String(cell ?? "").trim();
    if (!label) continue;
    if (isNameHeaderKey(label)) {
      hasName = true;
      score += 3;
    } else if (isPhoneHeaderKey(label)) {
      hasPhone = true;
      score += 3;
    } else if (isCategoryHeaderKey(label)) {
      score += 1;
    }
  }

  if (hasName && hasPhone) {
    score += 4;
  }
  return score;
}

function looksLikeHeaderlessGuestRow(row: unknown[]): boolean {
  const nonEmpty = row.map((c) => String(c ?? "").trim()).filter(Boolean);
  if (nonEmpty.length < 2 || nonEmpty.length > 4) return false;
  const col0 = String(row[0] ?? "").trim();
  const col1 = String(row[1] ?? "").trim();
  if (!col0 || col0.length < 2 || /^\d+$/.test(col0)) return false;
  if (!col1) return false;
  return normalizePhoneNumber(col1) !== "" || /^\+?[\d\s\-().'"]{8,22}$/.test(col1);
}

export function matrixToRowObjects(rawMatrix: unknown[][]): Array<Record<string, unknown>> {
  const nonEmptyRows = rawMatrix.filter((r) =>
    r.some((cell) => cell !== null && cell !== undefined && String(cell).trim() !== "")
  );

  if (nonEmptyRows.length === 0) return [];

  let bestHeaderIdx = -1;
  let bestHeaderScore = 0;
  const searchLimit = Math.min(nonEmptyRows.length, 10);

  for (let i = 0; i < searchLimit; i++) {
    const score = scoreHeaderRow(nonEmptyRows[i]);
    if (score > bestHeaderScore) {
      bestHeaderScore = score;
      bestHeaderIdx = i;
    }
  }

  if (bestHeaderScore === 0 && looksLikeHeaderlessGuestRow(nonEmptyRows[0])) {
    return nonEmptyRows.map((row) => ({
      Nama_Tamu: row[0] ?? "",
      Nomor_WhatsApp: row[1] ?? "",
      Kategori: row[2] ?? "Reguler",
    }));
  }

  const headerIdx = bestHeaderIdx >= 0 ? bestHeaderIdx : 0;
  const rawHeaders = nonEmptyRows[headerIdx];
  const dataRows = nonEmptyRows.slice(headerIdx + 1);
  if (dataRows.length === 0) return [];

  const maxCols = Math.max(
    rawHeaders.length,
    ...dataRows.map((r) => r.length)
  );
  const usedKeys = new Set<string>();
  const headers: string[] = [];

  for (let c = 0; c < maxCols; c++) {
    const base = String(rawHeaders[c] ?? "").trim() || `kolom_${c + 1}`;
    let key = base;
    let suffix = 2;
    while (usedKeys.has(key)) {
      key = `${base}_${suffix}`;
      suffix++;
    }
    usedKeys.add(key);
    headers.push(key);
  }

  return dataRows.map((row) => {
    const record: Record<string, unknown> = {};
    for (let c = 0; c < headers.length; c++) {
      record[headers[c]] = row[c] ?? "";
    }
    return record;
  });
}

export function parseSpreadsheetBuffer(
  buffer: ArrayBuffer,
  fileName: string,
  mimeType = ""
): Array<Record<string, unknown>> {
  const lowerName = fileName.toLowerCase();
  const isDelimitedText =
    lowerName.endsWith(".csv") ||
    lowerName.endsWith(".tsv") ||
    lowerName.endsWith(".txt") ||
    mimeType.includes("csv") ||
    mimeType.includes("tab-separated-values") ||
    mimeType.includes("text/plain");

  if (isDelimitedText) {
    const decoded = decodeTextBuffer(buffer);
    const matrix = parseCsvTextToMatrix(decoded);
    return matrixToRowObjects(matrix);
  }

  // Keep raw: true for .xlsx/.xls so underlying integer digits are read instead of Excel's scientific display text
  const workbook = XLSX.read(buffer, { type: "array" });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) return [];
  const sheet = workbook.Sheets[firstSheetName];

  // FIX #2: Normalize every cell to a plain string before passing downstream.
  // XLSX.utils.sheet_to_json with raw: true returns numbers (which are fine),
  // but it can also return booleans, Dates, or null. Converting all values to
  // strings keeps phoneUtils and guestValidator type-safe and prevents
  // Excel booleans (TRUE/FALSE) or formatted numbers from silently disappearing.
  const rawMatrix: unknown[][] = XLSX.utils.sheet_to_json<unknown[]>(sheet, {
    header: 1,
    defval: "",
    raw: true,
  });

  const normalizedMatrix = rawMatrix.map((row) =>
    row.map((cell) => {
      if (cell === null || cell === undefined) return "";
      if (typeof cell === "number") return cell.toString();
      if (typeof cell === "boolean") return cell ? "TRUE" : "FALSE";
      if (cell instanceof Date) return cell.toISOString();
      return String(cell);
    })
  );

  return matrixToRowObjects(normalizedMatrix);
}
