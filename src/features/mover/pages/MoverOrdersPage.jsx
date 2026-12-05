import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ClipboardList, Clock, CheckCircle, Search } from "lucide-react";

import MoverOrderCard from "../components/MoverOrderCard";
import RejectOrderModal from "../components/RejectOrderModal";

import useOrdersStore from "../../orders/stores/useOrdersStore";

export default function MoverOrdersPage() {
  const navigate = useNavigate();

  // قراءة الطلبات والدوال من Zustand
  const orders = useOrdersStore((state) => state.orders);
  const acceptOrder = useOrdersStore((state) => state.acceptOrder);
  const rejectOrderAction = useOrdersStore((state) => state.rejectOrder);

  const [search, setSearch] = useState("");
  const [rejectOrder, setRejectOrder] = useState(null);

  // الطلبات بانتظار القرار
  const pendingOrders = orders.filter((order) => order.status === "pending");

  // الطلبات المقبولة
  const acceptedOrders = orders.filter((order) => order.status === "accepted");

  // البحث في الطلبات غير المرفوضة
  const filteredOrders = orders.filter(
    (order) =>
      order.status !== "rejected" &&
      (order.customer.includes(search) ||
        order.id.toLowerCase().includes(search.toLowerCase())),
  );

  // قبول الطلب
  const handleAccept = (order) => {
    const confirmed = window.confirm(`هل تريد قبول الطلب ${order.id}؟`);

    if (confirmed) {
      acceptOrder(order.id);
    }
  };

  // رفض الطلب
  const handleReject = (id, reason) => {
    rejectOrderAction(id, reason);
    setRejectOrder(null);
  };

  // عرض تفاصيل الطلب
  const handleView = (order) => {
    window.alert(
      `الطلب: ${order.id}\n` +
        `العميل: ${order.customer}\n` +
        `من: ${order.from}\n` +
        `إلى: ${order.to}`,
    );
  };

  return (
    <div className="space-y-7">
      {/* عنوان الصفحة */}
      <div>
        <h1 className="text-2xl font-bold text-text-primary">
          الطلبات الواردة
        </h1>

        <p className="text-sm text-text-secondary mt-2">
          استعرض طلبات النقل الجديدة واتخذ قرار القبول أو الرفض.
        </p>
      </div>

      {/* الإحصائيات */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="إجمالي الطلبات"
          value={orders.length}
          icon={ClipboardList}
          color="blue"
        />

        <StatCard
          title="طلبات بانتظار القرار"
          value={pendingOrders.length}
          icon={Clock}
          color="yellow"
        />

        <StatCard
          title="الطلبات المقبولة"
          value={acceptedOrders.length}
          icon={CheckCircle}
          color="green"
        />
      </div>

      {/* البحث */}
      <div className="bg-white p-5 rounded-2xl border border-gray-100">
        <div className="relative max-w-md">
          <Search
            size={19}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث برقم الطلب أو اسم العميل..."
            className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pr-11 pl-4 outline-none focus:border-primary text-sm"
          />
        </div>
      </div>

      {/* قائمة الطلبات */}
      <div>
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-lg">الطلبات</h2>

          <span className="text-sm text-text-secondary">
            {filteredOrders.length} طلب
          </span>
        </div>

        {filteredOrders.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredOrders.map((order) => (
              <MoverOrderCard
                key={order.id}
                order={{
                  ...order,
                  boxesCount: order.boxes.reduce(
                    (total, box) => total + box.quantity,
                    0,
                  ),
                }}
                onAccept={handleAccept}
                onReject={setRejectOrder}
                onView={handleView}
                onExecution={(id) => navigate(`/mover/execution/${id}`)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
            <ClipboardList size={45} className="mx-auto text-gray-300 mb-4" />

            <h3 className="font-bold text-lg">لا توجد طلبات</h3>

            <p className="text-sm text-text-secondary mt-2">
              لم يتم العثور على طلبات تطابق البحث.
            </p>
          </div>
        )}
      </div>

      {/* نافذة رفض الطلب */}
      <RejectOrderModal
        order={rejectOrder}
        onClose={() => setRejectOrder(null)}
        onConfirm={handleReject}
      />
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    yellow: "bg-yellow-50 text-yellow-600",
    green: "bg-green-50 text-green-600",
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-gray-100">
      <div className="flex justify-between items-center">
        <div>
          <p className="text-sm text-text-secondary">{title}</p>

          <h3 className="text-3xl font-bold mt-2 font-english">{value}</h3>
        </div>

        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center ${colors[color]}`}
        >
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
}
