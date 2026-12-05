import {
  ClipboardList,
  Clock,
  CheckCircle,
  XCircle,
  Package,
  Truck,
} from "lucide-react";

import { useQuery } from "@tanstack/react-query";
import { getMoverDashboard } from "../services/moverDashboardService";

// بطاقة الإحصائيات
function StatCard({ title, value, icon: Icon, color, description }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-gray-500">{title}</p>

          <h3 className="mt-3 text-3xl font-bold text-[#172033]">
            {value ?? 0}
          </h3>

          <p className="mt-2 text-xs text-gray-400">{description}</p>
        </div>

        <div className={`rounded-xl p-4 ${color}`}>
          <Icon size={25} />
        </div>
      </div>
    </div>
  );
}

export default function MoverDashboardPage() {
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["mover-dashboard"],
    queryFn: getMoverDashboard,
  });

  // حالة التحميل
  if (isLoading) {
    return (
      <div className="py-20 text-center text-gray-500">
        جارٍ تحميل لوحة التحكم...
      </div>
    );
  }

  // حالة الخطأ
  if (isError) {
    return (
      <div className="rounded-xl bg-red-50 p-5 text-red-600">
        <p className="font-bold">حدث خطأ أثناء تحميل البيانات</p>

        <p className="mt-2 text-sm">
          {error?.response?.data?.message || error.message}
        </p>

        <button
          onClick={() => refetch()}
          className="mt-4 rounded-lg bg-red-600 px-5 py-2 text-white"
        >
          إعادة المحاولة
        </button>
      </div>
    );
  }

  const summary = data?.summary || {};
  const decision = summary.byDecision || {};
  const stages = summary.byExecutionStage || {};

  return (
    <div className="space-y-7" dir="rtl">
      {/* العنوان */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">الرئيسية</h1>

          <p className="mt-2 text-sm text-gray-500">
            مرحباً بك في لوحة موظف النقل. إليك ملخص نشاطك.
          </p>
        </div>

        <button
          onClick={() => refetch()}
          disabled={isFetching}
          className="rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-bold text-primary hover:bg-gray-50 disabled:opacity-50"
        >
          {isFetching ? "جارٍ التحديث..." : "تحديث البيانات"}
        </button>
      </div>

      {/* إحصائيات الطلبات */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="إجمالي الطلبات"
          value={summary.assignedOrders}
          icon={ClipboardList}
          color="bg-blue-100 text-blue-700"
          description="جميع الطلبات المسندة إليك"
        />

        <StatCard
          title="قيد الانتظار"
          value={decision.PENDING}
          icon={Clock}
          color="bg-yellow-100 text-yellow-700"
          description="تحتاج إلى اتخاذ قرار"
        />

        <StatCard
          title="الطلبات المقبولة"
          value={decision.ACCEPTED}
          icon={CheckCircle}
          color="bg-green-100 text-green-700"
          description="الطلبات التي وافقت عليها"
        />

        <StatCard
          title="الطلبات المرفوضة"
          value={decision.REJECTED}
          icon={XCircle}
          color="bg-red-100 text-red-700"
          description="الطلبات التي رفضتها"
        />
      </div>

      {/* مراحل التنفيذ */}
      <div>
        <h2 className="mb-4 text-lg font-bold text-[#172033]">
          مراحل تنفيذ الطلبات
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="لم يبدأ التنفيذ"
            value={stages.NOT_STARTED}
            icon={Clock}
            color="bg-gray-100 text-gray-700"
            description="طلبات لم يبدأ العمل عليها"
          />

          <StatCard
            title="قيد التغليف"
            value={stages.PACKING}
            icon={Package}
            color="bg-purple-100 text-purple-700"
            description="طلبات يجري تجهيزها"
          />

          <StatCard
            title="في الطريق"
            value={stages.ON_THE_WAY}
            icon={Truck}
            color="bg-cyan-100 text-cyan-700"
            description="طلبات قيد النقل"
          />

          <StatCard
            title="تم التسليم"
            value={stages.DELIVERED}
            icon={CheckCircle}
            color="bg-green-100 text-green-700"
            description="طلبات تم تسليمها"
          />
        </div>
      </div>
    </div>
  );
}
