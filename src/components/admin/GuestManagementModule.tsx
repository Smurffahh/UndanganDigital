"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { toast } from "sonner";
import {
  Send,
  UserPlus,
  FileSpreadsheet,
  Download,
  Copy,
  Trash2,
  CheckCircle2,
  Search,
  Check,
  RotateCcw,
  Upload,
  Plus,
  Filter,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Save,
  Shield,
} from "lucide-react";
import type { GuestData, WeddingSettingsData } from "@/lib/db/store";
import { validateGuestImport, type GuestValidationResult } from "@/lib/guestValidator";
import { normalizePhoneNumber, formatPhoneDisplay } from "@/lib/phoneUtils";
import { parseSpreadsheetBuffer } from "@/lib/spreadsheetImport";
import {
  downloadExcelTemplate,
  downloadCsvTemplate,
  exportGuestsToExcel,
  exportGuestsToCsv,
  DEFAULT_COUPLE_WA_TEMPLATE,
  DEFAULT_BRIDE_PARENT_WA_TEMPLATE,
  DEFAULT_GROOM_PARENT_WA_TEMPLATE,
  getDefaultWaTemplate,
  renderWaMessage,
} from "@/lib/guestTemplate";
import { formatWaEventDate } from "@/lib/dateFormat";
import { formatGuestSlug } from "@/lib/guestUtils";
import { Textarea } from "@/components/ui/textarea";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import { GuestTableDesktop } from "./guests/GuestTableDesktop";
import { GuestCardMobile } from "./guests/GuestCardMobile";
import { GuestBulkActionBar } from "./guests/GuestBulkActionBar";
import { GuestQueueModal } from "./guests/GuestQueueModal";
import { GuestImportModal } from "./guests/GuestImportModal";
import { GuestBulkTextModal } from "./guests/GuestBulkTextModal";

function parseBulkGuestLines(
  rawText: string
): Array<{ name: string; rawPhone: string; normalizedPhone: string | null }> {
  const lines = rawText.split(/\r?\n/);
  const results: Array<{ name: string; rawPhone: string; normalizedPhone: string | null }> = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    let name = "";
    let rawPhone = "";

    const extractFromParts = (parts: string[]) => {
      if (parts.length < 2) {
        name = trimmed;
        return;
      }
      for (let i = parts.length - 1; i >= 1; i--) {
        const candidate = parts[i].trim();
        if (normalizePhoneNumber(candidate) || (candidate.replace(/\D/g, "").length >= 9 && !/[a-zA-Z]/.test(candidate))) {
          name = parts.slice(0, i).join(", ").trim();
          rawPhone = candidate;
          return;
        }
      }
      name = parts[0].trim();
      rawPhone = parts[1].trim();
    };

    if (trimmed.includes("|")) {
      extractFromParts(trimmed.split("|").map((p) => p.trim()));
    } else if (trimmed.includes("\t")) {
      extractFromParts(trimmed.split("\t").map((p) => p.trim()));
    } else if (trimmed.includes(";")) {
      extractFromParts(trimmed.split(";").map((p) => p.trim()));
    } else if (trimmed.includes(" - ")) {
      const parts = trimmed.split(" - ");
      name = parts[0].trim();
      rawPhone = parts.slice(1).join(" - ").trim();
    } else if (trimmed.includes(",")) {
      extractFromParts(trimmed.split(",").map((p) => p.trim()));
    } else {
      const match = trimmed.match(/^(.*?)\s+((?:\+?62|0?8)[\d\s\-().]{7,18})$/);
      if (match) {
        name = match[1].trim();
        rawPhone = match[2].trim();
      } else {
        name = trimmed;
      }
    }

    if (name) {
      const norm = normalizePhoneNumber(rawPhone);
      results.push({
        name,
        rawPhone,
        normalizedPhone: norm || null,
      });
    }
  }

  return results;
}

interface GuestManagementModuleProps {
  guests: GuestData[];
  settings: WeddingSettingsData;
  onGuestsChange: (updated: GuestData[]) => void;
  onSettingsChange?: (updated: WeddingSettingsData) => void;
  currentUser?: {
    username: string;
    role: "admin" | "parent" | "groom";
    displayName: string;
    guestScope: string;
    waTemplate?: string;
  };
}

