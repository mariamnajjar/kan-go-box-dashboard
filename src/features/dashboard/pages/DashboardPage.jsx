import { useQuery } from "@tanstack/react-query";
import {
  ShoppingBag,
  Users,
  Truck,
  Clock,
  CheckCircle,
  XCircle,
  LoaderCircle,
  AlertCircle,
  ArrowUpLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { getAdminDashboard } from "../services/dashboardService";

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

export default function DashboardPage() {
  const navigate = useNavigate();

  // جلب بيانات لوحة التحكم
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: getAdminDashboard,
  });

  // بيانات الطلبات والمستخدمين وشركات النقل
  const orders = data?.orders;
  const customers = data?.customers;
  const movers = data?.movers;

  // إحصائيات الطلبات
  const totalOrders = orders?.total ?? 0;

  const pendingOrders = orders?.byDecision?.PENDING ?? 0;
  const acceptedOrders = orders?.byDecision?.ACCEPTED ?? 0;
  const rejectedOrders = orders?.byDecision?.REJECTED ?? 0;

  const packingOrders = orders?.byExecutionStage?.PACKING ?? 0;
  const onTheWayOrders = orders?.byExecutionStage?.ON_THE_WAY ?? 0;
  const deliveredOrders = orders?.byExecutionStage?.DELIVERED ?? 0;

  const inProgressOrders = packingOrders + onTheWayOrders;

  // إحصائيات المستخدمين وشركات النقل
  const totalUsers = customers?.total ?? 0;
  const totalMovers = movers?.total ?? 0;

  return (
    <div className="space-y-7" dir="rtl">
      {/* الترحيب */}
      <div>
        <h1 className="text-2xl font-bold text-[#172033]">الرئيسية</h1>

        <p className="mt-2 text-sm text-gray-500">
          مرحباً بك في لوحة تحكم Kan Go Box. إليك ملخصاً عن نشاط المنصة.
        </p>
      </div>

      {/* حالة التحميل */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-gray-100 bg-white py-16">
          <LoaderCircle size={36} className="animate-spin text-[#0017B2]" />

          <p className="mt-4 text-sm text-gray-500">
            جارٍ تحميل إحصائيات لوحة التحكم...
          </p>
        </div>
      )}

      {/* حالة الخطأ */}
      {isError && (
        <div className="rounded-2xl border border-red-100 bg-white p-8 text-center">
          <AlertCircle size={36} className="mx-auto text-red-500" />

          <p className="mt-3 font-semibold text-gray-800">
            تعذر تحميل بيانات لوحة التحكم
          </p>

          <p className="mt-2 text-sm text-gray-500">
            {error?.response?.data?.message ||
              error?.message ||
              "حدث خطأ أثناء الاتصال بالخادم."}
          </p>

          <button
            onClick={() => refetch()}
            className="mt-5 rounded-xl bg-[#0017B2] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      {/* الإحصائيات */}
      {!isLoading && !isError && data && (
        <>
          {/* إحصائيات الطلبات */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="إجمالي الطلبات"
              value={totalOrders}
              icon={ShoppingBag}
              color="bg-blue-100 text-blue-700"
              description="جميع الطلبات المسجلة"
            />

            <StatCard
              title="الطلبات قيد الانتظار"
              value={pendingOrders}
              icon={Clock}
              color="bg-yellow-100 text-yellow-700"
              description="تحتاج إلى متابعة"
            />

            <StatCard
              title="الطلبات المقبولة"
              value={acceptedOrders}
              icon={CheckCircle}
              color="bg-green-100 text-green-700"
              description="تم قبولها من شركات النقل"
            />

            <StatCard
              title="الطلبات المرفوضة"
              value={rejectedOrders}
              icon={XCircle}
              color="bg-red-100 text-red-700"
              description="الطلبات التي تم رفضها"
            />
          </div>

          {/* ملخص إضافي */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="إجمالي المستخدمين"
              value={totalUsers}
              icon={Users}
              color="bg-cyan-100 text-cyan-700"
              description="حسابات العملاء المسجلة"
            />

            <StatCard
              title="شركات النقل"
              value={totalMovers}
              icon={Truck}
              color="bg-blue-100 text-blue-700"
              description="إجمالي شركات النقل"
            />

            <StatCard
              title="الطلبات قيد التنفيذ"
              value={inProgressOrders}
              icon={Truck}
              color="bg-purple-100 text-purple-700"
              description="التعبئة والطلبات في الطريق"
            />

            <StatCard
              title="الطلبات المسلّمة"
              value={deliveredOrders}
              icon={CheckCircle}
              color="bg-green-100 text-green-700"
              description="الطلبات التي تم تسليمها"
            />
          </div>

          {/* أحدث الطلبات */}
          <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-gray-100 p-5">
              <div>
                <h2 className="font-bold text-[#172033]">أحدث الطلبات</h2>

                <p className="mt-1 text-sm text-gray-500">
                  متابعة الطلبات المسجلة في المنصة
                </p>
              </div>

              <button
                onClick={() => navigate("/admin/orders")}
                className="flex items-center gap-2 text-sm font-semibold text-[#0017B2] transition hover:text-blue-700"
              >
                عرض الكل
                <ArrowUpLeft size={17} />
              </button>
            </div>

            <div className="flex flex-col items-center justify-center px-5 py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-[#0017B2]">
                <ShoppingBag size={27} />
              </div>

              <p className="mt-3 font-semibold text-gray-700">
                قائمة أحدث الطلبات غير متاحة حالياً
              </p>

              <p className="mt-2 text-sm text-gray-500">
                ستظهر الطلبات هنا بعد اكتمال ربط واجهة إدارة الطلبات.
              </p>

              <button
                onClick={() => navigate("/admin/orders")}
                className="mt-5 rounded-xl bg-[#0017B2] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
              >
                الانتقال إلى إدارة الطلبات
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
