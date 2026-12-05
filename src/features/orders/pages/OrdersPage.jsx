import { useMemo, useState } from "react";
import {
  Search,
  Eye,
  Package,
  Clock,
  CheckCircle,
  Truck,
  XCircle,
  ClipboardList,
} from "lucide-react";

import useOrdersStore from "../stores/useOrdersStore";
import OrderDetailsModal from "../components/OrderDetailsModal";

const statusStyles = {
  pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
  accepted: "bg-blue-50 text-blue-700 border-blue-200",
  in_progress: "bg-purple-50 text-purple-700 border-purple-200",
  completed: "bg-green-50 text-green-700 border-green-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
};

const statusLabels = {
  pending: "قيد الانتظار",
  accepted: "مقبول",
  in_progress: "قيد التنفيذ",
  completed: "مكتمل",
  rejected: "مرفوض",
};

const filters = [
  { label: "الكل", value: "all" },
  { label: "قيد الانتظار", value: "pending" },
  { label: "مقبول", value: "accepted" },
  { label: "قيد التنفيذ", value: "in_progress" },
  { label: "مكتمل", value: "completed" },
  { label: "مرفوض", value: "rejected" },
];

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500 mb-2">{title}</p>

          <p className="text-2xl font-bold text-slate-800 font-numbers">
            {value}
          </p>
        </div>

        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}
        >
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
}