export function GuestManagementModule({
  guests,
  settings,
  onGuestsChange,
  onSettingsChange,
  currentUser,
}: GuestManagementModuleProps) {
  const isParent = currentUser?.role === "parent";
  const isGroom = currentUser?.role === "groom";
  const effectiveScope = isParent ? currentUser?.guestScope || "bride_parent" : undefined;

  const [template, setTemplate] = useState<string>(() => {
    if (isParent || isGroom) {
      return currentUser?.waTemplate || getDefaultWaTemplate(currentUser?.role, undefined, currentUser?.guestScope);
    }
    return currentUser?.waTemplate || settings.waMessageTemplate || DEFAULT_COUPLE_WA_TEMPLATE;
  });

  const [isTemplateCardOpen, setIsTemplateCardOpen] = useState(false);
  const [isSavingTemplate, setIsSavingTemplate] = useState(false);

  const [scopeFilter, setScopeFilter] = useState<"all" | "couple" | "bride_parent" | "groom_parent" | "groom">("all");
  const [newOwnerScope, setNewOwnerScope] = useState<"couple" | "bride_parent" | "groom_parent" | "groom">(
    isParent ? (effectiveScope as any) || "bride_parent" : "couple"
  );
  const [inviteFormat, setInviteFormat] = useState<"couple" | "bride_parent" | "groom_parent" | "groom">(
    isParent ? (effectiveScope as any) || "bride_parent" : "couple"
  );

  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newCategory, setNewCategory] = useState("Reguler");
  const [isAddingSingle, setIsAddingSingle] = useState(false);
  const [isSavingGuest, setIsSavingGuest] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "unsent" | "sent" | "no_phone">("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [selectedGuestIds, setSelectedGuestIds] = useState<Set<number>>(new Set());
  const [isBulkOperating, setIsBulkOperating] = useState(false);

  const [guestToDelete, setGuestToDelete] = useState<GuestData | null>(null);
  const [isDeletingSingle, setIsDeletingSingle] = useState(false);
  const [isConfirmingBulkDelete, setIsConfirmingBulkDelete] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [validationResult, setValidationResult] = useState<GuestValidationResult | null>(null);
  const [isStagingModalOpen, setIsStagingModalOpen] = useState(false);
  const [isImportingValid, setIsImportingValid] = useState(false);

  const [isBulkTextModalOpen, setIsBulkTextModalOpen] = useState(false);

  const [isQueueModalOpen, setIsQueueModalOpen] = useState(false);
  const [queueList, setQueueList] = useState<GuestData[]>([]);
  const [currentQueueIndex, setCurrentQueueIndex] = useState(0);
  const [cooldownRemaining, setCooldownRemaining] = useState(0);
  const [isQueueSending, setIsQueueSending] = useState(false);
  const [queueError, setQueueError] = useState<string | null>(null);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 250);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  useEffect(() => {
    if (cooldownRemaining <= 0) return;
    const timer = setTimeout(() => {
      setCooldownRemaining((c) => Math.max(0, c - 1));
    }, 1000);
    return () => clearTimeout(timer);
  }, [cooldownRemaining]);

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const g of guests) {
      if (g.category) set.add(g.category);
    }
    return Array.from(set);
  }, [guests]);

  const filteredGuests = useMemo(() => {
    return guests.filter((g) => {
      if (isParent) {
        if (effectiveScope === "groom_parent") {
          if ((g.ownerScope || "couple") !== "groom_parent") return false;
        } else {
          const set = new Set(["bride_parent", "parent"]);
          if (!set.has(g.ownerScope || "couple")) return false;
        }
      } else if (!isGroom && scopeFilter !== "all") {
        const matchSet = new Set(scopeFilter === "bride_parent" ? ["bride_parent", "parent"] : [scopeFilter]);
        if (!matchSet.has(g.ownerScope || "couple")) return false;
      }

      if (statusFilter === "unsent" && (g.waSentStatus || !g.whatsappNumber)) return false;
      if (statusFilter === "sent" && !g.waSentStatus) return false;
      if (statusFilter === "no_phone" && g.whatsappNumber) return false;

      if (categoryFilter !== "all" && g.category !== categoryFilter) return false;

      if (debouncedSearch.trim()) {
        const q = debouncedSearch.toLowerCase().trim();
        const matchName = g.name.toLowerCase().includes(q);
        const matchPhone = g.whatsappNumber ? g.whatsappNumber.includes(q) : false;
        if (!matchName && !matchPhone) return false;
      }

      return true;
    });
  }, [guests, statusFilter, categoryFilter, debouncedSearch, scopeFilter, isParent, isGroom, effectiveScope]);

  const handleSaveTemplate = async () => {
    setIsSavingTemplate(true);
    try {
      if (isParent || isGroom) {
        const res = await fetch("/api/admin/profile/wa-template", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ waTemplate: template }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.error || "Gagal menyimpan template");
        toast.success(
          isGroom
            ? "Template pesan WhatsApp Pihak Pria berhasil disimpan."
            : "Template pesan WhatsApp Orang Tua berhasil disimpan."
        );
      } else {
        const res = await fetch("/api/admin/settings", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ waMessageTemplate: template }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.error || "Gagal menyimpan template");
        if (onSettingsChange) {
          onSettingsChange({ ...settings, waMessageTemplate: template });
        }
        toast.success("Template pesan WhatsApp berhasil disimpan.");
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Gagal menyimpan template.");
    } finally {
      setIsSavingTemplate(false);
    }
  };

  const handleResetTemplate = () => {
    const defaultTpl = getDefaultWaTemplate(currentUser?.role, undefined, currentUser?.guestScope);
    setTemplate(defaultTpl);
    toast.success("Template dikembalikan ke format standar.");
  };

  const baseUrl =
    typeof window !== "undefined"
      ? window.location.origin
      : "https://www.fauzansinta.my.id";

  const renderMessageForGuest = (
    guestName: string,
    guestToken?: string | null,
    guestScope?: string | null
  ) => {
    const isAdmin = !isParent && !isGroom;
    const normalizedGuestScope = guestScope?.trim() || null;
    const effectiveTemplate = isAdmin
      ? normalizedGuestScope === "bride_parent"
        ? DEFAULT_BRIDE_PARENT_WA_TEMPLATE
        : normalizedGuestScope === "groom_parent"
        ? DEFAULT_GROOM_PARENT_WA_TEMPLATE
        : template
      : template;
    return renderWaMessage({
      template: effectiveTemplate,
      guestName,
      guestToken,
      baseUrl,
      groomName: settings.groomName,
      brideName: settings.brideName,
      weddingDateIso: settings.weddingDateIso,
      venueName: settings.venueName,
      venueAddress: settings.venueAddress,
      displayName: currentUser?.displayName,
      role: currentUser?.role,
      guestScope: isAdmin ? normalizedGuestScope : currentUser?.guestScope,
    });
  };

  const [pendingConflict, setPendingConflict] = useState<{
    title: string;
    message: string;
    details: string[];
    confirmLabel: string;
    onConfirm: () => Promise<void>;
  } | null>(null);
  const [isResolvingConflict, setIsResolvingConflict] = useState(false);

  const submitCreateGuest = async (force: boolean) => {
    const cleanName = newName.trim();
    if (!cleanName || cleanName.length < 2) {
      toast.error("Nama tamu wajib diisi (minimal 2 karakter).");
      return;
    }

    let formattedPhone: string | null = null;
    if (newPhone.trim()) {
      formattedPhone = normalizePhoneNumber(newPhone);
      if (!formattedPhone) {
        toast.error("Nomor WhatsApp tidak valid (harus 10-15 digit angka).");
        return;
      }
    }

    setIsSavingGuest(true);
    try {
      const res = await fetch("/api/admin/guests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          whatsappNumber: formattedPhone,
          category: newCategory.trim() || "Reguler",
          ownerScope: isParent ? effectiveScope : isGroom ? "groom" : newOwnerScope,
          force,
        }),
      });

      const data = await res.json();
      if (res.status === 409 && data?.code === "DUPLICATE_CROSS_SCOPE") {
        const conflicts: Array<{ name?: string; scopeLabel?: string; matchedBy?: string[] }> =
          Array.isArray(data.conflicts) ? data.conflicts : [];
        setPendingConflict({
          title: "Data tamu sudah terdaftar di role lain",
          message:
            data.error ||
            "Nama atau nomor HP tamu ini sudah terdaftar di role lain. Pindahkan data ke role yang dipilih?",
          details: conflicts.map((c) => {
            const basis = (c.matchedBy || [])
              .map((m) => (m === "phone" ? "nomor HP" : "nama"))
              .join(" & ");
            return `${c.name || cleanName} — terdaftar di ${c.scopeLabel || "role lain"}${basis ? ` (cocok: ${basis})` : ""}`;
          }),
          confirmLabel: "Pindahkan & Tautkan Ulang",
          onConfirm: () => submitCreateGuest(true),
        });
        return;
      }
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal menambahkan tamu.");
      }

      const createdGuest: GuestData = data.data;
      onGuestsChange([createdGuest, ...guests]);
      setNewName("");
      setNewPhone("");
      setIsAddingSingle(false);
      toast.success(`Tamu "${createdGuest.name}" berhasil ditambahkan.`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Gagal menambahkan tamu.");
    } finally {
      setIsSavingGuest(false);
    }
  };

  const handleCreateGuest = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitCreateGuest(false);
  };

  const handleSendWhatsApp = async (guest: GuestData) => {
    if (!guest.whatsappNumber) {
      toast.error(`Tamu "${guest.name}" tidak memiliki nomor WhatsApp.`);
      return;
    }

    const phone = normalizePhoneNumber(guest.whatsappNumber) || guest.whatsappNumber;

    try {
      const slug = guest.slugQuery || formatGuestSlug(guest.name);
      const message = renderMessageForGuest(guest.name, slug, guest.ownerScope);
      const isMobile =
        typeof navigator !== "undefined" &&
        /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      const waUrl = isMobile
        ? `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`
        : `https://web.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;

      window.open(waUrl, "undangan_wa_sender");

      const nowIso = new Date().toISOString();
      const res = await fetch("/api/admin/guests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: guest.id,
          waSentStatus: true,
          waSentAt: nowIso,
        }),
      });
      if (!res.ok) {
        let msg = "Gagal menyimpan status pengiriman.";
        try {
          const errData = await res.json();
          if (errData?.error) msg = errData.error;
        } catch {}
        toast.error(`Status "${guest.name}" gagal disimpan: ${msg}`);
        return;
      }
      onGuestsChange(
        guests.map((g) =>
          g.id === guest.id ? { ...g, slugQuery: slug, waSentStatus: true, waSentAt: nowIso } : g
        )
      );
      toast.success(`Pesan WhatsApp untuk ${guest.name} dibuka.`);
    } catch {
      toast.error("Gagal membuka tautan WhatsApp.");
    }
  };

  const handleCopyLink = async (guest: GuestData) => {
    const slug = guest.slugQuery || formatGuestSlug(guest.name);
    const link = slug ? `${baseUrl}/?kpd=${slug}` : baseUrl;

    try {
      await navigator.clipboard.writeText(link);
      setCopiedId(guest.id);
      toast.success(`Tautan undangan untuk "${guest.name}" disalin.`);
      setTimeout(() => setCopiedId((c) => (c === guest.id ? null : c)), 2000);
    } catch {
      toast.error("Gagal menyalin tautan.");
    }
  };

  const handleToggleSentStatus = async (guest: GuestData) => {
    const nextStatus = !guest.waSentStatus;
    const nowIso = nextStatus ? new Date().toISOString() : null;
    try {
      const res = await fetch("/api/admin/guests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: guest.id,
          waSentStatus: nextStatus,
          waSentAt: nowIso,
        }),
      });
      if (!res.ok) throw new Error("Gagal mengubah status");
      onGuestsChange(
        guests.map((g) =>
          g.id === guest.id ? { ...g, waSentStatus: nextStatus, waSentAt: nowIso } : g
        )
      );
      toast.success(
        nextStatus
          ? `Status "${guest.name}" ditandai Terkirim.`
          : `Status "${guest.name}" ditandai Belum dikirim.`
      );
    } catch {
      toast.error("Gagal memperbarui status pengiriman.");
    }
  };

  const confirmDeleteSingle = async () => {
    if (!guestToDelete) return;
    setIsDeletingSingle(true);
    try {
      const res = await fetch("/api/admin/guests", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: [guestToDelete.id] }),
      });
      if (!res.ok) throw new Error("Gagal menghapus data tamu");
      onGuestsChange(guests.filter((g) => g.id !== guestToDelete.id));
      setSelectedGuestIds((prev) => {
        const next = new Set(prev);
        next.delete(guestToDelete.id);
        return next;
      });
      toast.success(`Tamu "${guestToDelete.name}" berhasil dihapus.`);
      setGuestToDelete(null);
    } catch {
      toast.error("Gagal menghapus data tamu.");
    } finally {
      setIsDeletingSingle(false);
    }
  };

  const handleToggleSelect = (id: number) => {
    setSelectedGuestIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleToggleSelectAll = () => {
    const allFilteredIds = filteredGuests.map((g) => g.id);
    const isAllSelected = allFilteredIds.length > 0 && allFilteredIds.every((id) => selectedGuestIds.has(id));

    setSelectedGuestIds((prev) => {
      const next = new Set(prev);
      if (isAllSelected) {
        for (const id of allFilteredIds) next.delete(id);
      } else {
        for (const id of allFilteredIds) next.add(id);
      }
      return next;
    });
  };

  const handleStartQueueSelected = () => {
    const selected = guests.filter((g) => selectedGuestIds.has(g.id));
    const withPhone = selected.filter((g) => g.whatsappNumber);
    if (withPhone.length === 0) {
      toast.error("Tamu terpilih tidak memiliki nomor WhatsApp.");
      return;
    }
    setQueueList(withPhone);
    setCurrentQueueIndex(0);
    setCooldownRemaining(0);
    setQueueError(null);
    setIsQueueModalOpen(true);
  };

  const handleStartQueueUnsent = () => {
    if (guests.length === 0) {
      toast.error("Daftar tamu masih kosong. Tambahkan tamu terlebih dahulu.");
      return;
    }
    const unsent = guests.filter((g) => !g.waSentStatus && g.whatsappNumber);
    if (unsent.length === 0) {
      toast.error("Semua tamu yang memiliki nomor WhatsApp sudah terkirim.");
      return;
    }
    setQueueList(unsent);
    setCurrentQueueIndex(0);
    setCooldownRemaining(0);
    setQueueError(null);
    setIsQueueModalOpen(true);
  };

  const handleQueueSendCurrent = async () => {
    if (cooldownRemaining > 0 || isQueueSending) return;
    const currentGuest = queueList[currentQueueIndex];
    if (!currentGuest) return;

    setIsQueueSending(true);
    try {
      const slug = currentGuest.slugQuery || formatGuestSlug(currentGuest.name);
      const message = renderMessageForGuest(currentGuest.name, slug, currentGuest.ownerScope);
      const phone = normalizePhoneNumber(currentGuest.whatsappNumber) || currentGuest.whatsappNumber;
      const isMobile =
        typeof navigator !== "undefined" &&
        /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
      const waUrl = isMobile
        ? `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`
        : `https://web.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;

      window.open(waUrl, "undangan_wa_sender");

      const nowIso = new Date().toISOString();
      const res = await fetch("/api/admin/guests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: currentGuest.id,
          waSentStatus: true,
          waSentAt: nowIso,
        }),
      });

      if (!res.ok) {
        let msg = "Gagal menyimpan status pengiriman.";
        try {
          const errData = await res.json();
          if (errData?.error) msg = errData.error;
        } catch {}
        toast.error(
          `Status "${currentGuest.name}" gagal disimpan (${msg}). Gunakan tombol coba ulang.`
        );
        setQueueError(`Status "${currentGuest.name}" gagal disimpan. Coba ulang kirim status.`);
        return;
      }

      onGuestsChange(
        guests.map((g) =>
          g.id === currentGuest.id ? { ...g, slugQuery: slug, waSentStatus: true, waSentAt: nowIso } : g
        )
      );

      setQueueError(null);
      toast.success(`Pesan untuk ${currentGuest.name} dibuka.`);

      if (currentQueueIndex + 1 < queueList.length) {
        setCurrentQueueIndex((i) => i + 1);
        setCooldownRemaining(3);
      } else {
        toast.success("Seluruh antrean pengiriman WhatsApp telah selesai.");
        setIsQueueModalOpen(false);
      }
    } catch {
      toast.error("Gagal mengirim pesan pada antrean. Gunakan tombol coba ulang.");
      setQueueError("Gagal membuka tautan WhatsApp. Gunakan tombol coba ulang.");
    } finally {
      setIsQueueSending(false);
    }
  };

  const handleQueueSkipCurrent = () => {
    setQueueError(null);
    if (currentQueueIndex + 1 < queueList.length) {
      setCurrentQueueIndex((i) => i + 1);
      setCooldownRemaining(1);
    } else {
      setIsQueueModalOpen(false);
    }
  };

  const handleBulkMarkSent = async (status: boolean) => {
    const ids = Array.from(selectedGuestIds);
    if (ids.length === 0) return;

    setIsBulkOperating(true);
    const nowIso = status ? new Date().toISOString() : null;
    try {
      const res = await fetch("/api/admin/guests", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids, waSentStatus: status, waSentAt: nowIso }),
      });
      if (!res.ok) throw new Error("Gagal memperbarui status");

      const idSet = new Set(ids);
      onGuestsChange(
        guests.map((g) => (idSet.has(g.id) ? { ...g, waSentStatus: status, waSentAt: nowIso } : g))
      );
      toast.success(
        status
          ? `${ids.length} tamu ditandai Terkirim.`
          : `Status ${ids.length} tamu dikembalikan ke Belum dikirim.`
      );
    } catch {
      toast.error("Gagal memperbarui status pengiriman massal.");
    } finally {
      setIsBulkOperating(false);
    }
  };

  const confirmBulkDelete = async () => {
    const ids = Array.from(selectedGuestIds);
    if (ids.length === 0) return;

    setIsBulkOperating(true);
    try {
      const res = await fetch("/api/admin/guests", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      if (!res.ok) throw new Error("Gagal menghapus tamu");

      const idSet = new Set(ids);
      onGuestsChange(guests.filter((g) => !idSet.has(g.id)));
      setSelectedGuestIds(new Set());
      setIsConfirmingBulkDelete(false);
      toast.success(`${ids.length} tamu berhasil dihapus dari daftar.`);
    } catch {
      toast.error("Gagal menghapus tamu terpilih.");
    } finally {
      setIsBulkOperating(false);
    }
  };

  const handleBulkCopyLinks = async () => {
    const selected = guests.filter((g) => selectedGuestIds.has(g.id));
    if (selected.length === 0) return;

    const lines = selected.map((g) => {
      const link = g.slugQuery ? `${baseUrl}/?kpd=${g.slugQuery}` : baseUrl;
      return `${g.name}: ${link}`;
    });

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      toast.success(`${selected.length} tautan undangan berhasil disalin.`);
    } catch {
      toast.error("Gagal menyalin tautan.");
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Ukuran berkas maksimal 5 MB.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const buffer = event.target?.result;
        if (!(buffer instanceof ArrayBuffer)) {
          toast.error("Gagal membaca isi berkas.");
          return;
        }

        const rawJson = parseSpreadsheetBuffer(buffer, file.name, file.type);

        if (rawJson.length === 0) {
          toast.error("Berkas spreadsheet kosong atau tidak berisi data tamu.");
          return;
        }

        if (rawJson.length > 2000) {
          toast.error("Maksimal 2.000 baris per impor. Pecah berkas menjadi beberapa bagian.");
          return;
        }

        const result = validateGuestImport(rawJson, guests);
        setValidationResult(result);
        setIsStagingModalOpen(true);
      } catch {
        toast.error("Gagal membaca berkas Excel/CSV. Periksa kembali format file.");
      }
    };
    reader.readAsArrayBuffer(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const finalizeImportSuccess = async (data: any, fallbackCount: number, withPhone: number, noPhone: number) => {
    const guestsRes = await fetch("/api/admin/guests", { cache: "no-store" });
    const guestsData = await guestsRes.json();
    if (guestsData.success) {
      onGuestsChange(guestsData.data);
    }
    const importedCount = Number(data.count ?? fallbackCount);
    const withPhoneCount = Number(data.withPhone ?? withPhone);
    const noPhoneCount = Number(data.noPhone ?? noPhone);
    if (noPhoneCount > 0) {
      toast.success(`${importedCount} tamu diimpor (${withPhoneCount} dengan nomor WA, ${noPhoneCount} tanpa nomor WA).`);
    } else {
      toast.success(`${importedCount} tamu berhasil diimpor beserta nomor WhatsApp.`);
    }
  };

  const submitImportBatch = async (
    payloadGuests: any[],
    targetScope: string,
    force: boolean,
    fallback: { count: number; withPhone: number; noPhone: number },
    onDone?: () => void
  ) => {
    const res = await fetch("/api/admin/guests/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        guests: payloadGuests,
        ownerScope: targetScope,
        force,
      }),
    });
    const data = await res.json();
    if (res.status === 409 && data?.code === "DUPLICATE_CROSS_SCOPE") {
      const duplicates: Array<{
        rowNumber?: number;
        name?: string;
        conflictScopeLabel?: string;
        matchedBy?: string[];
      }> = Array.isArray(data.duplicates)
        ? data.duplicates
        : Array.isArray(data.conflicts)
        ? data.conflicts
        : [];
      setPendingConflict({
        title: "Sebagian data sudah terdaftar di role lain",
        message:
          data.error ||
          "Beberapa baris sudah terdaftar di role lain. Pindahkan data tersebut ke role yang dipilih?",
        details: duplicates.slice(0, 12).map((d) => {
          const basis = (d.matchedBy || [])
            .map((m) => (m === "phone" ? "nomor HP" : "nama"))
            .join(" & ");
          return `Baris ${d.rowNumber ?? "-"}: ${d.name || "-"} — terdaftar di ${d.conflictScopeLabel || "role lain"}${basis ? ` (cocok: ${basis})` : ""}`;
        }),
        confirmLabel: "Pindahkan & impor",
        onConfirm: () => submitImportBatch(payloadGuests, targetScope, true, fallback, onDone),
      });
      return;
    }
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Gagal mengimpor data tamu.");
    }
    await finalizeImportSuccess(data, fallback.count, fallback.withPhone, fallback.noPhone);
    onDone?.();
  };

  const confirmImportValidGuests = async () => {
    if (!validationResult || validationResult.validGuests.length === 0) return;

    setIsImportingValid(true);
    try {
      const targetScope = isParent ? effectiveScope || "bride_parent" : isGroom ? "groom" : inviteFormat;
      await submitImportBatch(
        validationResult.validGuests,
        targetScope,
        false,
        {
          count: validationResult.validGuests.length,
          withPhone: validationResult.withPhoneCount,
          noPhone: validationResult.withoutPhoneCount,
        },
        () => {
          setIsStagingModalOpen(false);
          setValidationResult(null);
        }
      );
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Gagal mengimpor tamu.");
    } finally {
      setIsImportingValid(false);
    }
  };

  const handleImportBulkLines = async (rawText: string, category: string) => {
    const parsed = parseBulkGuestLines(rawText);
    if (parsed.length === 0) {
      toast.error("Tidak ada baris yang valid.");
      return;
    }

    const payloadGuests = parsed.map((item, idx) => ({
      rowNumber: idx + 1,
      name: item.name,
      whatsappNumber: item.normalizedPhone,
      category: category.trim() || "Reguler",
    }));
    const withPhone = payloadGuests.filter((g) => Boolean(g.whatsappNumber)).length;
    const noPhone = payloadGuests.length - withPhone;

    try {
      await submitImportBatch(
        payloadGuests,
        isParent ? effectiveScope || "bride_parent" : isGroom ? "groom" : newOwnerScope,
        false,
        { count: payloadGuests.length, withPhone, noPhone }
      );
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Gagal menambahkan tamu.");
    }
  };

  return (
    <div className="space-y-6">
      {/* WhatsApp Message Template Card */}
      <Card className="border-slate-200/80 shadow-xs overflow-hidden">
        <div
          className="p-4 sm:p-5 flex items-center justify-between cursor-pointer hover:bg-slate-50/70 transition-colors"
          onClick={() => setIsTemplateCardOpen(!isTemplateCardOpen)}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 shrink-0">
              <MessageSquare className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-sm font-bold text-slate-900 leading-tight">
                  Template Pesan WhatsApp
                </h3>
                <Badge
                  variant="outline"
                  className={`text-[10px] ${
                    isParent
                      ? "bg-amber-50 text-amber-800 border-amber-300"
                      : "bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  {isParent ? "Format Khusus Orang Tua" : isGroom ? "Format Pihak Pria" : "Format Mempelai"}
                </Badge>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                {isTemplateCardOpen
                  ? "Sesuaikan susunan kata dan tautan personal sebelum dikirim ke tamu"
                  : "Klik untuk melihat atau menyesuaikan teks pesan undangan WhatsApp"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-8 px-2 text-slate-500"
              onClick={(e) => {
                e.stopPropagation();
                setIsTemplateCardOpen(!isTemplateCardOpen);
              }}
            >
              {isTemplateCardOpen ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        {isTemplateCardOpen && (
          <div className="border-t border-slate-200/80 p-4 sm:p-5 bg-slate-50/50 space-y-3.5 animate-in fade-in duration-150">
            <div>
              <div className="flex items-center justify-between mb-1.5 flex-wrap gap-2">
                <Label htmlFor="templateText" className="text-xs font-semibold text-slate-700">
                  Isi Pesan WhatsApp
                </Label>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500 flex-wrap">
                  <span>Variabel:</span>
                  <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-700 font-mono text-[10px]">
                    {"{nama_tamu}"}
                  </code>
                  <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-700 font-mono text-[10px]">
                    {"{link_undangan}"}
                  </code>
                  <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-700 font-mono text-[10px]">
                    {"{nama_mempelai}"}
                  </code>
                  <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-700 font-mono text-[10px]">
                    {"{tanggal_acara}"}
                  </code>
                  <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-700 font-mono text-[10px]">
                    {"{lokasi_acara}"}
                  </code>
                  <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-700 font-mono text-[10px]">
                    {"{pengirim}"}
                  </code>
                </div>
              </div>

              <Textarea
                id="templateText"
                rows={9}
                value={template}
                onChange={(e) => setTemplate(e.target.value)}
                className="font-mono text-xs leading-relaxed bg-white border-slate-200 text-slate-800"
                placeholder="Tuliskan format pesan undangan WhatsApp..."
              />
            </div>

            <div className="flex items-center justify-between flex-wrap gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleResetTemplate}
                className="text-xs h-8 text-slate-600"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Format Standar</span>
              </Button>

              <Button
                type="button"
                size="sm"
                onClick={handleSaveTemplate}
                disabled={isSavingTemplate}
                className="bg-[#6B1222] hover:bg-[#520D1A] text-white font-semibold text-xs h-8"
              >
                <Save className="h-3.5 w-3.5" />
                <span>{isSavingTemplate ? "Menyimpan..." : "Simpan Template"}</span>
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Scope Filter for Admin */}
      {!isParent && !isGroom && (
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-xl w-fit flex-wrap">
          <button
            type="button"
            onClick={() => setScopeFilter("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              scopeFilter === "all"
                ? "bg-white text-slate-900 shadow-2xs font-semibold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Semua Tamu ({guests.length})
          </button>
          <button
            type="button"
            onClick={() => setScopeFilter("couple")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              scopeFilter === "couple"
                ? "bg-white text-[#6B1222] shadow-2xs font-semibold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Tamu Mempelai ({guests.filter((g) => (g.ownerScope || "couple") === "couple").length})
          </button>
          <button
            type="button"
            onClick={() => setScopeFilter("bride_parent")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              scopeFilter === "bride_parent"
                ? "bg-white text-amber-800 shadow-2xs font-semibold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Tamu Orang Tua Wanita ({guests.filter((g) => g.ownerScope === "bride_parent" || g.ownerScope === "parent").length})
          </button>
          <button
            type="button"
            onClick={() => setScopeFilter("groom_parent")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              scopeFilter === "groom_parent"
                ? "bg-white text-amber-800 shadow-2xs font-semibold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Tamu Orang Tua Laki-Laki ({guests.filter((g) => g.ownerScope === "groom_parent").length})
          </button>
          <button
            type="button"
            onClick={() => setScopeFilter("groom")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              scopeFilter === "groom"
                ? "bg-white text-sky-800 shadow-2xs font-semibold"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Tamu Pihak Pria ({guests.filter((g) => g.ownerScope === "groom").length})
          </button>
        </div>
      )}

      <Card className="border-slate-200/80 shadow-xs">
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base sm:text-lg font-bold text-slate-900">
                {isParent ? "Daftar Tamu Keluarga Saya" : isGroom ? "Daftar Tamu Pihak Pria" : "Daftar Tamu Undangan"} ({filteredGuests.length} Tamu)
              </CardTitle>
              <CardDescription className="mt-0.5">
                {isParent
                  ? "Kelola kontak tamu keluarga, kirim undangan personal WhatsApp, dan pantau status pengiriman."
                  : isGroom
                  ? "Kelola kontak tamu pihak pria, kirim undangan personal WhatsApp, dan pantau status pengiriman."
                  : "Kelola kontak penerima, status pengiriman pesan, dan tautan undangan personal."}
              </CardDescription>
            </div>

            <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setIsAddingSingle(!isAddingSingle)}
              >
                <Plus className="h-4 w-4" />
                <span>Tambah tamu</span>
              </Button>

              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setIsBulkTextModalOpen(true)}
              >
                <UserPlus className="h-4 w-4" />
                <span>Tambah massal</span>
              </Button>

              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                title="Unggah berkas Excel atau CSV"
              >
                <Upload className="h-4 w-4" />
                <span>Impor CSV / Excel</span>
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileUpload}
                className="hidden"
              />

              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => exportGuestsToExcel(filteredGuests, baseUrl)}
                title="Unduh seluruh daftar tamu ke file Excel"
              >
                <Download className="h-4 w-4" />
                <span>Ekspor</span>
              </Button>

              <Button
                type="button"
                size="sm"
                onClick={handleStartQueueUnsent}
                className="bg-[#6B1222] hover:bg-[#520D1A] font-semibold text-white"
                title="Mulai antrean pengiriman WhatsApp untuk tamu yang belum terkirim"
              >
                <Send className="h-4 w-4" />
                <span>Kirim WA belum terkirim</span>
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {isAddingSingle && (
            <form
              onSubmit={handleCreateGuest}
              className="p-4 rounded-xl border border-slate-300 bg-slate-50/50 space-y-3.5 animate-in fade-in duration-150"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Tambah Tamu Baru
                </h4>
                <button
                  type="button"
                  onClick={() => setIsAddingSingle(false)}
                  className="text-xs text-slate-400 hover:text-slate-700"
                >
                  Tutup
                </button>
              </div>

              <div className={`grid grid-cols-1 ${!isParent && !isGroom ? "sm:grid-cols-4" : "sm:grid-cols-3"} gap-3`}>
                <div>
                  <Label htmlFor="singleName">Nama tamu *</Label>
                  <Input
                    id="singleName"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Bpk. H. Budi Santoso"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="singlePhone">Nomor WhatsApp (opsional)</Label>
                  <Input
                    id="singlePhone"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="081234567890"
                  />
                </div>

                <div>
                  <Label htmlFor="singleCategory">Kategori</Label>
                  <Input
                    id="singleCategory"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    placeholder="Keluarga / Rekan / VIP"
                  />
                </div>

                {!isParent && !isGroom && (
                  <div>
                    <Label htmlFor="singleOwnerScope">Lingkup Tamu</Label>
                    <select
                      id="singleOwnerScope"
                      value={newOwnerScope}
                      onChange={(e) => setNewOwnerScope(e.target.value as "couple" | "bride_parent" | "groom_parent" | "groom")}
                      className="w-full h-10 px-3 rounded-lg border border-slate-200 bg-white text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-[#6B1222]"
                    >
                      <option value="couple">Tamu Mempelai</option>
                      <option value="bride_parent">Tamu Orang Tua Wanita</option>
                      <option value="groom_parent">Tamu Orang Tua Laki-Laki</option>
                      <option value="groom">Tamu Pihak Pria</option>
                    </select>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsAddingSingle(false)}
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  isLoading={isSavingGuest}
                  className="bg-[#6B1222] hover:bg-[#520D1A] text-white"
                >
                  Simpan tamu
                </Button>
              </div>
            </form>
          )}

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 pointer-events-none" />
              <Input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama atau nomor WA..."
                className="pl-9 h-10 text-xs"
              />
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs">
                {(
                  [
                    { id: "all", label: "Semua" },
                    { id: "unsent", label: "Belum dikirim" },
                    { id: "sent", label: "Terkirim" },
                    { id: "no_phone", label: "Tanpa WA" },
                  ] as const
                ).map((pill) => (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setStatusFilter(pill.id)}
                    className={`px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                      statusFilter === pill.id
                        ? "bg-white text-slate-900 shadow-xs font-semibold"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>

              {categories.length > 0 && (
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 outline-none focus:border-[#6B1222]"
                >
                  <option value="all">Semua Kategori</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {guests.length === 0 ? (
            <div className="text-center py-12 px-4 text-slate-500 text-xs bg-slate-50 rounded-xl border border-dashed border-slate-200">
              Belum ada data tamu undangan yang tersimpan. Klik tombol &apos;Tambah tamu&apos; di atas untuk mulai memasukkan nama tamu.
            </div>
          ) : filteredGuests.length === 0 ? (
            <div className="text-center py-12 px-4 text-slate-500 text-xs bg-slate-50 rounded-xl border border-dashed border-slate-200">
              Tidak ada data tamu yang cocok dengan filter atau pencarian.
            </div>
          ) : (
            <>
              <GuestTableDesktop
                guests={filteredGuests}
                selectedIds={selectedGuestIds}
                onToggleSelect={handleToggleSelect}
                onToggleSelectAll={handleToggleSelectAll}
                onSendWhatsApp={handleSendWhatsApp}
                onCopyLink={handleCopyLink}
                onToggleSentStatus={handleToggleSentStatus}
                onDeleteGuest={(g) => setGuestToDelete(g)}
                copiedId={copiedId}
                baseUrl={baseUrl}
                showOwnerBadge={!isParent}
              />

              <GuestCardMobile
                guests={filteredGuests}
                selectedIds={selectedGuestIds}
                onToggleSelect={handleToggleSelect}
                onSendWhatsApp={handleSendWhatsApp}
                onCopyLink={handleCopyLink}
                onToggleSentStatus={handleToggleSentStatus}
                onDeleteGuest={(g) => setGuestToDelete(g)}
                copiedId={copiedId}
                baseUrl={baseUrl}
                showOwnerBadge={!isParent}
              />
            </>
          )}
        </CardContent>
      </Card>

      <GuestBulkActionBar
        selectedCount={selectedGuestIds.size}
        onSendQueue={handleStartQueueSelected}
        onMarkSent={handleBulkMarkSent}
        onCopyLinks={handleBulkCopyLinks}
        onDeleteSelected={() => setIsConfirmingBulkDelete(true)}
        onClearSelection={() => setSelectedGuestIds(new Set())}
        isOperating={isBulkOperating}
      />

      <GuestQueueModal
        isOpen={isQueueModalOpen}
        onClose={() => setIsQueueModalOpen(false)}
        queueList={queueList}
        currentIndex={currentQueueIndex}
        cooldownRemaining={cooldownRemaining}
        isSending={isQueueSending}
        errorMessage={queueError}
        onRetry={() => {
          setQueueError(null);
          void handleQueueSendCurrent();
        }}
        onSendCurrent={handleQueueSendCurrent}
        onSkipCurrent={handleQueueSkipCurrent}
        renderMessage={renderMessageForGuest}
      />

      <GuestImportModal
        isOpen={isStagingModalOpen}
        onClose={() => setIsStagingModalOpen(false)}
        result={validationResult}
        onConfirmImport={confirmImportValidGuests}
        isImporting={isImportingValid}
        inviteFormat={inviteFormat}
        onInviteFormatChange={setInviteFormat}
        formatLocked={isParent || isGroom}
      />

      <GuestBulkTextModal
        isOpen={isBulkTextModalOpen}
        onClose={() => setIsBulkTextModalOpen(false)}
        onImportLines={handleImportBulkLines}
      />

      <AlertDialog open={Boolean(guestToDelete)} onOpenChange={(open) => !open && setGuestToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus data tamu?</AlertDialogTitle>
            <AlertDialogDescription>
              Tamu <strong>{guestToDelete?.name}</strong> akan dihapus permanen dari daftar undangan. Tautan undangan personal terkait tidak dapat diakses lagi.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeletingSingle}>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteSingle}
              disabled={isDeletingSingle}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              {isDeletingSingle ? "Menghapus..." : "Hapus tamu"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={Boolean(pendingConflict)} onOpenChange={(open) => !open && !isResolvingConflict && setPendingConflict(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{pendingConflict?.title || "Konfirmasi pemindahan data"}</AlertDialogTitle>
            <AlertDialogDescription>{pendingConflict?.message}</AlertDialogDescription>
          </AlertDialogHeader>
          {pendingConflict && pendingConflict.details.length > 0 && (
            <ul className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1 max-h-40 overflow-y-auto">
              {pendingConflict.details.map((line, idx) => (
                <li key={idx}>{line}</li>
              ))}
            </ul>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isResolvingConflict}>Batal</AlertDialogCancel>
            <AlertDialogAction
              disabled={isResolvingConflict}
              onClick={async (e) => {
                e.preventDefault();
                if (!pendingConflict) return;
                setIsResolvingConflict(true);
                try {
                  await pendingConflict.onConfirm();
                  setPendingConflict(null);
                } catch (err: unknown) {
                  toast.error(err instanceof Error ? err.message : "Gagal memproses data tamu.");
                } finally {
                  setIsResolvingConflict(false);
                }
              }}
              className="bg-[#6B1222] hover:bg-[#520D1A] text-white"
            >
              {isResolvingConflict ? "Memproses..." : pendingConflict?.confirmLabel || "Lanjutkan"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={isConfirmingBulkDelete} onOpenChange={setIsConfirmingBulkDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus {selectedGuestIds.size} tamu terpilih?</AlertDialogTitle>
            <AlertDialogDescription>
              Data seluruh tamu yang dipilih akan dihapus secara permanen dari daftar undangan. Tindakan ini tidak dapat dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isBulkOperating}>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmBulkDelete}
              disabled={isBulkOperating}
              className="bg-rose-600 hover:bg-rose-700 text-white"
            >
              {isBulkOperating ? "Menghapus..." : `Hapus ${selectedGuestIds.size} tamu`}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
