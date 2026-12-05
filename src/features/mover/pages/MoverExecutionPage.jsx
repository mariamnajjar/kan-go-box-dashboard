import { useParams, useNavigate } from "react-router-dom";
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
} from "lucide-react";

import useOrdersStore from "../../orders/stores/useOrdersStore";

const steps = [
  {
    title: "قيد التغليف",
    description: "يتم تجهيز الصناديق وتغليف الأغراض.",
    icon: Box,
  },
  {
    title: "في الطريق",
    description: "تم استلام الأغراض والانطلاق إلى عنوان الوصول.",
    icon: Truck,
  },
  {
    title: "تم التسليم",
    description: "تم تسليم جميع الأغراض إلى العميل.",
    icon: CheckCircle,
  },
];

export default function MoverExecutionPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  // قراءة الطلب من Zustand
  const order = useOrdersStore((state) =>
    state.orders.find((item) => item.id === id),
  );

  // دالة تحديث مرحلة التنفيذ
  const updateOrderStep = useOrdersStore((state) => state.updateOrderStep);

  // التحقق من وجود الطلب
  if (!order) {
    return (
      <div className="bg-white rounded-2xl p-10 text-center">
        <Package size={45} className="mx-auto text-gray-300 mb-4" />

        <h2 className="font-bold text-xl">لم يتم العثور على الطلب</h2>

        <p className="text-sm text-text-secondary mt-2">
          ربما تم حذف الطلب أو أن رقم الطلب غير صحيح.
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

  const currentStep = steps[order.currentStep] || steps[0];
  const CurrentIcon = currentStep.icon;

  const handleNextStep = () => {
    const nextStep = order.currentStep + 1;

    if (nextStep < steps.length) {
      updateOrderStep(order.id, nextStep);
    }
  };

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
              {order.id}
            </h2>
          </div>

          <span className="bg-blue-50 text-blue-700 rounded-full px-4 py-2 text-sm font-bold">
            {order.status === "completed"
              ? "مكتمل"
              : order.status === "in_progress"
                ? "قيد التنفيذ"
                : "مقبول"}
          </span>
        </div>

        <div className="grid sm:grid-cols-2 gap-5">
          <InfoItem icon={User} label="اسم العميل" value={order.customer} />

          <InfoItem icon={Phone} label="رقم الهاتف" value={order.phone} />

          <InfoItem
            icon={CalendarDays}
            label="تاريخ النقل"
            value={order.date}
          />

          <InfoItem
            icon={Clock}
            label="وقت النقل"
            value={order.time || "غير محدد"}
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

            <p className="font-semibold">{order.from}</p>
          </div>

          <div className="bg-blue-50 rounded-xl p-5">
            <div className="flex items-center gap-2 text-primary mb-3">
              <MapPin size={20} />
              <span className="text-sm font-bold">عنوان الوصول</span>
            </div>

            <p className="font-semibold">{order.to}</p>
          </div>
        </div>
      </div>

      {/* تفاصيل الصناديق */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 md:p-6">
        <h2 className="font-bold text-lg mb-5 flex items-center gap-2">
          <Package className="text-primary" size={21} />
          الصناديق والخدمات الإضافية
        </h2>

        <div className="space-y-3">
          {order.boxes.map((box, index) => (
            <div
              key={index}
              className="flex justify-between items-center bg-gray-50 rounded-xl p-4"
            >
              <span className="text-sm font-semibold">{box.name}</span>

              <span className="bg-blue-50 text-primary rounded-lg px-3 py-1 font-bold">
                {box.quantity}
              </span>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-100 mt-5 pt-5">
          <p className="text-sm text-text-secondary mb-3">الخدمات الإضافية</p>

          {order.extraServices?.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {order.extraServices.map((service, index) => (
                <span
                  key={index}
                  className="bg-yellow-50 text-yellow-800 px-3 py-2 rounded-lg text-sm font-semibold"
                >
                  {service}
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
            const completed = index < order.currentStep;
            const active = index === order.currentStep;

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

              <h3 className="font-bold text-primary">{currentStep.title}</h3>
            </div>
          </div>

          <p className="text-sm text-text-secondary leading-6">
            {currentStep.description}
          </p>

          {order.currentStep < steps.length - 1 ? (
            <button
              onClick={handleNextStep}
              className="mt-5 w-full sm:w-auto bg-primary hover:bg-blue-800 text-white px-7 py-3 rounded-xl font-bold transition"
            >
              {order.currentStep === 0 ? "بدء الرحلة" : "تأكيد إتمام التسليم"}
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

        <p className="text-sm font-bold">{value}</p>
      </div>
    </div>
  );
}
