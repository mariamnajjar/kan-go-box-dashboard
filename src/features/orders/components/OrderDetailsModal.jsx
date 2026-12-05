import {
  X,
  MapPin,
  CalendarDays,
  Package,
  User,
  Phone,
  QrCode,
} from "lucide-react";

export default function OrderDetailsModal({ order, onClose }) {
  if (!order) return null;

  const boxes = order.boxes || [];
  const extraServices = order.extraServices || [];

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/40 flex items-start sm:items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-2xl rounded-2xl shadow-xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-xl font-bold">تفاصيل الطلب</h2>

            <p className="text-sm text-text-secondary mt-1 font-numbers">
              {order.id}
            </p>
          </div>

          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700"
          >
            <X size={23} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* بيانات العميل */}
          <section>
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <User size={19} className="text-primary" />
              بيانات العميل
            </h3>

            <div className="bg-gray-50 rounded-xl p-4 space-y-3">
              <p className="font-semibold">{order.customer}</p>

              <p className="text-sm text-text-secondary flex items-center gap-2">
                <Phone size={16} />

                <span className="font-numbers">
                  {order.phone || "غير متوفر"}
                </span>
              </p>
            </div>
          </section>

          {/* العناوين */}
          <section>
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <MapPin size={19} className="text-primary" />
              عناوين النقل
            </h3>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="bg-blue-50 p-4 rounded-xl">
                <p className="text-xs text-text-secondary mb-2">
                  عنوان الانطلاق
                </p>

                <p className="font-semibold">{order.from || "غير محدد"}</p>
              </div>

              <div className="bg-yellow-50 p-4 rounded-xl">
                <p className="text-xs text-text-secondary mb-2">عنوان الوصول</p>

                <p className="font-semibold">{order.to || "غير محدد"}</p>
              </div>
            </div>
          </section>

          {/* موعد النقل */}
          <section>
            <h3 className="font-bold mb-3 flex items-center gap-2">
              <CalendarDays size={19} className="text-primary" />
              موعد النقل
            </h3>

            <div className="bg-gray-50 p-4 rounded-xl space-y-2">
              <p className="font-semibold font-numbers">
                {order.date || "غير محدد"}
              </p>

              {order.time && (
                <p className="text-sm text-text-secondary font-numbers">
                  {order.time}
                </p>
              )}
            </div>
          </section>

          {/* الصناديق والخدمات */}
          <section>
            <h3 className="font-bold mb-3 flex items-center gap-2">
              <Package size={19} className="text-primary" />
              تفاصيل الحجز
            </h3>

            <div className="bg-gray-50 rounded-xl p-4 space-y-3">
              {boxes.length > 0 ? (
                boxes.map((box, index) => (
                  <div
                    key={box.id || index}
                    className="flex justify-between items-center text-sm"
                  >
                    <span>{box.name}</span>

                    <span className="font-bold font-numbers">
                      {box.quantity} ×
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-400">لا توجد صناديق مسجلة.</p>
              )}

              <div className="border-t pt-3">
                <p className="text-sm text-text-secondary mb-2">
                  الخدمات الإضافية
                </p>

                {extraServices.length > 0 ? (
                  extraServices.map((service, index) => (
                    <p key={index} className="text-sm mb-2">
                      • {typeof service === "string" ? service : service.name}
                    </p>
                  ))
                ) : (
                  <p className="text-sm text-gray-400">لا توجد خدمات إضافية</p>
                )}
              </div>
            </div>
          </section>

          {/* سبب رفض الطلب */}
          {order.status === "rejected" && (
            <section className="bg-red-50 border border-red-100 rounded-xl p-4">
              <h3 className="font-bold text-red-700 mb-2">سبب رفض الطلب</h3>

              <p className="text-sm text-red-600 leading-6">
                {order.rejectionReason || "لم يتم توضيح سبب الرفض."}
              </p>
            </section>
          )}

          {/* رمز الطلب */}
          <section>
            <h3 className="font-bold mb-3 flex items-center gap-2">
              <QrCode size={19} className="text-primary" />
              رمز الطلب
            </h3>

            <div className="border border-dashed rounded-xl p-6 flex flex-col items-center">
              <QrCode size={65} className="text-primary mb-3" />

              <p className="text-sm text-text-secondary">رقم الطلب</p>

              <p className="font-bold font-numbers mt-1">{order.id}</p>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="p-5 border-t">
          <button
            onClick={onClose}
            className="w-full bg-primary text-white rounded-xl py-3 font-bold hover:bg-blue-800 transition"
          >
            إغلاق
          </button>
        </div>
      </div>
    </div>
  );
}
