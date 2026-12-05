import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  Truck,
  Users,
  CheckCircle,
  XCircle,
  X,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  getAdminMovers,
  createMover,
  updateMoverStatus,
} from "../services/moverService";

// استخراج قائمة المنقّلين من استجابة API
const normalizeMovers = (response) => {
  if (Array.isArray(response)) return response;

  if (Array.isArray(response?.items)) return response.items;

  if (Array.isArray(response?.data?.items)) return response.data.items;

  return [];
};

// توحيد أسماء الحقول القادمة من API
const normalizeMover = (mover) => ({
  ...mover,
  id: mover.id,
  name: mover.fullName || mover.name || "—",
  email: mover.email || "—",
  phone: mover.phone || "—",
  city: mover.city || "—",
  orders: mover.ordersCount ?? mover.orders ?? 0,
  isActive: mover.isActive ?? mover.status === "ACTIVE" ?? false,
});

function MoverModal({ onClose, onSave, isSubmitting }) {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    onSave(form);
  };

  const updateField = (field, value) => {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/40 flex items-start sm:items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-lg rounded-2xl shadow-xl my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b">
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              إضافة موظف نقل جديد
            </h2>

            <p className="text-sm text-slate-500 mt-1">
              أدخل بيانات موظف النقل.
            </p>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700"
          >
            <X size={22} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-2">
              الاسم الكامل
            </label>

            <input
              required
              value={form.fullName}
              onChange={(e) => updateField("fullName", e.target.value)}
              placeholder="أدخل الاسم الكامل"
              className="w-full border border-slate-200 rounded-xl p-3 outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">
              البريد الإلكتروني
            </label>

            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
              placeholder="example@email.com"
              className="w-full border border-slate-200 rounded-xl p-3 outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">
              رقم الهاتف
            </label>

            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => updateField("phone", e.target.value)}
              placeholder="+963955112233"
              className="w-full border border-slate-200 rounded-xl p-3 outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">
              كلمة المرور
            </label>

            <input
              type="password"
              required
              minLength={8}
              value={form.password}
              onChange={(e) => updateField("password", e.target.value)}
              placeholder="أدخل كلمة المرور"
              className="w-full border border-slate-200 rounded-xl p-3 outline-none focus:border-primary"
            />
          </div>

          <div className="flex gap-3 pt-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-primary text-white rounded-xl py-3 font-bold hover:bg-blue-800 transition disabled:opacity-50"
            >
              {isSubmitting ? "جارٍ الإضافة..." : "إضافة الموظف"}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="px-5 bg-slate-100 text-slate-600 rounded-xl font-semibold hover:bg-slate-200"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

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

