import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  ClipboardList,
  Clock,
  CheckCircle,
  Search,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import MoverOrderCard from "../components/MoverOrderCard";
import RejectOrderModal from "../components/RejectOrderModal";

import {
  getMoverOrders,
  decideMoverOrder,
} from "../services/moverOrderService";

// الصفحة الرئيسية لطلبات موظف النقل
export default function MoverOrdersPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [rejectOrder, setRejectOrder] = useState(null);
  const [actionError, setActionError] = useState("");

  // جلب الطلبات من API
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["mover-orders"],
    queryFn: () => getMoverOrders({ page: 1, limit: 100 }),
  });

  // بيانات الطلبات
  const orders = data?.items || [];

  // تحويل بيانات API إلى الشكل المستخدم في البطاقة
  const formattedOrders = useMemo(() => {
    return orders.map((order) => ({
      ...order,

      customer: order.customer?.name || order.customer?.fullName || "غير متوفر",

      phone: order.customer?.phone || "",

      from: order.pickupAddress || order.order?.pickupAddress || "غير متوفر",

      to: order.dropoffAddress || order.order?.dropoffAddress || "غير متوفر",

      date: order.scheduledAt
        ? new Date(order.scheduledAt).toLocaleDateString("ar")
        : "غير محدد",

      boxesCount: order.boxesCount ?? order.boxes?.length ?? 0,

      status: (order.moverDecision || "PENDING").toLowerCase(),
    }));
  }, [orders]);

  // تصنيف الطلبات
  const pendingOrders = formattedOrders.filter(
    (order) => order.status === "pending",
  );

  const acceptedOrders = formattedOrders.filter(
    (order) => order.status === "accepted",
  );

  // البحث واستبعاد الطلبات المرفوضة
  const filteredOrders = formattedOrders.filter((order) => {
    const matchesStatus = order.status !== "rejected";

    const searchValue = search.trim().toLowerCase();

    const matchesSearch =
      String(order.orderNumber || order.id || "")
        .toLowerCase()
        .includes(searchValue) ||
      order.customer.toLowerCase().includes(searchValue);

    return matchesStatus && matchesSearch;
  });

  // تنفيذ قرار القبول أو الرفض
  const decisionMutation = useMutation({
    mutationFn: decideMoverOrder,

    onSuccess: () => {
      setRejectOrder(null);
      setActionError("");

      queryClient.invalidateQueries({
        queryKey: ["mover-orders"],
      });

      queryClient.invalidateQueries({
        queryKey: ["mover-dashboard"],
      });
    },

    onError: (error) => {
      setActionError(
        error.response?.data?.message || "حدث خطأ أثناء تنفيذ العملية.",
      );
    },
  });

  // قبول الطلب
  const handleAccept = (order) => {
    const confirmed = window.confirm(
      `هل تريد قبول الطلب ${order.orderNumber || order.id}؟`,
    );

    if (!confirmed) return;

    setActionError("");

    decisionMutation.mutate({
      id: order.id,
      decision: "ACCEPTED",
    });
  };

  // رفض الطلب
  const handleReject = (id, reason) => {
    setActionError("");

    decisionMutation.mutate({
      id,
      decision: "REJECTED",
      rejectionReason: reason,
    });
  };

  // عرض تفاصيل الطلب
  const handleView = (order) => {
    window.alert(
      `رقم الطلب: ${order.orderNumber || order.id}\n` +
        `العميل: ${order.customer}\n` +
        `رقم الهاتف: ${order.phone || "غير متوفر"}\n` +
        `من: ${order.from}\n` +
        `إلى: ${order.to}`,
    );
  };

  // حالة التحميل
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl bg-white p-12 text-center">
        <LoaderCircle size={35} className="animate-spin text-primary" />

        <p className="mt-4 text-text-secondary">جارٍ تحميل الطلبات...</p>
      </div>
    );
  }

  // حالة الخطأ
  if (isError) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center">
        <AlertCircle size={35} className="mx-auto text-red-500" />

        <p className="mt-3 font-semibold text-red-600">
          {error?.response?.data?.message ||
            error?.message ||
            "تعذر تحميل الطلبات."}
        </p>

        <button
          onClick={() => refetch()}
          className="mt-4 rounded-xl bg-primary px-5 py-2 text-white"
        >
          إعادة المحاولة
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-7" dir="rtl">
      {/* عنوان الصفحة */}
      <div>
        <h1 className="text-2xl font-bold text-text-primary">
          الطلبات الواردة
        </h1>

        <p className="mt-2 text-sm text-text-secondary">
          استعرض طلبات النقل الجديدة واتخذ قرار القبول أو الرفض.
        </p>
      </div>

      {/* الإحصائيات */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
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
      <div className="rounded-2xl border border-gray-100 bg-white p-5">
        <div className="relative max-w-md">
          <Search
            size={19}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث برقم الطلب أو اسم العميل..."
            className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-4 pr-11 text-sm outline-none focus:border-primary"
          />
        </div>
      </div>

      {/* رسالة الخطأ عند تنفيذ إجراء */}
      {actionError && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
          {actionError}
        </div>
      )}

      {/* قائمة الطلبات */}
      <div>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-bold">الطلبات</h2>

          <span className="text-sm text-text-secondary">
            {filteredOrders.length} طلب
          </span>
        </div>

        {filteredOrders.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {filteredOrders.map((order) => (
              <MoverOrderCard
                key={order.id}
                order={order}
                onAccept={handleAccept}
                onReject={() => setRejectOrder(order)}
                onView={handleView}
                onExecution={(id) => navigate(`/mover/execution/${id}`)}
                isProcessing={decisionMutation.isPending}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-gray-100 bg-white p-12 text-center">
            <ClipboardList size={45} className="mx-auto mb-4 text-gray-300" />

            <h3 className="text-lg font-bold">لا توجد طلبات</h3>

            <p className="mt-2 text-sm text-text-secondary">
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

// بطاقة الإحصائيات
function StatCard({ title, value, icon: Icon, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    yellow: "bg-yellow-50 text-yellow-600",
    green: "bg-green-50 text-green-600",
  };

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-text-secondary">{title}</p>

          <h3 className="mt-2 text-3xl font-bold font-english">{value}</h3>
        </div>

        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl ${colors[color]}`}
        >
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
}
