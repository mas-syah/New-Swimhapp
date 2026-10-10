import React, { useState, useEffect } from "react";
import { Star, MessageSquarePlus, Calendar, ShieldCheck, AlertCircle } from "lucide-react";
import { api } from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export function Reviews({ targetType, targetId, onReviewAdded }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [hoverRating, setHoverRating] = useState(0);

  // Security: Honeypot Anti-Bot & Last Submission Cooldown
  const [honeypot, setHoneypot] = useState("");
  const [lastSubmitTime, setLastSubmitTime] = useState(0);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const res = await api.get("/reviews", {
        params: { target_type: targetType, target_id: targetId },
      });
      setReviews(res.data || []);
    } catch (err) {
      console.error("Gagal mengambil review", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (targetType && targetId) {
      fetchReviews();
    }
  }, [targetType, targetId]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    // 1. Anti-Bot Honeypot Trap
    if (honeypot.trim()) {
      // Silently ignore or simulate success for automated bots
      toast.success("Ulasan Anda telah diproses.");
      setShowForm(false);
      return;
    }

    // 2. Submission Cooldown Rate Limiting (Minimum 5 seconds between reviews)
    const now = Date.now();
    if (now - lastSubmitTime < 5000) {
      toast.error("Mohon tunggu beberapa detik sebelum mengirim ulasan baru.");
      return;
    }

    // 3. Name Validation & Length Restriction
    const trimmedName = name.trim();
    if (!trimmedName || trimmedName.length < 2) {
      toast.error("Nama wajib diisi minimal 2 karakter");
      return;
    }
    if (trimmedName.length > 60) {
      toast.error("Nama maksimal 60 karakter");
      return;
    }

    // 4. Rating Validation
    if (!rating || rating < 1 || rating > 5) {
      toast.error("Silakan pilih rating 1-5 bintang");
      return;
    }

    // 5. Anti-Spam Link & Suspicious URL Check
    const trimmedComment = comment.trim();
    if (/https?:\/\/|www\.|\.xyz|\.top|t\.me|wa\.me/i.test(trimmedComment)) {
      toast.error("Demi keamanan komunitas, ulasan tidak boleh memuat tautan atau link eksternal.");
      return;
    }
    if (trimmedComment.length > 500) {
      toast.error("Komentar maksimal 500 karakter");
      return;
    }

    try {
      setSubmitting(true);
      await api.post("/reviews", {
        target_type: targetType,
        target_id: targetId,
        name: trimmedName,
        rating,
        comment: trimmedComment,
        hp_check: honeypot, // send to backend for server-side verification as well
      });
      setLastSubmitTime(Date.now());
      toast.success("Ulasan berhasil dikirim! Terima kasih.");
      setName("");
      setComment("");
      setRating(5);
      setShowForm(false);
      fetchReviews();
      if (onReviewAdded) onReviewAdded();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Gagal mengirim ulasan");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6" data-testid="reviews-section">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-['Sora'] font-bold text-lg text-[#0B2A6F]">
            Ulasan Pengguna ({reviews.length})
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Pengalaman nyata dari pengunjung dan murid renang
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowForm(!showForm)}
          className={`rounded-full gap-2 text-xs font-bold h-9 px-4 transition-all shadow-2xs cursor-pointer ${
            showForm
              ? "bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200"
              : "border-slate-200 bg-white hover:border-[#0B2A6F] hover:bg-slate-50 text-[#0B2A6F]"
          }`}
          data-testid="toggle-add-review-btn"
        >
          <MessageSquarePlus className="w-3.5 h-3.5 text-[#0B2A6F]" />
          <span>{showForm ? "Batal" : "Tulis Ulasan"}</span>
        </Button>
      </div>

      {/* Add Review Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="p-5 rounded-[24px] bg-slate-50 border border-slate-200 space-y-4 animate-in fade-in shadow-xs"
          data-testid="add-review-form"
        >
          <h4 className="font-['Sora'] font-bold text-sm text-[#0B2A6F]">
            Berikan Ulasan & Penilaian
          </h4>

          {/* Star selector */}
          <div>
            <label className="text-xs font-semibold text-[#0B2A6F] block mb-1">
              Rating Bintang
            </label>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  type="button"
                  key={star}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-0.5 focus:outline-none transition-transform hover:scale-110"
                  data-testid={`star-${star}`}
                >
                  <Star
                    className={`w-5 h-5 ${
                      (hoverRating || rating) >= star
                        ? "fill-[#FF6B00] text-[#FF6B00]"
                        : "text-amber-200"
                    }`}
                  />
                </button>
              ))}
              <span className="text-xs font-bold text-[#0B2A6F] ml-2 tabular-nums">
                {rating} / 5
              </span>
            </div>
          </div>

          {/* Honeypot Anti-Bot Field (Hidden from real users, traps automated spam bots) */}
          <div className="hidden" aria-hidden="true" style={{ display: "none" }}>
            <label htmlFor="website_hp">Jangan isi kolom ini jika Anda manusia</label>
            <input
              id="website_hp"
              type="text"
              name="website_hp"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-[#0B2A6F]">
                  Nama Lengkap / Panggilan *
                </label>
                <span className="text-[10px] text-slate-400">Maks. 60 huruf</span>
              </div>
              <Input
                placeholder="Contoh: Andi Pratama"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={60}
                required
                className="h-10 text-xs rounded-full border-slate-200 bg-white focus-visible:ring-[#0B2A6F]"
                data-testid="review-name-input"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-[#0B2A6F]">
                Komentar & Pengalaman Anda
              </label>
              <span className={`text-[10px] font-medium ${comment.length > 450 ? "text-amber-600" : "text-slate-400"}`}>
                {comment.length} / 500
              </span>
            </div>
            <Textarea
              placeholder="Ceritakan pengalaman Anda mengenai kebersihan fasilitas, pelatih, keramahan staf, atau suasana..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={500}
              rows={3}
              className="text-xs rounded-2xl border-slate-200 bg-white focus-visible:ring-[#0B2A6F]"
              data-testid="review-comment-input"
            />
          </div>

          {/* Security & Action Footer */}
          <div className="pt-2 border-t border-slate-200/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 bg-emerald-50/80 border border-emerald-200/60 px-3 py-1 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Proteksi Anti-Bot, XSS & Filter Tautan Spam</span>
            </div>

            <div className="flex items-center justify-end gap-2 w-full sm:w-auto">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowForm(false)}
                className="h-9 px-4 rounded-full text-xs font-semibold border-slate-200 hover:bg-slate-100 cursor-pointer"
              >
                Batal
              </Button>
              <Button
                type="submit"
                variant="navy"
                size="sm"
                disabled={submitting}
                className="h-9 px-5 rounded-full text-xs font-bold shadow-sm cursor-pointer"
                data-testid="submit-review-btn"
              >
                {submitting ? "Memverifikasi..." : "Kirim Ulasan"}
              </Button>
            </div>
          </div>
        </form>
      )}

      {/* Reviews List */}
      {loading ? (
        <div className="py-6 text-center text-slate-400 text-xs">
          Memuat ulasan...
        </div>
      ) : reviews.length === 0 ? (
        <div className="py-8 text-center rounded-[20px] bg-slate-50 border border-slate-200 p-6">
          <Star className="w-6 h-6 text-amber-400 mx-auto mb-1.5" />
          <p className="text-xs font-semibold text-[#0B2A6F]">Belum ada ulasan</p>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Jadilah orang pertama yang memberikan ulasan dan rating untuk tempat ini.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="p-4 rounded-[20px] bg-white border border-slate-200 shadow-xs"
              data-testid={`review-item-${rev.id}`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-[#0B2A6F] flex items-center justify-center text-[#D4FF00] font-bold text-xs shadow-xs">
                    {rev.name ? rev.name.charAt(0).toUpperCase() : "U"}
                  </div>
                  <div>
                    <h5 className="font-['Sora'] font-bold text-xs sm:text-sm text-[#0B2A6F]">{rev.name}</h5>
                    <div className="flex items-center gap-1 text-[11px] text-slate-400">
                      <Calendar className="w-3 h-3" />
                      <span>{new Date(rev.created_at).toLocaleDateString("id-ID")}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900">
                  <Star className="w-3.5 h-3.5 fill-[#FF5722] text-[#FF5722]" />
                  <span className="text-xs font-bold tabular-nums">{rev.rating}</span>
                </div>
              </div>

              {rev.comment && (
                <p className="text-xs text-slate-600 mt-2.5 leading-relaxed pl-10.5">
                  "{rev.comment}"
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
