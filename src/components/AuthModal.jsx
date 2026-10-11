import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { Ticket, Zap, Loader2, ShieldCheck, AlertCircle } from "lucide-react";
import { toast } from "sonner";

export function AuthModal() {
  const { isAuthModalOpen, closeAuthModal, signInWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      setErrorMessage("");
      const user = await signInWithGoogle();
      toast.success(`Selamat datang, ${user.displayName || "Pengguna"}!`);
    } catch (err) {
      if (err?.code === "auth/popup-closed-by-user") {
        setErrorMessage("Jendela masuk Google ditutup. Silakan coba lagi.");
      } else if (err?.code === "auth/cancelled-popup-request") {
        setErrorMessage("Permintaan masuk sebelumnya dibatalkan.");
      } else if (err?.code === "auth/popup-blocked") {
        setErrorMessage("Pop-up browser terblokir. Harap izinkan pop-up pada browser untuk masuk.");
      } else if (err?.code === "auth/unauthorized-domain") {
        setErrorMessage("Domain belum terdaftar di Firebase Authorized Domains. Harap daftarkan domain di Firebase Console.");
      } else {
        setErrorMessage(err?.message || "Gagal masuk dengan Google. Silakan coba sesaat lagi.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isAuthModalOpen} onOpenChange={(open) => !open && closeAuthModal()}>
      <DialogContent className="sm:max-w-[460px] rounded-[32px] p-6 sm:p-7 border border-slate-200/90 shadow-[0_24px_60px_rgba(11,42,111,0.22)] bg-white max-h-[90vh] overflow-y-auto">
        <DialogHeader className="text-center sm:text-center space-y-2">
          {/* Top Brand Badge */}
          <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#0B2A6F] to-[#0284C7] text-white flex items-center justify-center shadow-[0_8px_20px_rgba(11,42,111,0.25)] ring-4 ring-blue-50 mb-1">
            <Ticket className="w-7 h-7 text-[#D4FF00]" />
          </div>

          <DialogTitle className="text-2xl font-extrabold text-[#0B2A6F] font-['Plus_Jakarta_Sans'] tracking-tight">
            Masuk untuk Pesan Tiket
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-sm mx-auto">
            Silakan masuk menggunakan akun Google resmi Anda untuk mengelola tiket dan menikmati kemudahan pemesanan.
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
                Kode tiket dan QR code tersimpan otomatis di akun Anda, siap dipindai saat tiba di loket kolam.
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
                Data pemesan terisi otomatis tanpa perlu mengetik ulang setiap kali reservasi.
              </p>
            </div>
          </div>
        </div>

        {errorMessage && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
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

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500 pt-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Autentikasi resmi & terenkripsi oleh Google</span>
          </div>

          <p className="text-[11px] text-center text-slate-400 mt-2">
            Dengan masuk, Anda menyetujui Ketentuan Layanan & Kebijakan Privasi SwimHub.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default AuthModal;
