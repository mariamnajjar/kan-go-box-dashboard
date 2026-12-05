import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { Search, Eye, Truck, RefreshCw, ClipboardList, X } from "lucide-react";

import {
  getAdminOrders,
  getAdminOrderDetails,
  assignMoverToOrder,
  updateAdminOrderStage,
} from "../services/orderService";

import { getAdminMovers } from "../../movers/services/moverService";

const decisionLabels = {
  PENDING: "بانتظار القرار",
  ACCEPTED: "مقبول",
  REJECTED: "مرفوض",
};

const stageLabels = {
  NOT_STARTED: "لم يبدأ",
  PACKING: "قيد التغليف",
  ON_THE_WAY: "في الطريق",
  DELIVERED: "تم التسليم",
};

const stages = ["NOT_STARTED", "PACKING", "ON_THE_WAY", "DELIVERED"];

export default function OrdersPage() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [decision, setDecision] = useState("");
  const [stage, setStage] = useState("");

  const [selectedOrderId, setSelectedOrderId] = useState(null);
  const [showAssign, setShowAssign] = useState(false);
  const [showStageForm, setShowStageForm] = useState(false);

  const [moverId, setMoverId] = useState("");
  const [newStage, setNewStage] = useState("PACKING");
  const [reason, setReason] = useState("");

  const [message, setMessage] = useState("");

  // جلب الطلبات
  const {
    data: ordersData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["admin-orders", search, decision, stage],
    queryFn: () =>
      getAdminOrders({
        page: 1,
        limit: 20,
        ...(search.trim() ? { orderNumber: search.trim() } : {}),
        ...(decision ? { moverDecision: decision } : {}),
        ...(stage ? { executionStage: stage } : {}),
      }),
  });

  // جلب موظفي النقل
  const { data: moversData = [] } = useQuery({
    queryKey: ["admin-movers"],
    queryFn: getAdminMovers,
  });

  // جلب تفاصيل الطلب
  const { data: orderDetails, isLoading: detailsLoading } = useQuery({
    queryKey: ["admin-order-details", selectedOrderId],
    queryFn: () => getAdminOrderDetails(selectedOrderId),
    enabled: Boolean(selectedOrderId),
  });

  const orders = Array.isArray(ordersData)
    ? ordersData
    : ordersData?.items || [];

  const movers = Array.isArray(moversData)
    ? moversData
    : moversData?.items || [];

  const activeMovers = movers.filter((mover) => mover.isActive);

  // تعيين موظف نقل
  const assignMutation = useMutation({
    mutationFn: assignMoverToOrder,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["admin-orders"],
      });

      await queryClient.invalidateQueries({
        queryKey: ["admin-order-details"],
      });

      setShowAssign(false);
      setMoverId("");
      setMessage("تم تعيين موظف النقل بنجاح.");
    },

    onError: (error) => {
      setMessage(error.response?.data?.message || "تعذر تعيين موظف النقل.");
    },
  });

  // تصحيح مرحلة التنفيذ
  const stageMutation = useMutation({
    mutationFn: updateAdminOrderStage,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["admin-orders"],
      });

      await queryClient.invalidateQueries({
        queryKey: ["admin-order-details"],
      });

      setShowStageForm(false);
      setReason("");
      setMessage("تم تحديث مرحلة التنفيذ بنجاح.");
    },

    onError: (error) => {
      setMessage(error.response?.data?.message || "تعذر تحديث مرحلة التنفيذ.");
    },
  });

  const handleAssign = () => {
    if (!moverId || !selectedOrderId) return;

    assignMutation.mutate({
      id: selectedOrderId,
      moverId,
    });
  };

  const handleUpdateStage = () => {
    if (!selectedOrderId || !reason.trim()) {
      setMessage("يرجى كتابة سبب التعديل.");
      return;
    }

    stageMutation.mutate({
      id: selectedOrderId,
      stage: newStage,
      reason: reason.trim(),
    });
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* العنوان */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ClipboardList size={27} className="text-primary" />

            <h1 className="text-2xl font-bold text-gray-800">إدارة الطلبات</h1>
          </div>

          <p className="text-sm text-gray-500 mt-2">
            متابعة الطلبات وتعيين موظفي النقل والتحكم بمراحل التنفيذ.
          </p>
        </div>

        <button
          onClick={() => refetch()}
          className="flex items-center justify-center gap-2 px-4 py-3 border rounded-xl hover:bg-gray-50"
        >
          <RefreshCw size={18} />
          تحديث الطلبات
        </button>
      </div>

      {/* الرسائل */}
      {message && (
        <div className="bg-blue-50 text-blue-700 rounded-xl p-4 flex justify-between">
          <span>{message}</span>

          <button onClick={() => setMessage("")}>
            <X size={18} />
          </button>
        </div>
      )}

      {/* البحث والتصفية */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 space-y-4">
        <div className="relative">
          <Search
            size={19}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث برقم الطلب..."
            className="w-full border border-gray-200 rounded-xl py-3 pr-11 pl-4 outline-none focus:border-primary"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm mb-2 font-medium">
              قرار موظف النقل
            </label>

            <select
              value={decision}
              onChange={(e) => setDecision(e.target.value)}
              className="w-full border border-gray-200 rounded-xl p-3 outline-none"
            >
              <option value="">جميع القرارات</option>
              <option value="PENDING">بانتظار القرار</option>
              <option value="ACCEPTED">مقبول</option>
              <option value="REJECTED">مرفوض</option>
            </select>
          </div>

          <div>
            <label className="block text-sm mb-2 font-medium">
              مرحلة التنفيذ
            </label>

            <select
              value={stage}
              onChange={(e) => setStage(e.target.value)}
              className="w-full border border-gray-200 rounded-xl p-3 outline-none"
            >
              <option value="">جميع المراحل</option>

              {stages.map((item) => (
                <option key={item} value={item}>
                  {stageLabels[item]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* جدول الطلبات */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h2 className="font-bold text-lg">قائمة الطلبات</h2>
        </div>

        {isLoading ? (
          <div className="p-10 text-center text-gray-500">
            جارٍ تحميل الطلبات...
          </div>
        ) : isError ? (
          <div className="p-8 text-center text-red-600">
            <p>
              {error?.response?.data?.message ||
                error?.message ||
                "تعذر تحميل الطلبات."}
            </p>

            <button onClick={() => refetch()} className="mt-3 text-primary">
              إعادة المحاولة
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            لا توجد طلبات مطابقة.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-right">
              <thead className="bg-gray-50 text-gray-500 text-sm">
                <tr>
                  <th className="p-4">رقم الطلب</th>
                  <th className="p-4">العميل</th>
                  <th className="p-4">قرار النقل</th>
                  <th className="p-4">مرحلة التنفيذ</th>
                  <th className="p-4">الإجراءات</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50">
                    <td className="p-4 font-medium font-english">
                      {order.orderNumber || order.id}
                    </td>

                    <td className="p-4">
                      {order.customer?.fullName || order.customerName || "—"}
                    </td>

                    <td className="p-4">
                      {decisionLabels[order.moverDecision] ||
                        order.moverDecision ||
                        "—"}
                    </td>

                    <td className="p-4">
                      {stageLabels[order.executionStage] ||
                        order.executionStage ||
                        "—"}
                    </td>

                    <td className="p-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => setSelectedOrderId(order.id)}
                          title="التفاصيل"
                          className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                        >
                          <Eye size={18} />
                        </button>

                        <button
                          onClick={() => {
                            setSelectedOrderId(order.id);
                            setShowAssign(true);
                          }}
                          disabled={order.moverDecision !== "PENDING"}
                          title="تعيين موظف نقل"
                          className="p-2 rounded-lg text-green-600 hover:bg-green-50 disabled:opacity-30"
                        >
                          <Truck size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="p-4 border-t border-gray-100 text-sm text-gray-500">
          عدد الطلبات المعروضة: {orders.length}
        </div>
      </div>

      {/* نافذة تفاصيل الطلب */}
      {selectedOrderId && !showAssign && (
        <div className="fixed inset-0 z-[60] bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-5">
              <h2 className="font-bold text-xl">تفاصيل الطلب</h2>

              <button
                onClick={() => {
                  setSelectedOrderId(null);
                  setShowStageForm(false);
                }}
              >
                <X />
              </button>
            </div>

            {detailsLoading ? (
              <p className="text-center py-8">جارٍ تحميل التفاصيل...</p>
            ) : orderDetails ? (
              <div className="space-y-5">
                <pre
                  className="bg-gray-50 p-4 rounded-xl text-xs overflow-x-auto text-left"
                  dir="ltr"
                >
                  {JSON.stringify(orderDetails, null, 2)}
                </pre>

                <button
                  onClick={() => setShowStageForm(!showStageForm)}
                  disabled={orderDetails.moverDecision !== "ACCEPTED"}
                  className="bg-primary text-white px-5 py-3 rounded-xl disabled:opacity-40"
                >
                  تصحيح مرحلة التنفيذ
                </button>

                {showStageForm && (
                  <div className="border rounded-xl p-4 space-y-4">
                    <label className="block text-sm font-medium">
                      المرحلة الجديدة
                    </label>

                    <select
                      value={newStage}
                      onChange={(e) => setNewStage(e.target.value)}
                      className="w-full border rounded-xl p-3"
                    >
                      {stages.map((item) => (
                        <option key={item} value={item}>
                          {stageLabels[item]}
                        </option>
                      ))}
                    </select>

                    <label className="block text-sm font-medium">
                      سبب التعديل
                    </label>

                    <textarea
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      maxLength={500}
                      placeholder="اكتبي سبب تصحيح المرحلة..."
                      className="w-full border rounded-xl p-3 min-h-24"
                    />

                    <button
                      onClick={handleUpdateStage}
                      disabled={stageMutation.isPending || !reason.trim()}
                      className="bg-primary text-white px-5 py-3 rounded-xl disabled:opacity-50"
                    >
                      {stageMutation.isPending
                        ? "جارٍ الحفظ..."
                        : "حفظ التعديل"}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <p>تعذر تحميل تفاصيل الطلب.</p>
            )}
          </div>
        </div>
      )}

      {/* نافذة تعيين موظف النقل */}
      {showAssign && (
        <div className="fixed inset-0 z-[70] bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <div className="flex justify-between items-center mb-5">
              <h2 className="font-bold text-lg">تعيين موظف نقل</h2>

              <button onClick={() => setShowAssign(false)}>
                <X />
              </button>
            </div>

            <label className="block text-sm font-medium mb-2">
              اختيار موظف النقل
            </label>

            <select
              value={moverId}
              onChange={(e) => setMoverId(e.target.value)}
              className="w-full border border-gray-200 rounded-xl p-3 mb-5"
            >
              <option value="">اختر موظف النقل</option>

              {activeMovers.map((mover) => (
                <option key={mover.id} value={mover.id}>
                  {mover.fullName}
                </option>
              ))}
            </select>

            {activeMovers.length === 0 && (
              <p className="text-sm text-red-600 mb-4">
                لا يوجد موظفو نقل نشطون.
              </p>
            )}

            <button
              onClick={handleAssign}
              disabled={!moverId || assignMutation.isPending}
              className="w-full bg-primary text-white rounded-xl py-3 disabled:opacity-50"
            >
              {assignMutation.isPending ? "جارٍ التعيين..." : "تأكيد التعيين"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
