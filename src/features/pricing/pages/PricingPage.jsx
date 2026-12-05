import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  DollarSign,
  Save,
  LoaderCircle,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

import {
  getAdminPricing,
  updateAdminPricing,
} from "../services/pricingService";

export default function PricingPage() {
  const queryClient = useQueryClient();

  const [price, setPrice] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  // جلب السعر الحالي
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ["admin-pricing"],
    queryFn: getAdminPricing,
  });

  // تعبئة حقل السعر عند وصول البيانات
  useEffect(() => {
    if (data?.boxRentalPrice !== undefined) {
      setPrice(String(data.boxRentalPrice));
    }
  }, [data]);

  // تحديث السعر باستخدام PATCH
  const updateMutation = useMutation({
    mutationFn: updateAdminPricing,

    onSuccess: async () => {
      setMessage("تم تحديث سعر الصندوق بنجاح.");
      setMessageType("success");

      // إعادة جلب السعر من الخادم
      await queryClient.invalidateQueries({
        queryKey: ["admin-pricing"],
      });
    },

    onError: (error) => {
      setMessage(
        error?.response?.data?.message ||
          error?.message ||
          "حدث خطأ أثناء تحديث السعر.",
      );

      setMessageType("error");
    },
  });

  // حفظ السعر
  const handleSubmit = (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    const numericPrice = Number(price);

    if (
      price.trim() === "" ||
      !Number.isFinite(numericPrice) ||
      numericPrice < 0
    ) {
      setMessage("يرجى إدخال سعر صحيح.");
      setMessageType("error");
      return;
    }

    updateMutation.mutate(numericPrice);
  };

  return (
    <div className="space-y-7" dir="rtl">
      {/* عنوان الصفحة */}
      <div>
        <h1 className="text-2xl font-bold text-[#172033]">إدارة الأسعار</h1>

        <p className="mt-2 text-sm text-gray-500">
          التحكم في سعر استئجار الصندوق على المنصة.
        </p>
      </div>

      {/* حالة التحميل */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center rounded-2xl bg-white py-16 shadow-sm">
          <LoaderCircle size={35} className="animate-spin text-[#0017B2]" />

          <p className="mt-4 text-sm text-gray-500">
            جارٍ تحميل السعر الحالي...
          </p>
        </div>
      )}

      {/* حالة الخطأ */}
      {isError && (
        <div className="rounded-2xl border border-red-100 bg-white p-8 text-center">
          <AlertCircle size={35} className="mx-auto text-red-500" />

          <p className="mt-3 font-semibold text-gray-800">
            تعذر تحميل سعر الصندوق
          </p>

          <p className="mt-2 text-sm text-gray-500">
            {error?.response?.data?.message ||
              error?.message ||
              "حدث خطأ أثناء الاتصال بالخادم."}
          </p>

          <button
            onClick={() => refetch()}
            className="mt-5 rounded-xl bg-[#0017B2] px-5 py-2.5 text-sm font-semibold text-white"
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      {/* محتوى الصفحة */}
      {!isLoading && !isError && data && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* السعر الحالي */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-[#0017B2]">
                <DollarSign size={25} />
              </div>

              <div>
                <h2 className="font-bold text-[#172033]">السعر الحالي</h2>

                <p className="mt-1 text-sm text-gray-500">
                  سعر استئجار الصندوق الواحد
                </p>
              </div>
            </div>

            <div className="mt-8">
              <p className="text-4xl font-bold text-[#0017B2]">
                {data.boxRentalPrice}
              </p>

              <p className="mt-2 text-sm text-gray-400">
                قيمة السعر المسجلة في النظام
              </p>
            </div>
          </div>

          {/* تعديل السعر */}
          <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
            <div>
              <h2 className="font-bold text-[#172033]">تعديل سعر الصندوق</h2>

              <p className="mt-1 text-sm text-gray-500">
                أدخل السعر الجديد ثم اضغط على حفظ.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  سعر استئجار الصندوق
                </label>

                <input
                  type="number"
                  min="0"
                  step="any"
                  value={price}
                  onChange={(e) => {
                    setPrice(e.target.value);
                    setMessage("");
                    setMessageType("");
                  }}
                  placeholder="أدخل السعر الجديد"
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none transition focus:border-[#0017B2] focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <button
                type="submit"
                disabled={updateMutation.isPending}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0017B2] px-5 py-3 font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {updateMutation.isPending ? (
                  <>
                    <LoaderCircle size={19} className="animate-spin" />
                    جارٍ الحفظ...
                  </>
                ) : (
                  <>
                    <Save size={19} />
                    حفظ السعر الجديد
                  </>
                )}
              </button>

              {/* رسالة النجاح أو الخطأ */}
              {message && (
                <div
                  className={`flex items-center gap-2 rounded-xl p-3 text-sm ${
                    messageType === "error"
                      ? "bg-red-50 text-red-700"
                      : "bg-green-50 text-green-700"
                  }`}
                >
                  {messageType === "error" ? (
                    <AlertCircle size={19} />
                  ) : (
                    <CheckCircle size={19} />
                  )}

                  {message}
                </div>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
