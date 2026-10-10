import React, { useState, useRef } from "react";
import Papa from "papaparse";
import {
  Upload,
  Download,
  FileSpreadsheet,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  RefreshCw,
  X,
  FileText,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { api, adminHeaders } from "@/lib/apiClient";
import { toast } from "sonner";

export function CsvImportModal({
  isOpen,
  onClose,
  entityType = "providers", // "providers" | "pools"
  existingItems = [],
  onSuccess,
}) {
  const fileInputRef = useRef(null);
  const [parsedRows, setParsedRows] = useState([]);
  const [fileName, setFileName] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [updateExisting, setUpdateExisting] = useState(true);

  const isProvider = entityType === "providers";
  const entityTitle = isProvider ? "Penyedia Les Renang" : "Kolam Renang";

  // Template generators
  const sampleProviderData = [
    {
      id: "",
      name: "Aquatic Star Swimming School",
      type: "sekolah",
      city: "Jakarta",
      address: "Jl. Fatmawati No. 45, Jakarta Selatan",
      description: "Sekolah renang anak dan dewasa dengan kolam air hangat dan pelatih berlisensi nasional.",
      price_from: 300000,
      price_unit: "bulan",
      whatsapp: "6281298765432",
      phone: "0217654321",
      specialties: "Anak-anak, Dewasa, Gaya Kupu-kupu, Water Safety",
      schedule: "Selasa - Minggu, 08:00 - 19:00",
      verified: "true",
      lat: -6.2912,
      lng: 106.7981,
      image: "/src/assets/images/swim_school_academy_1791295991334.jpg",
    },
    {
      id: "",
      name: "Coach Bima Aquatic Private",
      type: "coach",
      city: "Bandung",
      address: "Area Bandung Kota (privat ke rumah/kolam apartemen)",
      description: "Pelatih privat renang spesialis pemula dan terapi relaksasi air.",
      price_from: 200000,
      price_unit: "sesi",
      whatsapp: "6281311223344",
      phone: "081311223344",
      specialties: "Pemula, Privat, Gaya Dada",
      schedule: "Fleksibel",
      verified: "true",
      lat: -6.9175,
      lng: 107.6191,
      image: "/src/assets/images/coach_training_pool_1791295954945.jpg",
    },
  ];

  const samplePoolData = [
    {
      id: "",
      name: "Grand Aquatic Stadium",
      city: "Surabaya",
      address: "Jl. Mayjen Sungkono No. 100, Surabaya",
      description: "Kompleks kolam renang modern dengan standar olimpiade 50 meter dan kolam loncat indah.",
      open_hours: "06:00 - 21:00",
      phone: "0318765432",
      length: "50m",
      depth: "1.5m - 3m",
      price_dewasa: 45000,
      price_anak: 25000,
      facilities: "Kolam Olimpiade, Loker Elektronik, Kantin, Parkir Luas, Mushola",
      lat: -7.2912,
      lng: 112.7214,
      image: "/src/assets/images/hero_aquatic_center_1791295943396.jpg",
    },
  ];

  // Download Sample Template CSV
  const handleDownloadTemplate = () => {
    const data = isProvider ? sampleProviderData : samplePoolData;
    const csv = Papa.unparse(data);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `template_${entityType}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`Template CSV untuk ${entityTitle} berhasil diunduh!`);
  };

  // Export Existing Data to CSV
  const handleExportExistingData = () => {
    if (!existingItems || existingItems.length === 0) {
      toast.error("Belum ada data untuk diekspor");
      return;
    }

    const exportRows = existingItems.map((item) => {
      if (isProvider) {
        return {
          id: item.id || "",
          name: item.name || "",
          type: item.type || "sekolah",
          city: item.city || "",
          address: item.address || "",
          description: item.description || "",
          price_from: item.price_from || 0,
          price_unit: item.price_unit || "sesi",
          whatsapp: item.whatsapp || "",
          phone: item.phone || "",
          specialties: Array.isArray(item.specialties) ? item.specialties.join(", ") : item.specialties || "",
          schedule: item.schedule || "",
          verified: item.verified ? "true" : "false",
          lat: item.lat || "",
          lng: item.lng || "",
          instagram: item.instagram || "",
          threads: item.threads || "",
          image: item.image || "",
        };
      } else {
        const dewasa = item.ticket_types?.find((t) => t.name === "Dewasa")?.price || item.ticket_types?.[0]?.price || 0;
        const anak = item.ticket_types?.find((t) => t.name === "Anak")?.price || 0;
        return {
          id: item.id || "",
          name: item.name || "",
          city: item.city || "",
          address: item.address || "",
          description: item.description || "",
          open_hours: item.open_hours || "",
          phone: item.phone || "",
          length: item.length || "",
          depth: item.depth || "",
          price_dewasa: dewasa,
          price_anak: anak,
          facilities: Array.isArray(item.facilities) ? item.facilities.join(", ") : item.facilities || "",
          lat: item.lat || "",
          lng: item.lng || "",
          instagram: item.instagram || "",
          threads: item.threads || "",
          image: item.image || "",
        };
      }
    });

    const csv = Papa.unparse(exportRows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `data_export_${entityType}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`Berhasil mengekspor ${existingItems.length} data ke CSV!`);
  };

  // Handle File Upload & Parsing
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".csv") && file.type !== "text/csv") {
      toast.error("Harap unggah file berformat .csv");
      return;
    }

    setFileName(file.name);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: true,
      complete: (results) => {
        if (results.errors.length > 0) {
          console.warn("CSV parsing warning:", results.errors);
        }

        const validRows = results.data.filter((r) => r.name && String(r.name).trim().length > 0);
        if (validRows.length === 0) {
          toast.error("File CSV tidak memiliki baris data atau kolom 'name' kosong");
          return;
        }

        setParsedRows(validRows);
        toast.success(`Berhasil membaca ${validRows.length} baris data dari CSV!`);
      },
      error: (err) => {
        toast.error(`Gagal membaca file CSV: ${err.message}`);
      },
    });
  };

  // Commit Import to Database
  const handleCommitImport = async () => {
    if (parsedRows.length === 0) return;

    try {
      setIsUploading(true);
      let createdCount = 0;
      let updatedCount = 0;

      for (const row of parsedRows) {
        if (isProvider) {
          // Check if existing by ID or exact Name
          const existing = existingItems.find(
            (item) => (row.id && item.id === row.id) || (updateExisting && item.name?.toLowerCase().trim() === String(row.name).toLowerCase().trim())
          );

          const payload = {
            name: String(row.name).trim(),
            type: ["sekolah", "club", "coach", "terapi"].includes(String(row.type).toLowerCase())
              ? String(row.type).toLowerCase()
              : "sekolah",
            city: row.city ? String(row.city).trim() : "Jakarta",
            address: row.address ? String(row.address).trim() : "",
            description: row.description ? String(row.description).trim() : "",
            price_from: Number(row.price_from) || 200000,
            price_unit: row.price_unit ? String(row.price_unit).trim() : "sesi",
            whatsapp: row.whatsapp ? String(row.whatsapp).replace(/[^0-9]/g, "") : "",
            phone: row.phone ? String(row.phone).trim() : "",
            specialties: row.specialties
              ? String(row.specialties).split(",").map((s) => s.trim()).filter(Boolean)
              : ["Anak-anak", "Dewasa"],
            schedule: row.schedule ? String(row.schedule).trim() : "Senin - Sabtu",
            verified: String(row.verified).toLowerCase() === "true" || row.verified === true,
            lat: Number(row.lat) || -6.2,
            lng: Number(row.lng) || 106.8,
            instagram: row.instagram ? String(row.instagram).trim() : "",
            threads: row.threads ? String(row.threads).trim() : "",
            image: row.image ? String(row.image).trim() : "https://images.unsplash.com/photo-1560090995-01632a28895b?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
          };

          if (existing && updateExisting) {
            await api.put(`/providers/${existing.id}`, payload, { headers: adminHeaders() });
            updatedCount++;
          } else {
            await api.post("/providers", payload, { headers: adminHeaders() });
            createdCount++;
          }
        } else {
          // Pool
          const existing = existingItems.find(
            (item) => (row.id && item.id === row.id) || (updateExisting && item.name?.toLowerCase().trim() === String(row.name).toLowerCase().trim())
          );

          const payload = {
            name: String(row.name).trim(),
            city: row.city ? String(row.city).trim() : "Jakarta",
            address: row.address ? String(row.address).trim() : "",
            description: row.description ? String(row.description).trim() : "",
            open_hours: row.open_hours ? String(row.open_hours).trim() : "06:00 - 21:00",
            phone: row.phone ? String(row.phone).trim() : "",
            length: row.length ? String(row.length).trim() : "50m",
            depth: row.depth ? String(row.depth).trim() : "1.4m - 2m",
            ticket_types: [
              { name: "Dewasa", price: Number(row.price_dewasa) || 50000 },
              { name: "Anak", price: Number(row.price_anak) || 30000 },
            ],
            facilities: row.facilities
              ? String(row.facilities).split(",").map((s) => s.trim()).filter(Boolean)
              : ["Kolam Olimpiade", "Ruang Ganti", "Loker"],
            time_slots: ["07:00 - 10:00", "10:00 - 13:00", "14:00 - 17:00", "18:00 - 21:00"],
            lat: Number(row.lat) || -6.21,
            lng: Number(row.lng) || 106.8,
            instagram: row.instagram ? String(row.instagram).trim() : "",
            threads: row.threads ? String(row.threads).trim() : "",
            image: row.image ? String(row.image).trim() : "https://images.unsplash.com/photo-1558658862-77693bcc4e97?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200",
          };

          if (existing && updateExisting) {
            await api.put(`/pools/${existing.id}`, payload, { headers: adminHeaders() });
            updatedCount++;
          } else {
            await api.post("/pools", payload, { headers: adminHeaders() });
            createdCount++;
          }
        }
      }

      toast.success(
        `Impor selesai! Berhasil menambahkan ${createdCount} baru & memperbarui ${updatedCount} data.`
      );
      setParsedRows([]);
      setFileName("");
      if (fileInputRef.current) fileInputRef.current.value = "";
      onClose();
      if (onSuccess) onSuccess();
    } catch (err) {
      console.error("Gagal mengimpor CSV", err);
      toast.error(err.response?.data?.detail || "Gagal menyimpan beberapa data CSV ke database");
    } finally {
      setIsUploading(false);
    }
  };

  const resetSelection = () => {
    setParsedRows([]);
    setFileName("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="csv-import-modal">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-[#0B2A6F] text-[#D4FF00] flex items-center justify-center shrink-0 shadow-xs">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <DialogTitle className="text-xl font-bold text-[#0B2A6F]">
                Impor & Perbarui Cepat via CSV ({entityTitle})
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-600">
                Unggah spreadsheet CSV untuk menambah atau mengupdate puluhan data sekaligus dalam hitungan detik.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 pt-2">
          {/* Quick Action Buttons: Download Template & Export Existing */}
          <div className="p-4 sm:p-5 rounded-[22px] bg-slate-50/90 border border-slate-200/90 space-y-3.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
              <div>
                <span className="text-xs sm:text-sm font-extrabold text-[#0B2A6F] block">
                  Template Format & Ekspor Data
                </span>
                <span className="text-[11px] sm:text-xs text-slate-500 block mt-0.5">
                  Unduh template kosong sesuai kolom sistem atau ekspor seluruh data aktif ke spreadsheet Excel/CSV.
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={handleDownloadTemplate}
                className="h-12 px-5 rounded-2xl text-xs sm:text-sm font-bold gap-2.5 border-slate-200 bg-white hover:border-[#0B2A6F] hover:bg-blue-50/50 text-[#0B2A6F] shadow-xs justify-center cursor-pointer transition-all active:scale-[0.98]"
                data-testid="download-csv-template-btn"
              >
                <div className="w-7 h-7 rounded-lg bg-blue-50 text-[#0B2A6F] flex items-center justify-center shrink-0">
                  <Download className="w-4 h-4" />
                </div>
                <span>Download Template CSV</span>
              </Button>

              <Button
                type="button"
                variant="navy"
                onClick={handleExportExistingData}
                className="h-12 px-5 rounded-2xl text-xs sm:text-sm font-bold gap-2.5 shadow-[0_6px_18px_rgba(11,42,111,0.2)] justify-center cursor-pointer transition-all active:scale-[0.98]"
                data-testid="export-current-data-btn"
              >
                <div className="w-7 h-7 rounded-lg bg-white/15 text-[#D4FF00] flex items-center justify-center shrink-0">
                  <FileSpreadsheet className="w-4 h-4" />
                </div>
                <span>Ekspor Data ({existingItems.length})</span>
              </Button>
            </div>
          </div>

          {/* Upload Dropzone */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-[#0B2A6F] block">
              Pilih File CSV (.csv)
            </label>

            <div
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-slate-300 hover:border-[#0B2A6F] bg-slate-50/50 hover:bg-slate-100/50 p-6 rounded-[24px] text-center cursor-pointer transition-all space-y-2"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,text/csv"
                onChange={handleFileChange}
                className="hidden"
                data-testid="csv-file-input"
              />

              <div className="w-12 h-12 rounded-full bg-blue-50 text-[#0B2A6F] flex items-center justify-center mx-auto shadow-xs">
                <Upload className="w-6 h-6" />
              </div>

              <div>
                <p className="text-xs font-bold text-[#0B2A6F]">
                  {fileName ? `File terpilih: ${fileName}` : "Klik untuk memilih file CSV dari perangkat Anda"}
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Mendukung UTF-8, pemisah koma, teks bertanda kutip, dan format Google Sheets / MS Excel.
                </p>
              </div>
            </div>
          </div>

          {/* Options */}
          {parsedRows.length > 0 && (
            <div className="p-3.5 rounded-xl bg-blue-50/50 border border-blue-100 flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                <input
                  type="checkbox"
                  checked={updateExisting}
                  onChange={(e) => setUpdateExisting(e.target.checked)}
                  className="rounded border-slate-300 text-[#006BFF] focus:ring-0 w-4 h-4"
                />
                <span>Perbarui data jika Nama atau ID sudah ada di database (Upsert)</span>
              </label>
              <Badge variant="ocean" className="font-bold">
                {parsedRows.length} Baris Siap Diimpor
              </Badge>
            </div>
          )}

          {/* Preview Table */}
          {parsedRows.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>Pratinjau Data ({parsedRows.length} item)</span>
                <button
                  type="button"
                  onClick={resetSelection}
                  className="text-red-500 hover:underline flex items-center gap-1 font-semibold"
                >
                  <X className="w-3.5 h-3.5" /> Batal File Ini
                </button>
              </div>

              <div className="max-h-56 overflow-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-[11px] text-left">
                  <thead className="bg-slate-50 text-slate-600 font-bold sticky top-0 border-b border-slate-200">
                    <tr>
                      <th className="p-2.5">No</th>
                      <th className="p-2.5">Nama</th>
                      <th className="p-2.5">{isProvider ? "Tipe" : "Jam Buka"}</th>
                      <th className="p-2.5">Kota</th>
                      <th className="p-2.5">{isProvider ? "Tarif Mulai" : "Tiket Dewasa"}</th>
                      <th className="p-2.5">Status Deteksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {parsedRows.slice(0, 15).map((row, idx) => {
                      const isMatch = existingItems.some(
                        (item) => (row.id && item.id === row.id) || item.name?.toLowerCase().trim() === String(row.name).toLowerCase().trim()
                      );

                      return (
                        <tr key={idx} className="hover:bg-slate-50/80">
                          <td className="p-2.5 text-slate-400 font-mono">{idx + 1}</td>
                          <td className="p-2.5 font-bold text-slate-800">{row.name}</td>
                          <td className="p-2.5 text-slate-600">
                            {isProvider ? row.type || "sekolah" : row.open_hours || "06:00 - 21:00"}
                          </td>
                          <td className="p-2.5 text-slate-600">{row.city || "Jakarta"}</td>
                          <td className="p-2.5 font-bold text-[#FF5722]">
                            {isProvider ? `Rp ${Number(row.price_from || 0).toLocaleString("id-ID")}` : `Rp ${Number(row.price_dewasa || 0).toLocaleString("id-ID")}`}
                          </td>
                          <td className="p-2.5">
                            {isMatch ? (
                              <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-700 border-amber-200">
                                {updateExisting ? "Perbarui (Update)" : "Akan Diduplikasi"}
                              </Badge>
                            ) : (
                              <Badge variant="success" className="text-[10px]">
                                Tambah Baru
                              </Badge>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {parsedRows.length > 15 && (
                <p className="text-[11px] text-slate-400 text-center">
                  +{parsedRows.length - 15} baris data lainnya akan diproses saat impor dimulai.
                </p>
              )}
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-slate-100">
            <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={isUploading}>
              Tutup
            </Button>

            <Button
              type="button"
              variant="default"
              size="sm"
              disabled={parsedRows.length === 0 || isUploading}
              onClick={handleCommitImport}
              className="gap-2 font-bold px-5"
              data-testid="execute-csv-import-btn"
            >
              {isUploading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Mengimpor ke Firestore...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Mulai Impor ({parsedRows.length} Data)
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
