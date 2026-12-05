import {
  ClipboardList,
  Clock,
  CheckCircle,
  XCircle,
  Package,
  Truck,
  Users,
} from "lucide-react";

import { useQuery } from "@tanstack/react-query";
import { getMoverDashboard } from "../services/moverDashboardService";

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
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["mover-dashboard"],
    queryFn: getMoverDashboard,
  });

  if (isLoading) {
    return (
      <div className="py-20 text-center text-gray-500">
        جارٍ تحميل لوحة التحكم...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-xl bg-red-50 p-5 text-red-600">
        حدث خطأ أثناء تحميل البيانات:
        {error?.response?.data?.message || error.message}
      </div>
    );
  }

  const summary = data?.summary || {};
  const decision = summary.byDecision || {};
  const stages = summary.byExecutionStage || {};

  return (
    <div className="space-y-7" dir="rtl">
      {/* العنوان */}
      <div>
        <h1 className="text-2xl font-bold text-[#172033]">الرئيسية</h1>

        <p className="mt-2 text-sm text-gray-500">
          مرحباً بك في لوحة موظف النقل. إليك ملخص نشاطك.
        </p>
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
