"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, AlertTriangle, Info } from "lucide-react";
import type { GuestValidationResult } from "@/lib/guestValidator";
import { formatPhoneDisplay } from "@/lib/phoneUtils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface GuestImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  result: GuestValidationResult | null;
  onConfirmImport: () => void;
  isImporting: boolean;
  inviteFormat: "couple" | "bride_parent" | "groom_parent" | "groom";
  onInviteFormatChange: (value: "couple" | "bride_parent" | "groom_parent" | "groom") => void;
  formatLocked?: boolean;
}

export function GuestImportModal({
  isOpen,
  onClose,
  result,
  onConfirmImport,
  isImporting,
  inviteFormat,
  onInviteFormatChange,
  formatLocked = false,
}: GuestImportModalProps) {
  const [activeTab, setActiveTab] = useState<"valid" | "invalid">("valid");

  useEffect(() => {
    if (!isOpen || !result) return;
    if (result.validGuests.length === 0 && result.invalidRows.length > 0) {
      setActiveTab("invalid");
    } else {
      setActiveTab("valid");
    }
  }, [isOpen, result]);

  if (!isOpen || !result) return null;

  const validCount = result.validGuests.length;
  const invalidCount = result.invalidRows.length;
  const { withPhoneCount, withoutPhoneCount, hasPhoneColumn, detectedPhoneColumn } = result;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="text-base font-bold text-slate-900">
            Hasil Validasi Berkas Impor
          </DialogTitle>
          <DialogDescription>
            Tinjau data tamu yang terbaca sebelum dimasukkan ke dalam daftar utama.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 my-2">
          <fieldset className="p-3 rounded-xl border border-slate-200 bg-slate-50/50">
            <legend className="text-xs font-semibold text-slate-700 px-1">
              Format Undangan
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-1" role="radiogroup" aria-label="Format undangan">
              <label
                className={`flex items-start gap-2.5 min-h-11 p-3 rounded-xl border transition-colors ${
                  formatLocked ? "cursor-not-allowed opacity-60" : "cursor-pointer"
                } ${
                  inviteFormat === "couple"
                    ? "border-[#6B1222] bg-[#6B1222]/5"
                    : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <input
                  type="radio"
                  name="invite-format"
                  value="couple"
                  checked={inviteFormat === "couple"}
                  disabled={formatLocked}
                  onChange={() => onInviteFormatChange("couple")}
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#6B1222] focus:ring-[#6B1222]"
                />
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-slate-900">Mempelai</span>
                  <span className="block text-[11px] text-slate-500 mt-0.5">
                    Pesan WA memakai &ldquo;pernikahan kami&rdquo;
                  </span>
                </span>
              </label>

              <label
                className={`flex items-start gap-2.5 min-h-11 p-3 rounded-xl border transition-colors ${
                  formatLocked ? "cursor-not-allowed opacity-60" : "cursor-pointer"
                } ${
                  inviteFormat !== "couple"
                    ? "border-[#6B1222] bg-[#6B1222]/5"
                    : "border-slate-200 bg-white hover:bg-slate-50"
                }`}
              >
                <input
                  type="radio"
                  name="invite-format"
                  value="bride_parent"
                  checked={inviteFormat !== "couple"}
                  disabled={formatLocked}
                  onChange={() => onInviteFormatChange("bride_parent")}
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#6B1222] focus:ring-[#6B1222]"
                />
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-slate-900">Orang Tua</span>
                  <span className="block text-[11px] text-slate-500 mt-0.5">
                    Pesan WA memakai &ldquo;pernikahan putra-putri kami&rdquo;
                  </span>
                </span>
              </label>
            </div>
          </fieldset>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setActiveTab("valid")}
              className={`min-h-11 p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                activeTab === "valid"
                  ? "border-emerald-500 bg-emerald-50/50"
                  : "border-slate-200 bg-white hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center gap-1.5 text-emerald-700 text-xs font-semibold">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>Data Valid ({validCount})</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                {withPhoneCount} dengan nomor WA, {withoutPhoneCount} tanpa nomor
              </p>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("invalid")}
              className={`min-h-11 p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                activeTab === "invalid"
                  ? "border-rose-500 bg-rose-50/50"
                  : "border-slate-200 bg-white hover:bg-slate-50"
              }`}
            >
              <div className="flex items-center gap-1.5 text-rose-700 text-xs font-semibold">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>Baris Tidak Valid ({invalidCount})</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">Dilewati karena format tidak sesuai</p>
            </button>
          </div>

          {validCount > 0 && (!hasPhoneColumn || withPhoneCount === 0) && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-[11px] leading-relaxed">
                {!hasPhoneColumn ? (
                  <span>
                    Kolom nomor HP/WhatsApp tidak ditemukan di berkas. Pastikan baris judul mencantumkan kolom seperti <strong>Nama</strong> dan <strong>No HP</strong> atau <strong>Nomor_WhatsApp</strong> jika ingin menyertakan nomor.
                  </span>
                ) : (
                  <span>
                    Kolom <strong>{detectedPhoneColumn}</strong> ditemukan, tetapi seluruh {validCount} baris memiliki nomor WhatsApp kosong.
                  </span>
                )}
              </div>
            </div>
          )}

          {validCount > 0 && withPhoneCount > 0 && withoutPhoneCount > 0 && (
            <div className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 flex items-center gap-2">
              <Info className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span>
                {withPhoneCount} tamu akan disimpan bersama nomor WhatsApp, dan {withoutPhoneCount} tamu tanpa nomor WhatsApp.
              </span>
            </div>
          )}

          <div className="max-h-64 overflow-y-auto rounded-xl border border-slate-200 p-2 space-y-1.5">
            {activeTab === "valid" ? (
              validCount === 0 ? (
                <div className="py-8 text-center text-xs text-slate-400 italic">
                  Tidak ada data tamu yang valid dalam berkas.
                </div>
              ) : (
                result.validGuests.map((g, i) => (
                  <div
                    key={i}
                    className="p-2.5 rounded-lg bg-slate-50 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-semibold text-slate-900">{g.name}</span>
                      <span
                        className={`text-[11px] ml-2 font-mono tabular-nums ${
                          g.whatsappNumber ? "text-slate-600" : "text-amber-700"
                        }`}
                      >
                        {g.whatsappNumber ? formatPhoneDisplay(g.whatsappNumber) : "Tanpa nomor WA"}
                      </span>
                    </div>
                    <Badge variant="outline" size="sm" className="shrink-0">
                      {g.category || "Reguler"}
                    </Badge>
                  </div>
                ))
              )
            ) : invalidCount === 0 ? (
              <div className="py-8 text-center text-xs text-emerald-700 font-medium">
                Semua baris dalam berkas berhasil divalidasi tanpa kesalahan.
              </div>
            ) : (
              result.invalidRows.map((inv, i) => (
                <div
                  key={i}
                  className="p-2.5 rounded-lg bg-rose-50 border border-rose-100 flex items-start justify-between text-xs"
                >
                  <div>
                    <span className="font-semibold text-rose-900 block">
                      Baris #{inv.rowNumber}: {inv.rawName || "(Kosong)"} ({inv.rawPhone})
                    </span>
                    <span className="text-[11px] text-rose-700">{inv.reason}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            disabled={isImporting}
            className="min-h-10"
          >
            Batal
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={onConfirmImport}
            disabled={validCount === 0 || isImporting}
            isLoading={isImporting}
            className="min-h-10 bg-[#6B1222] hover:bg-[#520D1A] font-semibold"
          >
            {isImporting ? "Mengimpor..." : `Impor ${validCount} tamu valid`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
