"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Calendar, CreditCard, MapPin, Plus, RotateCcw, Save, Search, Trash2 } from "lucide-react";
import type { WeddingSettingsData } from "@/lib/db/store";
import { normalizeUrlOrPath, isValidUrlOrLocalPath } from "@/lib/urlUtils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

interface BankItem {
  brand: string;
  type: string;
  number: string;
  holder: string;
}

interface GroomOverrideState {
  groomSideVenueName: string;
  groomSideVenueAddress: string;
  groomSideVenuePlusCode: string;
  groomSideMapsUrl: string;
  groomSideMapsEmbed: string;
  groomSideMapsLatitude: string;
  groomSideMapsLongitude: string;
  groomSideAkadTime: string;
  groomSideResepsiTime: string;
  groomSideEventDateLabel: string;
  groomSideShowAccount: boolean;
  groomSideBankAccounts: BankItem[];
}

function extractGroomOverride(settings: WeddingSettingsData): GroomOverrideState {
  return {
    groomSideVenueName: settings.groomSideVenueName || "",
    groomSideVenueAddress: settings.groomSideVenueAddress || "",
    groomSideVenuePlusCode: settings.groomSideVenuePlusCode || "",
    groomSideMapsUrl: settings.groomSideMapsUrl || "",
    groomSideMapsEmbed: settings.groomSideMapsEmbed || "",
    groomSideMapsLatitude: settings.groomSideMapsLatitude || "",
    groomSideMapsLongitude: settings.groomSideMapsLongitude || "",
    groomSideAkadTime: settings.groomSideAkadTime || "",
    groomSideResepsiTime: settings.groomSideResepsiTime || "",
    groomSideEventDateLabel: settings.groomSideEventDateLabel || "",
    groomSideShowAccount: settings.groomSideShowAccount !== false,
    groomSideBankAccounts: Array.isArray(settings.groomSideBankAccounts)
      ? settings.groomSideBankAccounts.map((item) => ({ ...item }))
      : [],
  };
}

interface GroomEventModuleProps {
  settings: WeddingSettingsData;
  onSettingsChange: (updated: WeddingSettingsData) => void;
}

