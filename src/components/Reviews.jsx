import React, { useState, useEffect } from "react";
import { Star, MessageSquarePlus, Calendar } from "lucide-react";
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
    if (!name.trim()) {
      toast.error("Silakan masukkan nama Anda");
      return;
    }
    if (!rating) {
      toast.error("Silakan pilih rating");
      return;
    }

    try {
      setSubmitting(true);
      await api.post("/reviews", {
        target_type: targetType,
        target_id: targetId,
        name: name.trim(),
        rating,
        comment: comment.trim(),
      });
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
          variant={showForm ? "outline" : "navy"}
          size="sm"
          onClick={() => setShowForm(!showForm)}
          className="rounded-full gap-1.5 text-xs font-semibold h-8.5 px-4 shadow-sm"
          data-testid="toggle-add-review-btn"
        >
          <MessageSquarePlus className="w-3.5 h-3.5" />
          {showForm ? "Batal" : "Tulis Ulasan"}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-[#0B2A6F] block mb-1">
                Nama Lengkap / Panggilan *
              </label>
              <Input
                placeholder="Contoh: Andi Pratama"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="h-10 text-xs rounded-full border-slate-200 bg-white focus-visible:ring-[#0B2A6F]"
                data-testid="review-name-input"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-[#0B2A6F] block mb-1">
              Komentar & Pengalaman Anda
            </label>
            <Textarea
              placeholder="Ceritakan pengalaman Anda mengenai kebersihan fasilitas, pelatih, keramahan staf, atau suasana..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={3}
              className="text-xs rounded-2xl border-slate-200 bg-white focus-visible:ring-[#0B2A6F]"
              data-testid="review-comment-input"
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setShowForm(false)}
              className="h-8.5 rounded-full text-xs border-slate-200"
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="navy"
              size="sm"
              disabled={submitting}
              className="h-8.5 rounded-full text-xs font-semibold"
              data-testid="submit-review-btn"
            >
              {submitting ? "Mengirim..." : "Kirim Ulasan"}
            </Button>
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
