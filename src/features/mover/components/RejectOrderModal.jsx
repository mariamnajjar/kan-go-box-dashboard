import { useState } from "react";
import { X, AlertTriangle } from "lucide-react";

export default function RejectOrderModal({ order, onClose, onConfirm }) {
  const [reason, setReason] = useState("");

  if (!order) return null;

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!reason.trim()) return;

    onConfirm(order.id, reason);
    setReason("");
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/40 flex items-start sm:items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-5 border-b">
          <h2 className="font-bold text-lg">رفض الطلب</h2>

          <button onClick={onClose} className="text-gray-400">
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5">
          <div className="bg-red-50 text-red-600 rounded-xl p-4 flex gap-3 mb-5">
            <AlertTriangle size={22} className="shrink-0" />

            <p className="text-sm leading-6">
              أنت على وشك رفض الطلب رقم {order.id}. يرجى توضيح سبب الرفض.
            </p>
          </div>

          <label className="block font-semibold text-sm mb-2">سبب الرفض</label>

          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            required
            minLength={5}
            rows={4}
            placeholder="اكتب سبب رفض الطلب..."
            className="w-full border border-gray-200 rounded-xl p-4 outline-none focus:border-primary resize-none"
          />

          <div className="flex gap-3 mt-5">
            <button
              type="submit"
              className="flex-1 bg-red-600 hover:bg-red-700 text-white rounded-xl py-3 font-bold"
            >
              تأكيد الرفض
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-5 border border-gray-200 rounded-xl font-semibold"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