export function GroomEventModule({ settings, onSettingsChange }: GroomEventModuleProps) {
  const saved = useMemo(() => extractGroomOverride(settings), [settings]);
  const [draft, setDraft] = useState<GroomOverrideState>(saved);
  const [isSaving, setIsSaving] = useState(false);
  const [isResolvingMaps, setIsResolvingMaps] = useState(false);
  const [subTab, setSubTab] = useState<"jadwal" | "amplop">("jadwal");

  useEffect(() => {
    setDraft(saved);
  }, [saved]);

  const isDirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(saved),
    [draft, saved]
  );

  const setField = <K extends keyof GroomOverrideState>(field: K, value: GroomOverrideState[K]) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const handleResolveMaps = async () => {
    const rawUrl = draft.groomSideMapsUrl;
    if (!rawUrl || !rawUrl.trim()) {
      toast.error("Masukkan tautan Google Maps terlebih dahulu.");
      return;
    }
    const targetUrl = normalizeUrlOrPath(rawUrl, "maps");
    if (!isValidUrlOrLocalPath(targetUrl)) {
      toast.error("Format tautan Google Maps tidak valid.");
      return;
    }
    setIsResolvingMaps(true);
    try {
      const res = await fetch(`/api/admin/resolve-maps?url=${encodeURIComponent(targetUrl)}`);
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal mengekstrak koordinat peta.");
      }
      setDraft((prev) => ({
        ...prev,
        groomSideMapsLatitude: data.data.latitude ?? prev.groomSideMapsLatitude,
        groomSideMapsLongitude: data.data.longitude ?? prev.groomSideMapsLongitude,
        groomSideMapsEmbed: data.data.embedUrl ?? prev.groomSideMapsEmbed,
      }));
      if (data.data.latitude && data.data.longitude) {
        toast.success(
          `Koordinat ditemukan (${Number(data.data.latitude).toFixed(4)}, ${Number(data.data.longitude).toFixed(4)}).`
        );
      } else {
        toast.success("Tautan peta terpasang.");
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Gagal mengekstrak koordinat Google Maps.");
    } finally {
      setIsResolvingMaps(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isDirty) return;

    const normalizedMapsUrl = draft.groomSideMapsUrl
      ? normalizeUrlOrPath(draft.groomSideMapsUrl, "maps")
      : "";
    if (normalizedMapsUrl && !isValidUrlOrLocalPath(normalizedMapsUrl)) {
      toast.error("Format tautan Google Maps tidak valid.");
      return;
    }

    const payload = {
      ...draft,
      groomSideBankAccounts: draft.groomSideBankAccounts.map((item) => ({
        brand: item.brand || "",
        type: item.type || "Transfer Bank",
        number: item.number || "",
        holder: item.holder || "",
      })),
      groomSideMapsUrl: normalizedMapsUrl,
    };

    setIsSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal menyimpan pengaturan pihak pria.");
      }
      if (data.data) {
        onSettingsChange(data.data as WeddingSettingsData);
      }
      toast.success("Pengaturan pihak pria berhasil disimpan.");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Terjadi kesalahan saat menyimpan.");
    } finally {
      setIsSaving(false);
    }
  };

  const bankAccounts = draft.groomSideBankAccounts;

  const updateBank = (index: number, field: keyof BankItem, value: string) => {
    setDraft((prev) => {
      const updated = [...prev.groomSideBankAccounts];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, groomSideBankAccounts: updated };
    });
  };

  const addBank = () => {
    setDraft((prev) => ({
      ...prev,
      groomSideBankAccounts: [
        ...prev.groomSideBankAccounts,
        {
          brand: "Bank BCA",
          type: "Transfer Bank",
          number: "",
          holder: settings.groomName || "Mempelai Pria",
        },
      ],
    }));
  };

  const removeBank = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      groomSideBankAccounts: prev.groomSideBankAccounts.filter((_, i) => i !== index),
    }));
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900">
        Anda masuk sebagai <strong>Pihak Pria</strong>. Isian di halaman ini hanya berlaku untuk tamu
        yang diundang oleh pihak pria dan tidak mengubah data undangan utama mempelai wanita.
      </div>

      <Tabs value={subTab} onValueChange={(val) => setSubTab(val as "jadwal" | "amplop")} className="w-full">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-3.5 sm:p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <TabsList className="p-1 bg-slate-100 rounded-xl h-auto">
              <TabsTrigger value="jadwal" className="min-h-11 px-3.5 gap-1.5 text-xs font-medium">
                <Calendar className="h-3.5 w-3.5 shrink-0" />
                <span>Jadwal &amp; Lokasi Pria</span>
              </TabsTrigger>
              <TabsTrigger value="amplop" className="min-h-11 px-3.5 gap-1.5 text-xs font-medium">
                <CreditCard className="h-3.5 w-3.5 shrink-0" />
                <span>Amplop Pihak Pria</span>
              </TabsTrigger>
            </TabsList>
            {isDirty ? (
              <Badge variant="outline" className="bg-amber-50 text-amber-800 border-amber-300 text-[11px]">
                Belum disimpan
              </Badge>
            ) : (
              <Badge variant="success" size="sm" className="text-[11px]">
                Tersimpan
              </Badge>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {isDirty && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setDraft(saved)}
                disabled={isSaving}
                className="min-h-11 px-3.5 text-xs font-medium"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Batal</span>
              </Button>
            )}
            <Button
              type="submit"
              isLoading={isSaving}
              disabled={!isDirty}
              className="min-h-11 px-4 text-xs font-semibold bg-[#6B1222] hover:bg-[#520D1A] text-white active:not-disabled:scale-[0.96] transition-[background-color,transform]"
            >
              <Save className="h-4 w-4" />
              <span>Simpan Pengaturan Pria</span>
            </Button>
          </div>
        </div>

        <TabsContent value="jadwal" className="mt-5 space-y-6">
          <Card className="border-slate-200/80 shadow-xs">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#6B1222]" />
                <CardTitle className="text-base font-bold text-slate-900">
                  Judul &amp; Sesi Acara Pihak Pria
                </CardTitle>
              </div>
              <CardDescription>
                Kosongkan isian untuk memakai jadwal acara utama. Isian ini menimpa teks jadwal pada
                undangan tamu pihak pria.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="groomSideEventDateLabel">Label tanggal tampilan</Label>
                <Input
                  id="groomSideEventDateLabel"
                  value={draft.groomSideEventDateLabel}
                  onChange={(e) => setField("groomSideEventDateLabel", e.target.value)}
                  placeholder="Minggu, 3 Januari 2027"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="groomSideAkadTime">Waktu akad nikah</Label>
                  <Input
                    id="groomSideAkadTime"
                    value={draft.groomSideAkadTime}
                    onChange={(e) => setField("groomSideAkadTime", e.target.value)}
                    placeholder="Pukul 08.00 – 10.00 WIB"
                  />
                </div>
                <div>
                  <Label htmlFor="groomSideResepsiTime">Waktu resepsi pernikahan</Label>
                  <Input
                    id="groomSideResepsiTime"
                    value={draft.groomSideResepsiTime}
                    onChange={(e) => setField("groomSideResepsiTime", e.target.value)}
                    placeholder="Pukul 11.00 – 14.00 WIB"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200/80 shadow-xs">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#6B1222]" />
                <CardTitle className="text-base font-bold text-slate-900">
                  Lokasi Acara Pihak Pria
                </CardTitle>
              </div>
              <CardDescription>
                Nama gedung, alamat lengkap, dan tautan Google Maps khusus tamu pihak pria.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="groomSideVenueName">Nama gedung / lokasi</Label>
                  <Input
                    id="groomSideVenueName"
                    value={draft.groomSideVenueName}
                    onChange={(e) => setField("groomSideVenueName", e.target.value)}
                    placeholder="Gedung / lokasi acara pihak pria"
                  />
                </div>
                <div>
                  <Label htmlFor="groomSideVenuePlusCode">Plus Code / Patokan</Label>
                  <Input
                    id="groomSideVenuePlusCode"
                    value={draft.groomSideVenuePlusCode}
                    onChange={(e) => setField("groomSideVenuePlusCode", e.target.value)}
                    placeholder="PGR3+8V Purwokerto"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="groomSideVenueAddress">Alamat lengkap</Label>
                <Textarea
                  id="groomSideVenueAddress"
                  value={draft.groomSideVenueAddress}
                  onChange={(e) => setField("groomSideVenueAddress", e.target.value)}
                  placeholder="Jl. ..."
                  className="min-h-[70px]"
                />
              </div>

              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/90 space-y-3">
                <div>
                  <Label htmlFor="groomSideMapsUrl">Tautan Google Maps</Label>
                  <div className="flex gap-2">
                    <Input
                      id="groomSideMapsUrl"
                      value={draft.groomSideMapsUrl}
                      onChange={(e) => setField("groomSideMapsUrl", e.target.value)}
                      placeholder="https://maps.app.goo.gl/..."
                      className="bg-white"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleResolveMaps}
                      isLoading={isResolvingMaps}
                      className="shrink-0 text-xs"
                    >
                      <Search className="h-3.5 w-3.5" />
                      <span>Ekstrak koordinat</span>
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div>
                    <Label htmlFor="groomSideMapsLatitude" className="text-[11px] text-slate-600">
                      Latitude
                    </Label>
                    <Input
                      id="groomSideMapsLatitude"
                      value={draft.groomSideMapsLatitude}
                      onChange={(e) => setField("groomSideMapsLatitude", e.target.value)}
                      placeholder="-7.310076"
                      className="bg-white font-mono text-xs h-9"
                    />
                  </div>
                  <div>
                    <Label htmlFor="groomSideMapsLongitude" className="text-[11px] text-slate-600">
                      Longitude
                    </Label>
                    <Input
                      id="groomSideMapsLongitude"
                      value={draft.groomSideMapsLongitude}
                      onChange={(e) => setField("groomSideMapsLongitude", e.target.value)}
                      placeholder="109.296186"
                      className="bg-white font-mono text-xs h-9"
                    />
                  </div>
                </div>

                {draft.groomSideMapsEmbed && (
                  <div className="pt-2">
                    <Label className="text-[11px] text-slate-600 mb-1.5 block">Pratinjau peta sematan</Label>
                    <div className="aspect-[16/9] max-h-[200px] w-full rounded-xl overflow-hidden border border-slate-200">
                      <iframe
                        src={draft.groomSideMapsEmbed}
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        allowFullScreen
                        loading="lazy"
                        title="Pratinjau Google Maps Pihak Pria"
                      />
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="amplop" className="mt-5 space-y-6">
          <Card className="border-slate-200/80 shadow-xs">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-[#6B1222]" />
                <CardTitle className="text-base font-bold text-slate-900">
                  Rekening Pihak Pria
                </CardTitle>
              </div>
              <CardDescription>
                Rekening ini hanya tampil untuk tamu pihak pria. Kosongkan daftar untuk memakai rekening
                utama.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <label className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/50 px-3 py-2 cursor-pointer w-fit">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-slate-300 text-[#6B1222] focus:ring-[#6B1222]"
                  checked={draft.groomSideShowAccount}
                  onChange={(e) => setField("groomSideShowAccount", e.target.checked)}
                />
                <span className="text-xs font-medium text-slate-700">
                  Tampilkan rekening pihak pria pada undangan tamu pria
                </span>
              </label>

              <div className="flex justify-end">
                <Button type="button" variant="outline" size="sm" onClick={addBank}>
                  <Plus className="h-3.5 w-3.5" />
                  <span>Tambah rekening</span>
                </Button>
              </div>

              {bankAccounts.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                  Belum ada rekening pihak pria. Rekening utama akan digunakan untuk tamu pihak pria.
                </div>
              ) : (
                bankAccounts.map((item, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-700">Rekening #{idx + 1}</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => removeBank(idx)}
                        className="text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                        aria-label={`Hapus rekening ${idx + 1}`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <Label className="text-[11px] text-slate-600">Nama bank</Label>
                        <Input
                          value={item.brand}
                          onChange={(e) => updateBank(idx, "brand", e.target.value)}
                          placeholder="Bank BCA / Mandiri / BNI"
                          className="bg-white h-9 text-xs"
                        />
                      </div>
                      <div>
                        <Label className="text-[11px] text-slate-600">Nomor rekening</Label>
                        <Input
                          value={item.number}
                          onChange={(e) => updateBank(idx, "number", e.target.value)}
                          placeholder="1234567890"
                          className="bg-white font-mono h-9 text-xs"
                        />
                      </div>
                      <div>
                        <Label className="text-[11px] text-slate-600">Nama pemilik rekening</Label>
                        <Input
                          value={item.holder}
                          onChange={(e) => updateBank(idx, "holder", e.target.value)}
                          placeholder="Nama pemilik"
                          className="bg-white h-9 text-xs"
                        />
                      </div>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </form>
  );
}
