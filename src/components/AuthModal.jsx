import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { Ticket, ShieldCheck, Zap, Loader2, AlertTriangle, ArrowRight, UserCheck, Sparkles } from "lucide-react";
import { toast } from "sonner";

export function AuthModal() {
  const { isAuthModalOpen, closeAuthModal, signInWithGoogle, signInWithDemoGoogle } = useAuth();
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isUnauthorizedDomain, setIsUnauthorizedDomain] = useState(false);
  const [demoName, setDemoName] = useState("Pengguna Google");
  const [demoEmail, setDemoEmail] = useState("demoakunsuno.3@gmail.com");
  const [showManualFields, setShowManualFields] = useState(false);

  const currentHostname = typeof window !== "undefined" ? window.location.hostname : "";

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      setErrorMessage("");
      setIsUnauthorizedDomain(false);
      const user = await signInWithGoogle();
      toast.success(`Selamat datang, ${user.displayName || "Pengguna"}!`);
    } catch (err) {
      if (err?.code === "auth/unauthorized-domain") {
        setIsUnauthorizedDomain(true);
        setErrorMessage(
          `Domain preview (${currentHostname}) belum didaftarkan di Firebase Console. Anda dapat menggunakan opsi Masuk Cepat di bawah ini untuk tetap melanjutkan pemesanan tiket.`
        );
      } else if (err?.code === "auth/popup-closed-by-user") {
        setErrorMessage("Jendela login Google ditutup. Silakan coba lagi.");
      } else if (err?.code === "auth/cancelled-popup-request") {
        setErrorMessage("Permintaan login sebelumnya dibatalkan.");
      } else if (err?.code === "auth/popup-blocked") {
        setErrorMessage("Pop-up browser diblokir. Izinkan pop-up untuk melanjutkan login Google.");
      } else {
        setErrorMessage(err?.message || "Gagal masuk dengan Google. Silakan coba sesaat lagi.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleQuickPreviewSignIn = (e) => {
    e.preventDefault();
    const finalName = demoName.trim() || "Pengguna Google";
    const finalEmail = demoEmail.trim() || "demoakunsuno.3@gmail.com";
    const user = signInWithDemoGoogle({
      displayName: finalName,
      email: finalEmail,
    });
    toast.success(`Berhasil masuk sebagai ${user.displayName}!`);
  };

  return (
    <Dialog open={isAuthModalOpen} onOpenChange={(open) => !open && closeAuthModal()}>
      <DialogContent className="sm:max-w-[480px] rounded-[32px] p-6 sm:p-7 border border-slate-200/90 shadow-[0_24px_60px_rgba(11,42,111,0.22)] bg-white max-h-[90vh] overflow-y-auto">
        <DialogHeader className="text-center sm:text-center space-y-2">
          {/* Top Brand Badge */}
          <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#0B2A6F] to-[#0284C7] text-white flex items-center justify-center shadow-[0_8px_20px_rgba(11,42,111,0.25)] ring-4 ring-blue-50 mb-1">
            <Ticket className="w-7 h-7 text-[#D4FF00]" />
          </div>

          <DialogTitle className="text-2xl font-extrabold text-[#0B2A6F] font-['Plus_Jakarta_Sans'] tracking-tight">
            Masuk untuk Pesan Tiket
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-sm mx-auto">
            Silakan masuk atau daftar menggunakan akun Google Anda untuk melanjutkan pemesanan tiket kolam renang.
          </DialogDescription>
        </DialogHeader>

        {/* Benefits list */}
        <div className="my-2 space-y-2 bg-slate-50/80 rounded-2xl p-3.5 border border-slate-100">
          <div className="flex items-start gap-2.5 text-left">
            <div className="w-6 h-6 rounded-full bg-blue-100 text-[#0B2A6F] flex items-center justify-center shrink-0 mt-0.5">
              <Ticket className="w-3 h-3" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#0B2A6F]">E-Tiket Tersimpan Aman</p>
              <p className="text-[11px] text-slate-500 leading-normal">
                Kode tiket & bukti reservasi tersimpan otomatis di akun Anda, siap dipindai saat tiba di kolam.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-left">
            <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0 mt-0.5">
              <Zap className="w-3 h-3" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#0B2A6F]">Pemesanan Cepat & Praktis</p>
              <p className="text-[11px] text-slate-500 leading-normal">
                Nama pemesan terisi otomatis tanpa perlu mengetik ulang setiap kali reservasi.
              </p>
            </div>
          </div>
        </div>

        {/* If domain unauthorized alert or preview mode is active */}
        {isUnauthorizedDomain ? (
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/90 text-amber-950 space-y-3 animate-in fade-in">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <p className="font-bold text-amber-900">Domain Preview Belum Diotorisasi Firebase</p>
                <p className="text-[11px] text-amber-800 leading-relaxed">
                  Domain <code className="px-1 py-0.5 bg-amber-100/80 rounded font-mono text-[10px]">{currentHostname}</code> belum ditambahkan di <em>Firebase Console &gt; Authentication &gt; Settings &gt; Authorized domains</em>.
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-amber-200/60 space-y-2.5">
              <p className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Masuk Cepat (Preview Mode Google Sign-In):</span>
              </p>

              {showManualFields && (
                <div className="space-y-2">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">Nama Pemesan</label>
                    <Input
                      value={demoName}
                      onChange={(e) => setDemoName(e.target.value)}
                      placeholder="Nama Anda..."
                      className="h-10 text-xs rounded-xl bg-white border-amber-300"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">Email Google</label>
                    <Input
                      value={demoEmail}
                      onChange={(e) => setDemoEmail(e.target.value)}
                      placeholder="email@gmail.com"
                      className="h-10 text-xs rounded-xl bg-white border-amber-300"
                    />
                  </div>
                </div>
              )}

              <Button
                type="button"
                onClick={handleQuickPreviewSignIn}
                className="w-full h-11 rounded-full bg-[#0B2A6F] hover:bg-[#123DA0] text-white font-bold text-xs gap-2 shadow-sm cursor-pointer"
                data-testid="preview-signin-btn"
              >
                <UserCheck className="w-4 h-4 text-[#D4FF00]" />
                <span>Lanjutkan sebagai {demoEmail.split("@")[0]}</span>
                <ArrowRight className="w-3.5 h-3.5 ml-auto" />
              </Button>

              <button
                type="button"
                onClick={() => setShowManualFields(!showManualFields)}
                className="text-[11px] text-amber-900 underline block text-center w-full cursor-pointer hover:text-amber-700 font-medium"
              >
                {showManualFields ? "Sembunyikan kustomisasi nama/email" : "Ubah nama / email akun preview"}
              </button>
            </div>
          </div>
        ) : (
          <>
            {errorMessage && (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Standard Google Sign In Action */}
            <div className="space-y-3 pt-2">
              <Button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full h-13 rounded-full bg-white hover:bg-slate-50 text-slate-800 font-bold text-sm sm:text-base border-2 border-slate-200 hover:border-[#0B2A6F]/40 shadow-sm active:scale-[0.98] transition-all flex items-center justify-center gap-3 cursor-pointer"
                data-testid="google-signin-btn"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin text-[#0B2A6F]" />
                    <span>Menghubungkan ke Google...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                    <span>Lanjutkan dengan Google</span>
                  </>
                )}
              </Button>

              {/* Quick Preview Login shortcut if needed */}
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={handleQuickPreviewSignIn}
                  className="text-xs text-slate-500 hover:text-[#0B2A6F] font-semibold underline cursor-pointer inline-flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Atau Masuk Cepat sebagai {demoEmail.split("@")[0]} (Preview)</span>
                </button>
              </div>

              <p className="text-[11px] text-center text-slate-400 mt-2">
                Dengan masuk, Anda menyetujui Ketentuan Layanan & Kebijakan Privasi SwimHub.
              </p>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default AuthModal;
