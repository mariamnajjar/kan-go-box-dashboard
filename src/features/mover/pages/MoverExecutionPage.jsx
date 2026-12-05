import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  ArrowRight,
  MapPin,
  CalendarDays,
  Package,
  User,
  Phone,
  CheckCircle,
  Clock,
  Truck,
  Box,
  Loader2,
  AlertCircle,
} from "lucide-react";

import {
  getMoverOrders,
  updateMoverOrderStage,
} from "../services/moverOrderService";

const steps = [
  {
    title: "قيد التغليف",
    description: "يتم تجهيز الصناديق وتغليف الأغراض.",
    icon: Box,
    stage: "PACKING",
  },
  {
    title: "في الطريق",
    description: "تم استلام الأغراض والانطلاق إلى عنوان الوصول.",
    icon: Truck,
    stage: "ON_THE_WAY",
  },
  {
    title: "تم التسليم",
    description: "تم تسليم جميع الأغراض إلى العميل.",
    icon: CheckCircle,
    stage: "DELIVERED",
  },
];

const stageIndex = {
  NOT_STARTED: 0,
  PACKING: 0,
  ON_THE_WAY: 1,
  DELIVERED: 2,
};

export default function MoverExecutionPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // جلب طلبات موظف النقل
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["mover-orders"],
    queryFn: () => getMoverOrders({ page: 1, limit: 100 }),
  });

  const orders = data?.items || [];

  // البحث عن الطلب باستخدام الرقم الداخلي
  const order = orders.find((item) => String(item.id) === String(id));

  // تحديث مرحلة التنفيذ
  const stageMutation = useMutation({
    mutationFn: updateMoverOrderStage,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["mover-orders"],
      });

      queryClient.invalidateQueries({
        queryKey: ["mover-dashboard"],
      });
    },
  });

  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl p-10 text-center">
        <Loader2 className="animate-spin mx-auto text-primary mb-3" size={35} />
        <p className="text-text-secondary">جارٍ تحميل بيانات الطلب...</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="bg-white rounded-2xl p-10 text-center">
        <AlertCircle size={40} className="mx-auto text-red-500 mb-3" />
        <h2 className="font-bold text-xl">تعذر تحميل الطلب</h2>
        <p className="text-sm text-text-secondary mt-2">
          {error?.response?.data?.message || "حدث خطأ أثناء جلب البيانات."}
        </p>
        <button
          onClick={() => navigate("/mover/orders")}
          className="mt-5 bg-primary text-white px-6 py-3 rounded-xl font-bold"
        >
          العودة إلى الطلبات
        </button>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="bg-white rounded-2xl p-10 text-center">
        <Package size={45} className="mx-auto text-gray-300 mb-4" />
        <h2 className="font-bold text-xl">لم يتم العثور على الطلب</h2>
        <p className="text-sm text-text-secondary mt-2">
          ربما لم يعد الطلب مسنداً إليك أو أن رقم الطلب غير صحيح.
        </p>
        <button
          onClick={() => navigate("/mover/orders")}
          className="mt-5 bg-primary text-white px-6 py-3 rounded-xl font-bold"
        >
          العودة إلى الطلبات
        </button>
      </div>
    );
  }

  // قد تكون بيانات الطلب داخل كائن order في استجابة API
  const details = order.order || order;

  const executionStage =
    order.executionStage || details.executionStage || "NOT_STARTED";

  const currentStep = stageIndex[executionStage] ?? 0;
  const CurrentIcon = steps[currentStep].icon;

  const handleNextStep = () => {
    let nextStage;

    if (executionStage === "NOT_STARTED") {
      nextStage = "PACKING";
    } else if (executionStage === "PACKING") {
      nextStage = "ON_THE_WAY";
    } else if (executionStage === "ON_THE_WAY") {
      nextStage = "DELIVERED";
    } else {
      return;
    }

    stageMutation.mutate({
      id: order.id,
      stage: nextStage,
      reason: "تم تحديث مرحلة تنفيذ الطلب بواسطة موظف النقل.",
    });
  };

  const customer =
    details.customer?.fullName || details.customer?.name || "غير متوفر";

  const phone = details.customer?.phone || details.phone || "غير متوفر";

  const pickupAddress = details.pickupAddress || details.from || "غير متوفر";

  const dropoffAddress = details.dropoffAddress || details.to || "غير متوفر";

  const scheduledAt = details.scheduledAt || details.pickupScheduledAt;

  const boxes = details.boxes || [];

  const services = details.extraServices || details.services || [];

  const orderNumber = details.orderNumber || order.orderNumber || order.id;

  const isDelivered = executionStage === "DELIVERED";

  return (
    <div className="space-y-7">
      {/* رأس الصفحة */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate("/mover/orders")}
          className="w-10 h-10 rounded-xl bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:text-primary"
        >
          <ArrowRight size={20} />
        </button>

        <div>
          <h1 className="text-2xl font-bold text-text-primary">تنفيذ الطلب</h1>
          <p className="text-sm text-text-secondary mt-1">
            متابعة مراحل تنفيذ طلب النقل وتحديث حالته.
          </p>
        </div>
      </div>

      {/* معلومات الطلب */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 md:p-6">
        <div className="flex flex-wrap justify-between items-center gap-3 border-b border-gray-100 pb-5 mb-5">
          <div>
            <p className="text-xs text-text-secondary mb-1">رقم الطلب</p>
            <h2 className="text-xl font-bold text-primary font-english">
              {orderNumber}
            </h2>
          </div>

          <span className="bg-blue-50 text-blue-700 rounded-full px-4 py-2 text-sm font-bold">
            {isDelivered
              ? "مكتمل"
              : executionStage === "NOT_STARTED"
                ? "مقبول"
                : "قيد التنفيذ"}
          </span>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <InfoItem icon={User} label="اسم العميل" value={customer} />
          <InfoItem icon={Phone} label="رقم الهاتف" value={phone} />
          <InfoItem
            icon={CalendarDays}
            label="تاريخ النقل"
            value={scheduledAt ? String(scheduledAt).slice(0, 10) : "غير محدد"}
          />
          <InfoItem
            icon={Clock}
            label="وقت النقل"
            value={details.time || "غير محدد"}
          />
        </div>
      </div>

      {/* مسار النقل */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 md:p-6">
        <h2 className="font-bold text-lg mb-5">مسار النقل</h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="bg-green-50 rounded-xl p-5">
            <div className="flex items-center gap-2 text-green-700 mb-3">
              <MapPin size={20} />
              <span className="text-sm font-bold">عنوان الانطلاق</span>
            </div>
            <p className="font-semibold">{pickupAddress}</p>
          </div>

          <div className="bg-blue-50 rounded-xl p-5">
            <div className="flex items-center gap-2 text-primary mb-3">
              <MapPin size={20} />
              <span className="text-sm font-bold">عنوان الوصول</span>
            </div>
            <p className="font-semibold">{dropoffAddress}</p>
          </div>
        </div>
      </div>

      {/* الصناديق والخدمات */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 md:p-6">
        <h2 className="font-bold text-lg mb-5 flex items-center gap-2">
          <Package className="text-primary" size={21} />
          الصناديق والخدمات الإضافية
        </h2>

        <div className="space-y-3">
          {boxes.length > 0 ? (
            boxes.map((box, index) => (
              <div
                key={box.id || index}
                className="flex justify-between items-center bg-gray-50 rounded-xl p-4"
              >
                <span className="text-sm font-semibold">
                  {box.name || box.boxType?.name || "صندوق"}
                </span>

                <span className="bg-blue-50 text-primary rounded-lg px-3 py-1 font-bold">
                  {box.quantity || 1}
                </span>
              </div>
            ))
          ) : (
            <p className="text-sm text-gray-400">
              لا توجد تفاصيل صناديق متاحة.
            </p>
          )}
        </div>

        <div className="border-t border-gray-100 mt-5 pt-5">
          <p className="text-sm text-text-secondary mb-3">الخدمات الإضافية</p>

          {services.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {services.map((service, index) => (
                <span
                  key={service.id || index}
                  className="bg-yellow-50 text-yellow-800 px-3 py-2 rounded-lg text-sm font-semibold"
                >
                  {typeof service === "string"
                    ? service
                    : service.name || "خدمة إضافية"}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400">لا توجد خدمات إضافية.</p>
          )}
        </div>
      </div>

      {/* مراحل التنفيذ */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 md:p-7">
        <div className="mb-7">
          <h2 className="font-bold text-lg">مراحل تنفيذ الطلب</h2>
          <p className="text-sm text-text-secondary mt-1">
            حدّث حالة الطلب عند الانتقال إلى المرحلة التالية.
          </p>
        </div>

        {/* شريط التقدم */}
        <div className="grid grid-cols-3 gap-2 mb-8">
          {steps.map((step, index) => {
            const StepIcon = step.icon;
            const completed = index < currentStep;
            const active = index === currentStep;

            return (
              <div key={step.title} className="text-center">
                <div
                  className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center mb-3 ${
                    completed
                      ? "bg-green-100 text-green-700"
                      : active
                        ? "bg-primary text-white"
                        : "bg-gray-100 text-gray-400"
                  }`}
                >
                  {completed ? (
                    <CheckCircle size={23} />
                  ) : (
                    <StepIcon size={23} />
                  )}
                </div>

                <p
                  className={`text-xs sm:text-sm font-bold ${
                    active || completed ? "text-primary" : "text-gray-400"
                  }`}
                >
                  {step.title}
                </p>
              </div>
            );
          })}
        </div>

        {/* المرحلة الحالية */}
        <div className="bg-blue-50/70 rounded-2xl p-5 md:p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-11 h-11 bg-white rounded-xl flex items-center justify-center text-primary">
              <CurrentIcon size={23} />
            </div>

            <div>
              <p className="text-xs text-text-secondary">المرحلة الحالية</p>
              <h3 className="font-bold text-primary">
                {steps[currentStep].title}
              </h3>
            </div>
          </div>

          <p className="text-sm text-text-secondary leading-6">
            {steps[currentStep].description}
          </p>

          {stageMutation.isError && (
            <div className="mt-4 bg-red-50 text-red-700 rounded-xl p-3 text-sm">
              {stageMutation.error?.response?.data?.message ||
                "حدث خطأ أثناء تحديث مرحلة الطلب."}
            </div>
          )}

          {stageMutation.isSuccess && (
            <div className="mt-4 bg-green-50 text-green-700 rounded-xl p-3 text-sm">
              تم تحديث مرحلة الطلب بنجاح.
            </div>
          )}

          {!isDelivered ? (
            <button
              onClick={handleNextStep}
              disabled={stageMutation.isPending}
              className="mt-5 w-full sm:w-auto bg-primary hover:bg-blue-800 disabled:opacity-50 text-white px-7 py-3 rounded-xl font-bold transition flex items-center justify-center gap-2"
            >
              {stageMutation.isPending ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  جارٍ التحديث...
                </>
              ) : executionStage === "NOT_STARTED" ? (
                "بدء تجهيز الصناديق"
              ) : executionStage === "PACKING" ? (
                "بدء الرحلة"
              ) : (
                "تأكيد إتمام التسليم"
              )}
            </button>
          ) : (
            <div className="mt-5 bg-green-100 text-green-700 rounded-xl p-4 flex items-center gap-2 font-bold">
              <CheckCircle size={21} />
              تم إكمال الطلب بنجاح.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-10 h-10 bg-blue-50 text-primary rounded-xl flex items-center justify-center shrink-0">
        <Icon size={20} />
      </div>

      <div>
        <p className="text-xs text-text-secondary mb-1">{label}</p>
        <p className="text-sm font-bold">{value || "غير متوفر"}</p>
      </div>
    </div>
  );
}
