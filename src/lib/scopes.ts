export type AccountRole = "admin" | "parent" | "groom";
export type AccountSide = "bride" | "groom" | "shared";
export type GuestOwnerScope = "couple" | "groom" | "bride_parent" | "groom_parent";

export const GUEST_OWNER_SCOPES: GuestOwnerScope[] = [
  "couple",
  "groom",
  "bride_parent",
  "groom_parent",
];

export const ADMIN_SCOPE_FILTERS = [
  "all",
  "couple",
  "groom",
  "bride_parent",
  "groom_parent",
] as const;

export type AdminScopeFilter = (typeof ADMIN_SCOPE_FILTERS)[number];

export function normalizeOwnerScope(raw?: string | null): GuestOwnerScope {
  const value = (raw || "").trim().toLowerCase();
  if (value === "groom") return "groom";
  if (value === "groom_parent") return "groom_parent";
  if (value === "bride_parent" || value === "parent") return "bride_parent";
  return "couple";
}

export function isParentScope(scope?: string | null): boolean {
  return scope === "bride_parent" || scope === "groom_parent" || scope === "parent";
}

export function isGroomParentScope(scope?: string | null): boolean {
  return scope === "groom_parent";
}

export function scopeLabel(scope?: string | null): string {
  switch (normalizeOwnerScope(scope)) {
    case "groom":
      return "Tamu Pihak Pria";
    case "groom_parent":
      return "Tamu Orang Tua Laki-Laki";
    case "bride_parent":
      return "Tamu Orang Tua Wanita";
    default:
      return "Tamu Mempelai";
  }
}

export function resolveParentGuestScope(side?: string | null): GuestOwnerScope {
  return side === "groom" ? "groom_parent" : "bride_parent";
}

export function resolveAccountAccess(input: {
  role?: string | null;
  sideScope?: string | null;
  guestScope?: string | null;
}): { role: AccountRole; sideScope: AccountSide; guestScope: GuestOwnerScope } {
  const role: AccountRole =
    input.role === "admin" || input.role === "groom" ? input.role : "parent";

  if (role === "groom") {
    return { role, sideScope: "groom", guestScope: "groom" };
  }
  if (role === "admin") {
    return { role, sideScope: "bride", guestScope: "couple" };
  }

  const rawScope = (input.guestScope || "").trim().toLowerCase();
  if (rawScope === "groom_parent") {
    return { role, sideScope: "groom", guestScope: "groom_parent" };
  }
  if (rawScope === "bride_parent" || rawScope === "parent") {
    return { role, sideScope: "bride", guestScope: "bride_parent" };
  }
  const side: AccountSide =
    input.sideScope === "groom" ? "groom" : input.sideScope === "shared" ? "shared" : "bride";
  return {
    role,
    sideScope: side,
    guestScope: side === "groom" ? "groom_parent" : "bride_parent",
  };
}

export function scopeDbValues(scope?: string | null): string[] {
  const normalized = normalizeOwnerScope(scope);
  if (normalized === "bride_parent") {
    return ["bride_parent", "parent"];
  }
  return [normalized];
}

export const BRIDE_PARENT_PRIVATE_KEYS = [
  "brideParentAddress",
  "brideParentBankAccounts",
  "brideParentWaSenderLabel",
] as const;

export const GROOM_PARENT_PRIVATE_KEYS = [
  "groomParentAddress",
  "groomParentBankAccounts",
  "groomParentWaSenderLabel",
] as const;

export const GROOM_SIDE_KEYS = [
  "groomSideVenueName",
  "groomSideVenueAddress",
  "groomSideVenuePlusCode",
  "groomSideMapsUrl",
  "groomSideMapsEmbed",
  "groomSideMapsLatitude",
  "groomSideMapsLongitude",
  "groomSideAkadTime",
  "groomSideResepsiTime",
  "groomSideEventDateLabel",
  "groomSideBankAccounts",
  "groomSideShowAccount",
  "showGroomPhysicalGift",
  "groomSideShowTasyakuran",
  "groomSideTasyakuranTitle",
  "groomSideTasyakuranStartDate",
  "groomSideTasyakuranEndDate",
  "groomSideTasyakuranTime",
  "groomSideTasyakuranVenue",
  "groomSideTasyakuranAddress",
  "groomSideTasyakuranMapsUrl",
  "groomSideTasyakuranMapsLatitude",
  "groomSideTasyakuranMapsLongitude",
  "groomSideTasyakuranMapsEmbed",
] as const;

export function parentAllowedSettingKeys(guestScope?: string | null): readonly string[] {
  return guestScope === "groom_parent" ? GROOM_PARENT_PRIVATE_KEYS : BRIDE_PARENT_PRIVATE_KEYS;
}

export function redactPrivateSettings<T extends Record<string, any>>(
  settings: T,
  session: { role?: string | null; guestScope?: string | null }
): T {
  if (session.role === "admin") return settings;
  const out: Record<string, any> = { ...settings };
  const clear = (keys: readonly string[]) => {
    for (const k of keys) {
      if (!(k in out)) continue;
      const v = out[k];
      if (Array.isArray(v)) out[k] = [];
      else if (typeof v === "string") out[k] = "";
    }
  };
  if (session.role === "groom") {
    clear(BRIDE_PARENT_PRIVATE_KEYS);
    clear(GROOM_PARENT_PRIVATE_KEYS);
    return out as T;
  }
  clear(GROOM_SIDE_KEYS);
  if (session.guestScope === "groom_parent") {
    clear(BRIDE_PARENT_PRIVATE_KEYS);
  } else {
    clear(GROOM_PARENT_PRIVATE_KEYS);
  }
  return out as T;
}