export default function MoversPage() {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [showModal, setShowModal] = useState(false);

  // جلب المنقّلين
  const {
    data: movers = [],
    isLoading,
    isError,
    error,
  } = useQuery({
    queryKey: ["admin-movers"],
    queryFn: getAdminMovers,
    select: (response) => normalizeMovers(response).map(normalizeMover),
  });

  // إضافة منقّل
  const createMutation = useMutation({
    mutationFn: createMover,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["admin-movers"],
      });

      setShowModal(false);
      alert("تمت إضافة موظف النقل بنجاح.");
    },

    onError: (error) => {
      console.error("Create mover error:", error);

      alert(error.response?.data?.message || "حدث خطأ أثناء إضافة موظف النقل.");
    },
  });

  // تغيير حالة المنقّل
  const statusMutation = useMutation({
    mutationFn: updateMoverStatus,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["admin-movers"],
      });
    },

    onError: (error) => {
      console.error("Update mover status error:", error);

      alert(
        error.response?.data?.message || "حدث خطأ أثناء تغيير حالة الموظف.",
      );
    },
  });

  const activeCount = movers.filter((mover) => mover.isActive).length;

  const inactiveCount = movers.length - activeCount;

  // البحث والفلترة
  const filteredMovers = useMemo(() => {
    return movers.filter((mover) => {
      const searchValue = search.trim().toLowerCase();

      const matchesSearch =
        mover.name.toLowerCase().includes(searchValue) ||
        mover.email.toLowerCase().includes(searchValue) ||
        mover.phone.toLowerCase().includes(searchValue);

      const matchesFilter =
        activeFilter === "all" ||
        (activeFilter === "active" && mover.isActive) ||
        (activeFilter === "inactive" && !mover.isActive);

      return matchesSearch && matchesFilter;
    });
  }, [movers, search, activeFilter]);

  // إضافة موظف
  const handleSave = (data) => {
    createMutation.mutate(data);
  };

  // تفعيل أو إيقاف موظف
  const handleToggleStatus = (mover) => {
    statusMutation.mutate({
      id: mover.id,
      isActive: !mover.isActive,
    });
  };

  return (
    <div className="space-y-7" dir="rtl">
      {/* عنوان الصفحة */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">
            إدارة موظفي النقل
          </h1>

          <p className="text-sm text-slate-500 mt-2">
            إدارة بيانات الموظفين ومتابعة نشاطهم.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="flex items-center justify-center gap-2 bg-primary text-white px-5 py-3 rounded-xl font-bold hover:bg-blue-800 transition"
        >
          <Plus size={20} />
          إضافة موظف
        </button>
      </div>

      {/* حالة التحميل */}
      {isLoading && (
        <div className="bg-white rounded-2xl p-10 text-center text-slate-500">
          جارٍ تحميل بيانات المنقّلين...
        </div>
      )}

      {/* حالة الخطأ */}
      {isError && (
        <div className="bg-red-50 text-red-600 rounded-2xl p-5">
          {error?.response?.data?.message ||
            "تعذر تحميل بيانات المنقّلين. حاول تحديث الصفحة."}
        </div>
      )}

      {!isLoading && !isError && (
        <>
          {/* الإحصائيات */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              title="إجمالي الموظفين"
              value={movers.length}
              icon={Users}
              color="bg-blue-50 text-blue-600"
            />

            <StatCard
              title="الموظفون النشطون"
              value={activeCount}
              icon={CheckCircle}
              color="bg-green-50 text-green-600"
            />

            <StatCard
              title="الموظفون غير النشطين"
              value={inactiveCount}
              icon={XCircle}
              color="bg-red-50 text-red-600"
            />
          </div>

          {/* جدول الموظفين */}
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
            {/* البحث والفلترة */}
            <div className="p-5 border-b border-slate-100 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h2 className="text-lg font-bold text-slate-800">
                    قائمة الموظفين
                  </h2>

                  <p className="text-sm text-slate-500 mt-1">
                    عرض وإدارة جميع موظفي النقل.
                  </p>
                </div>

                <div className="relative w-full md:max-w-sm">
                  <Search
                    size={19}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="ابحث عن موظف..."
                    className="w-full pr-10 pl-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-primary"
                  />
                </div>
              </div>

              <div className="flex gap-2">
                {[
                  { label: "الكل", value: "all" },
                  { label: "نشط", value: "active" },
                  { label: "غير نشط", value: "inactive" },
                ].map((filter) => (
                  <button
                    key={filter.value}
                    onClick={() => setActiveFilter(filter.value)}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                      activeFilter === filter.value
                        ? "bg-primary text-white"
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
                    <th className="px-5 py-4 font-semibold">الموظف</th>
                    <th className="px-5 py-4 font-semibold">معلومات التواصل</th>
                    <th className="px-5 py-4 font-semibold">المدينة</th>
                    <th className="px-5 py-4 font-semibold">الطلبات</th>
                    <th className="px-5 py-4 font-semibold">الحالة</th>
                    <th className="px-5 py-4 font-semibold text-center">
                      الإجراءات
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredMovers.map((mover) => (
                    <tr
                      key={mover.id}
                      className="hover:bg-slate-50/70 transition"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-blue-50 text-primary flex items-center justify-center">
                            <Truck size={20} />
                          </div>

                          <span className="font-semibold text-slate-800 text-sm">
                            {mover.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <div className="space-y-1">
                          <p className="text-sm text-slate-700 flex items-center gap-2">
                            <Mail size={14} className="text-slate-400" />
                            {mover.email}
                          </p>

                          <p className="text-xs text-slate-500 flex items-center gap-2 font-numbers">
                            <Phone size={14} />
                            {mover.phone}
                          </p>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="flex items-center gap-2 text-sm text-slate-600">
                          <MapPin size={15} className="text-slate-400" />
                          {mover.city}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className="font-bold text-slate-700 font-numbers">
                          {mover.orders}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold ${
                            mover.isActive
                              ? "bg-green-50 text-green-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {mover.isActive ? "نشط" : "غير نشط"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center">
                          <button
                            onClick={() => handleToggleStatus(mover)}
                            disabled={statusMutation.isPending}
                            title={
                              mover.isActive ? "إيقاف الموظف" : "تفعيل الموظف"
                            }
                            className="p-2 rounded-lg bg-yellow-50 text-yellow-700 hover:bg-yellow-100 disabled:opacity-50"
                          >
                            {mover.isActive ? (
                              <XCircle size={18} />
                            ) : (
                              <CheckCircle size={18} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredMovers.length === 0 && (
                    <tr>
                      <td colSpan="6" className="py-14 text-center">
                        <Users
                          size={35}
                          className="mx-auto text-slate-300 mb-3"
                        />

                        <p className="font-semibold text-slate-600">
                          لا يوجد موظفون
                        </p>

                        <p className="text-sm text-slate-400 mt-1">
                          لم يتم العثور على نتائج مطابقة.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="px-5 py-4 border-t border-slate-100 text-sm text-slate-500">
              عدد الموظفين المعروضين: {filteredMovers.length}
            </div>
          </div>
        </>
      )}

      {/* نافذة إضافة موظف */}
      {showModal && (
        <MoverModal
          onClose={() => setShowModal(false)}
          onSave={handleSave}
          isSubmitting={createMutation.isPending}
        />
      )}
    </div>
  );
}
