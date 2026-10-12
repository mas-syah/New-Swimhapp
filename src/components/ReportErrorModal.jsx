import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/apiClient";
import { useAuth } from "@/context/AuthContext";
import {
  Flag,
  AlertTriangle,
  CheckCircle2,
  MessageCircle,
  Send,
  Loader2,
  Building2,
  Waves,
} from "lucide-react";
import { toast } from "sonner";

const ERROR_TYPES = [
  "Tarif / Harga Tiket Tidak Sesuai",
  "Jam Operasional / Buka Keliru",
  "Lokasi / Alamat / Pin Peta Tidak Akurat",
  "Nomor Kontak / Telepon / WhatsApp Tidak Aktif",
  "Fasilitas Berubah / Tutup Sementara",
  "Informasi Profil / Nama Keliru",
  "Lainnya",
];

export function ReportErrorModal({ isOpen, onClose, targetType = "pool", target = {} }) {
  const { user } = useAuth();

  const [errorType, setErrorType] = useState(ERROR_TYPES[0]);
  const [details, setDetails] = useState("");
  const [reporterName, setReporterName] = useState("");
  const [reporterContact, setReporterContact] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setSubmitted(false);
      setDetails("");
      setErrorType(ERROR_TYPES[0]);
      if (user?.displayName && !reporterName) {
        setReporterName(user.displayName);
      }
      if (user?.email && !reporterContact) {
        setReporterContact(user.email);
      }
    }
  }, [isOpen, user]);

  const targetLabel = targetType === "pool" ? "Kolam Renang" : "Pelatih / Sekolah Renang";
  const targetName = target?.name || targetLabel;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanDetails = details.trim();
    if (!cleanDetails) {
      toast.error("Mohon jelaskan kesalahan informasi yang Anda temukan.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: reporterName.trim() || user?.displayName || "Pengunjung SwimHub",
        email: reporterContact.includes("@") ? reporterContact.trim() : (user?.email || ""),
        phone: !reporterContact.includes("@") ? reporterContact.trim() : "",
        category: "report_error",
        target_type: targetType,
        target_id: target?.id || "",
        target_name: targetName,
        error_type: errorType,
        message: `[LAPORAN KESALAHAN DATA]\nTarget: ${targetName} (${targetLabel})\nKota: ${target?.city || "-"}\nJenis Kesalahan: ${errorType}\n\nDetail Koreksi:\n${cleanDetails}\n\nPelapor: ${reporterName.trim() || "Anonim"} (${reporterContact.trim() || "-"})`,
      };

      await api.post("/messages", payload);
      setSubmitted(true);
      toast.success("Laporan berhasil dikirim ke tim SwimHub!");
    } catch (err) {
      console.error("Gagal mengirim laporan:", err);
      toast.error("Gagal mengirim laporan. Anda juga dapat melapor via WhatsApp.");
    } finally {
      setLoading(false);
    }
  };

  const getWhatsAppReportUrl = () => {
    const csNumber = "62818140010";
    const text = encodeURIComponent(
      `Halo Tim SwimHub,\nSaya ingin melaporkan kesalahan data pada:\n\n*Target:* ${targetName} (${targetLabel})\n*Kota:* ${target?.city || "-"}\n*Jenis Kesalahan:* ${errorType}\n*Detail Koreksi:* ${details.trim() || "(Belum ditulis)"}\n\n*Pelapor:* ${reporterName.trim() || "Pengunjung"}`
    );
    return `https://api.whatsapp.com/send/?phone=${csNumber}&text=${text}`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md rounded-[28px] p-6 border border-slate-200/90 shadow-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="text-left space-y-1">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 border border-rose-100">
              <Flag className="w-4 h-4 text-rose-600" />
            </div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-rose-600">
              Koreksi Informasi
            </span>
          </div>
          <DialogTitle className="font-['Plus_Jakarta_Sans'] font-extrabold text-lg text-slate-900 leading-snug">
            Laporkan Kesalahan Data
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500 leading-relaxed">
            Bantu kami menjaga akurasi informasi untuk kenyamanan seluruh komunitas pengunjung renang.
          </DialogDescription>
        </DialogHeader>

        {submitted ? (
          <div className="py-6 text-center space-y-3.5">
            <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-100 shadow-xs">
              <CheckCircle2 className="w-8 h-8 text-emerald-600" />
            </div>
            <div className="space-y-1">
              <h4 className="font-bold text-base text-slate-900">Laporan Telah Diterima!</h4>
              <p className="text-xs text-slate-500 leading-relaxed max-w-xs mx-auto">
                Terima kasih atas kontribusi Anda. Tim SwimHub akan segera memverifikasi dan memperbarui data {targetName}.
              </p>
            </div>
            <div className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="h-10 px-6 rounded-full text-xs font-bold"
              >
                Tutup Jendela
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5 pt-2">
            {/* Target Card Banner */}
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0 text-[#0B2A6F]">
                {targetType === "pool" ? (
                  <Building2 className="w-4 h-4 text-[#0B2A6F]" />
                ) : (
                  <Waves className="w-4 h-4 text-[#0284C7]" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">
                  {targetLabel}
                </span>
                <span className="text-xs font-bold text-slate-900 truncate block">
                  {targetName}
                </span>
              </div>
            </div>

            {/* Error Category dropdown */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Bagian Mana yang Tidak Sesuai? <span className="text-rose-500">*</span>
              </label>
              <select
                value={errorType}
                onChange={(e) => setErrorType(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:bg-white focus:border-[#0B2A6F]"
                data-testid="report-error-type-select"
              >
                {ERROR_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            {/* Detail Koreksi */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Informasi yang Benar / Keterangan Koreksi <span className="text-rose-500">*</span>
              </label>
              <Textarea
                placeholder="Contoh: Tarif weekend saat ini naik jadi Rp 65.000, atau jam buka sebenarnya mulai pukul 07.00 WIB..."
                rows={3}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                required
                className="text-xs rounded-xl border-slate-200 bg-slate-50 focus:bg-white resize-none"
                data-testid="report-details-input"
              />
            </div>

            {/* Reporter Contact Info */}
            <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
              <div>
                <label className="text-[11px] font-medium text-slate-500 block mb-1">
                  Nama Anda (Opsional)
                </label>
                <Input
                  placeholder="Nama Anda"
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  className="h-9 text-xs rounded-xl border-slate-200 bg-slate-50 focus:bg-white"
                  data-testid="report-name-input"
                />
              </div>
              <div>
                <label className="text-[11px] font-medium text-slate-500 block mb-1">
                  WhatsApp / Email
                </label>
                <Input
                  placeholder="No HP / Email"
                  value={reporterContact}
                  onChange={(e) => setReporterContact(e.target.value)}
                  className="h-9 text-xs rounded-xl border-slate-200 bg-slate-50 focus:bg-white"
                  data-testid="report-contact-input"
                />
              </div>
            </div>

            {/* Submit & WhatsApp buttons */}
            <div className="pt-2 space-y-2">
              <Button
                type="submit"
                disabled={loading || !details.trim()}
                className="w-full h-11 rounded-full bg-[#0B2A6F] hover:bg-[#123DA0] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all active:scale-95 cursor-pointer"
                data-testid="submit-report-btn"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Mengirim Laporan...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Kirim Laporan ke Tim SwimHub</span>
                  </>
                )}
              </Button>

              <div className="relative flex items-center justify-center py-1">
                <div className="w-full border-t border-slate-200" />
                <span className="absolute bg-white px-2 text-[10px] uppercase font-bold text-slate-400">
                  atau
                </span>
              </div>

              <a
                href={getWhatsAppReportUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full h-10 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
                data-testid="report-whatsapp-btn"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>Laporkan Langsung via WhatsApp CS</span>
              </a>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default ReportErrorModal;