export default function OrdersPage() {
  // جلب الطلبات والإجراءات من Zustand Store
  const orders = useOrdersStore((state) => state.orders);

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);

  // تصفية الطلبات حسب البحث والحالة
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const searchValue = search.trim().toLowerCase();

      const matchesSearch =
        order.id?.toLowerCase().includes(searchValue) ||
        order.customer?.toLowerCase().includes(searchValue) ||
        order.phone?.includes(searchValue);

      const matchesFilter =
        activeFilter === "all" || order.status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [orders, search, activeFilter]);

  // حساب الإحصائيات
  const pendingCount = orders.filter(
    (order) => order.status === "pending",
  ).length;

  const acceptedCount = orders.filter(
    (order) => order.status === "accepted",
  ).length;

  const inProgressCount = orders.filter(
    (order) => order.status === "in_progress",
  ).length;

  const completedCount = orders.filter(
    (order) => order.status === "completed",
  ).length;

  const rejectedCount = orders.filter(
    (order) => order.status === "rejected",
  ).length;

  // حساب عدد الصناديق في الطلب
  const getBoxesCount = (boxes = []) => {
    return boxes.reduce((total, box) => total + Number(box.quantity || 0), 0);
  };

  return (
    <div className="space-y-7" dir="rtl">
      {/* عنوان الصفحة */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">إدارة الطلبات</h1>

          <p className="text-sm text-slate-500 mt-2">
            متابعة طلبات العملاء وحالات تنفيذها.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-slate-500">
          <ClipboardList size={18} />
          <span>
            إجمالي الطلبات:
            <span className="font-bold text-slate-800 mr-1 font-numbers">
              {orders.length}
            </span>
          </span>
        </div>
      </div>

      {/* الإحصائيات */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          title="قيد الانتظار"
          value={pendingCount}
          icon={Clock}
          color="bg-yellow-50 text-yellow-600"
        />

        <StatCard
          title="مقبولة"
          value={acceptedCount}
          icon={CheckCircle}
          color="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="قيد التنفيذ"
          value={inProgressCount}
          icon={Truck}
          color="bg-purple-50 text-purple-600"
        />

        <StatCard
          title="مكتملة"
          value={completedCount}
          icon={Package}
          color="bg-green-50 text-green-600"
        />
      </div>

      {/* ملخص الطلبات المرفوضة */}
      {rejectedCount > 0 && (
        <div className="bg-red-50 border border-red-100 rounded-xl p-4 flex items-center gap-3">
          <XCircle className="text-red-500 shrink-0" size={22} />

          <p className="text-sm text-red-700">
            يوجد <span className="font-bold font-numbers">{rejectedCount}</span>{" "}
            طلب مرفوض.
          </p>
        </div>
      )}

      {/* محتوى الجدول */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {/* البحث والفلترة */}
        <div className="p-5 border-b border-slate-100 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-800">جميع الطلبات</h2>

              <p className="text-sm text-slate-500 mt-1">
                عرض ومتابعة طلبات العملاء.
              </p>
            </div>

            {/* حقل البحث */}
            <div className="relative w-full md:max-w-sm">
              <Search
                size={19}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث برقم الطلب أو اسم العميل أو الهاتف..."
                className="w-full pr-10 pl-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition"
              />
            </div>
          </div>

          {/* أزرار الفلترة */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {filters.map((filter) => (
              <button
                key={filter.value}
                onClick={() => setActiveFilter(filter.value)}
                className={`shrink-0 px-4 py-2 rounded-lg text-sm font-semibold transition ${
                  activeFilter === filter.value
                    ? "bg-primary text-white shadow-sm"
                    : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {/* الجدول */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-right">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-sm">
                <th className="px-5 py-4 font-semibold">رقم الطلب</th>

                <th className="px-5 py-4 font-semibold">العميل</th>

                <th className="px-5 py-4 font-semibold">تاريخ الطلب</th>

                <th className="px-5 py-4 font-semibold">موعد النقل</th>

                <th className="px-5 py-4 font-semibold">عدد الصناديق</th>

                <th className="px-5 py-4 font-semibold">الحالة</th>

                <th className="px-5 py-4 font-semibold text-center">
                  التفاصيل
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {filteredOrders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50/70 transition">
                  {/* رقم الطلب */}
                  <td className="px-5 py-4">
                    <span className="font-english font-semibold text-primary text-sm">
                      {order.id}
                    </span>
                  </td>

                  {/* العميل */}
                  <td className="px-5 py-4">
                    <div>
                      <p className="font-semibold text-slate-800 text-sm">
                        {order.customer}
                      </p>

                      <p className="text-xs text-slate-400 mt-1 font-numbers">
                        {order.phone}
                      </p>
                    </div>
                  </td>

                  {/* تاريخ الطلب */}
                  <td className="px-5 py-4 text-sm text-slate-600">
                    {order.date || "—"}
                  </td>

                  {/* موعد النقل */}
                  <td className="px-5 py-4">
                    <div>
                      <p className="text-sm text-slate-700">
                        {order.date || "—"}
                      </p>

                      <p className="text-xs text-slate-400 mt-1 font-numbers">
                        {order.time || "—"}
                      </p>
                    </div>
                  </td>

                  {/* عدد الصناديق */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2 text-sm text-slate-700">
                      <Package size={17} className="text-slate-400" />

                      <span className="font-semibold font-numbers">
                        {getBoxesCount(order.boxes)}
                      </span>
                    </div>
                  </td>

                  {/* الحالة */}
                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center px-3 py-1.5 rounded-full border text-xs font-semibold ${
                        statusStyles[order.status] ||
                        "bg-slate-50 text-slate-600 border-slate-200"
                      }`}
                    >
                      {statusLabels[order.status] || "غير محدد"}
                    </span>
                  </td>

                  {/* التفاصيل */}
                  <td className="px-5 py-4 text-center">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-blue-50 text-primary hover:bg-blue-100 transition text-sm font-semibold"
                    >
                      <Eye size={17} />
                      التفاصيل
                    </button>
                  </td>
                </tr>
              ))}

              {/* لا توجد نتائج */}
              {filteredOrders.length === 0 && (
                <tr>
                  <td colSpan="7" className="py-16 text-center">
                    <div className="flex flex-col items-center gap-3 text-slate-400">
                      <div className="w-14 h-14 rounded-full bg-slate-50 flex items-center justify-center">
                        <Package size={27} />
                      </div>

                      <p className="font-semibold text-slate-600">
                        لا توجد طلبات
                      </p>

                      <p className="text-sm">
                        لم يتم العثور على طلبات تطابق البحث أو الفلتر المحدد.
                      </p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* عدد النتائج */}
        <div className="px-5 py-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm text-slate-500">
          <p>
            عرض{" "}
            <span className="font-bold text-slate-800 font-numbers">
              {filteredOrders.length}
            </span>{" "}
            من أصل{" "}
            <span className="font-bold text-slate-800 font-numbers">
              {orders.length}
            </span>{" "}
            طلب
          </p>

          <p>يتم تحديث الحالات تلقائياً عند تغييرها من لوحة الموظف.</p>
        </div>
      </div>

      {/* نافذة تفاصيل الطلب */}
      {selectedOrder && (
        <OrderDetailsModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
        />
      )}
    </div>
  );
}
