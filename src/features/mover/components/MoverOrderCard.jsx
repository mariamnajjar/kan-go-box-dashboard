import {
  MapPin,
  CalendarDays,
  Package,
  User,
  Check,
  X,
  Eye,
  Truck,
} from "lucide-react";

export default function MoverOrderCard({
  order,
  onAccept,
  onReject,
  onView,
  onExecution,
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 md:p-6 shadow-sm hover:shadow-md transition">
      {/* رأس البطاقة */}
      <div className="flex items-center justify-between gap-3 mb-5">
        <div>
          <p className="text-xs text-text-secondary mb-1">رقم الطلب</p>

          <h3 className="font-bold text-primary font-english">{order.id}</h3>
        </div>

        <span
          className={`px-3 py-1.5 rounded-full text-xs font-bold ${
            order.status === "accepted"
              ? "bg-green-50 text-green-700"
              : "bg-yellow-50 text-yellow-700"
          }`}
        >
          {order.status === "accepted" ? "تم قبول الطلب" : "طلب جديد"}
        </span>
      </div>

      {/* بيانات العميل */}
      <div className="flex items-center gap-2 mb-5">
        <div className="w-10 h-10 bg-blue-50 text-primary rounded-full flex items-center justify-center">
          <User size={21} />
        </div>

        <div>
          <p className="font-bold text-sm">{order.customer}</p>
          <p className="text-xs text-text-secondary">{order.phone}</p>
        </div>
      </div>

      {/* مسار النقل */}
      <div className="bg-gray-50 rounded-xl p-4 space-y-4 mb-5">
        <div className="flex gap-3">
          <div className="text-green-600 mt-1">
            <MapPin size={19} />
          </div>

          <div>
            <p className="text-xs text-text-secondary mb-1">عنوان الانطلاق</p>

            <p className="text-sm font-semibold">{order.from}</p>
          </div>
        </div>

        <div className="border-r-2 border-dashed border-gray-300 h-4 mr-2" />

        <div className="flex gap-3">
          <div className="text-red-500 mt-1">
            <MapPin size={19} />
          </div>

          <div>
            <p className="text-xs text-text-secondary mb-1">عنوان الوصول</p>

            <p className="text-sm font-semibold">{order.to}</p>
          </div>
        </div>
      </div>

      {/* الموعد والصناديق */}
      <div className="grid grid-cols-2 gap-3 mb-5">
        <div className="bg-blue-50/70 rounded-xl p-3">
          <div className="flex items-center gap-2 text-primary mb-2">
            <CalendarDays size={17} />
            <span className="text-xs font-semibold">موعد النقل</span>
          </div>

          <p className="text-xs font-bold font-numbers">{order.date}</p>
        </div>

        <div className="bg-yellow-50/70 rounded-xl p-3">
          <div className="flex items-center gap-2 text-yellow-700 mb-2">
            <Package size={17} />
            <span className="text-xs font-semibold">الصناديق</span>
          </div>

          <p className="text-sm font-bold">{order.boxesCount} صناديق</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {order.status === "pending" ? (
          <>
            <button
              onClick={() => onAccept(order)}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white rounded-xl py-3 flex items-center justify-center gap-2 text-sm font-bold"
            >
              <Check size={18} />
              قبول الطلب
            </button>

            <button
              onClick={() => onReject(order)}
              className="flex-1 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl py-3 flex items-center justify-center gap-2 text-sm font-bold"
            >
              <X size={18} />
              رفض
            </button>
          </>
        ) : (
          <button
            onClick={() => onExecution(order.id)}
            className="flex-1 bg-primary hover:bg-blue-800 text-white rounded-xl py-3 flex items-center justify-center gap-2 text-sm font-bold"
          >
            <Truck size={18} />
            متابعة التنفيذ
          </button>
        )}

        <button
          onClick={() => onView(order)}
          className="px-4 bg-blue-50 hover:bg-blue-100 text-primary rounded-xl py-3"
          title="عرض التفاصيل"
        >
          <Eye size={19} />
        </button>
      </div>
    </div>
  );
}
