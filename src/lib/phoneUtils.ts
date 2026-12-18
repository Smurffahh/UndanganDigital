const INVISIBLE_FORMAT_CHARS_RE = /[\uFEFF\u00A0\u200B-\u200F\u202A-\u202E\u2060\u2066-\u2069]/g;
const EXCEL_TEXT_LITERAL_RE = /^=\s*["']([\d\s+\-().]+)["']$/;
const SCIENTIFIC_NUMBER_RE = /^([+-]?\d+(?:[.,]\d+)?)[eE]([+-]?\d+)$/;

function cleanInvisibleAndQuotes(val: string): string {
  let s = val.replace(INVISIBLE_FORMAT_CHARS_RE, "").trim();
  const eqLiteral = s.match(EXCEL_TEXT_LITERAL_RE);
  if (eqLiteral) {
    s = eqLiteral[1].trim();
  }
  while (/^['"‘’“”]|['"‘’“”]$/.test(s)) {
    const next = s.replace(/^['"‘’“”]+|['"‘’“”]+$/g, "").trim();
    if (next === s) break;
    s = next;
  }
  return s;
}

export function isTruncatedScientificPhone(rawPhone: unknown): boolean {
  if (typeof rawPhone !== "string") return false;
  const cleaned = cleanInvisibleAndQuotes(rawPhone);
  const match = cleaned.match(SCIENTIFIC_NUMBER_RE);
  if (!match) return false;
  const mantissaDigits = match[1].replace(/\D/g, "").replace(/0+$/, "");
  return mantissaDigits.length < 9;
}

export function parseRawPhoneToString(rawPhone: unknown): string {
  if (rawPhone === null || rawPhone === undefined) return "";

  if (typeof rawPhone === "number") {
    if (!Number.isFinite(rawPhone)) return "";

    // FIX #3: Use explicit 'en-US' locale to guarantee fullwidth digit output
    // regardless of the user's browser/system locale.
    // toLocaleString("fullwide") was deprecated/removed in many runtimes and
    // locale-dependent 'en-US' is the safest portable choice.
    const asString = rawPhone.toLocaleString("en-US", { useGrouping: false });
    const digits = asString.replace(/[^\d]/g, "");
    if (digits.length >= 9) return digits;

    // Very large numbers may still be represented as scientific notation
    // in JSON serialization; fall back to exponential string form.
    return rawPhone.toExponential().replace(/[^\d+eE+\-]/g, "");
  }

  const str = cleanInvisibleAndQuotes(String(rawPhone));
  const sciMatch = str.match(SCIENTIFIC_NUMBER_RE);
  if (sciMatch) {
    const mantissaSigDigits = sciMatch[1].replace(/\D/g, "").replace(/0+$/, "");
    // Only recover scientific notation when significant digits were not truncated by Excel display
    if (mantissaSigDigits.length >= 9) {
      const normalized = `${sciMatch[1].replace(",", ".")}e${sciMatch[2]}`;
      const num = Number(normalized);
      if (Number.isFinite(num)) {
        return num.toLocaleString("en-US", { useGrouping: false }).replace(/[^\d]/g, "");
      }
    }
  }

  return str;
}

export function normalizePhoneNumber(raw: unknown): string {
  if (raw === null || raw === undefined) return "";

  const str = parseRawPhoneToString(raw);
  if (!str || /[a-zA-Z]/.test(str)) return "";

  let digits = str.replace(/\D/g, "");
  if (!digits) return "";

  // Reject plain landline numbers (start with 02-09 but not 08)
  if (/^0[2-9]/.test(digits) && !digits.startsWith("08")) {
    return "";
  }

  // FIX #4: Added 00208 (00 international prefix + 62 + 8xxx) which is common
  // in some CSV exports where "00" is used instead of "+" for international dialing.
  if (digits.startsWith("00628")) {
    digits = "628" + digits.slice(5);
  } else if (digits.startsWith("00208")) {
    digits = "628" + digits.slice(4);
  } else if (digits.startsWith("6208")) {
    digits = "628" + digits.slice(4);
  } else if (digits.startsWith("08")) {
    digits = "628" + digits.slice(2);
  } else if (digits.startsWith("8") && digits.length >= 8 && digits.length <= 13) {
    digits = "628" + digits.slice(1);
  }

  if (digits.startsWith("628") && digits.length >= 10 && digits.length <= 15) {
    return digits;
  }

  if (digits.length >= 10 && digits.length <= 15 && !digits.startsWith("0")) {
    return digits;
  }

  return "";
}

export function formatPhoneDisplay(phone: unknown): string {
  const normalized = normalizePhoneNumber(phone);
  if (!normalized) return phone ? String(phone) : "—";
  return `+${normalized}`;
}

export function sanitizeCellForSpreadsheet(val: unknown): string {
  if (val === null || val === undefined) return "";
  const str = String(val).trim();
  if (/^[=\+\-@\t\r]/.test(str)) {
    return "'" + str;
  }
  return str;
}
