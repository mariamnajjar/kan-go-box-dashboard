import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { ShieldCheck, UserPlus, RefreshCw, Power, Users } from "lucide-react";

import {
  getAdminAccounts,
  createAdminAccount,
  updateAdminStatus,
} from "../services/adminService";

export default function AdminSettingsPage() {
  const queryClient = useQueryClient();

  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
  });

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  // جلب حسابات المشرفين
  const {
    data: admins,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["admin-accounts"],
    queryFn: getAdminAccounts,
  });

  // إنشاء مشرف
  const createMutation = useMutation({
    mutationFn: createAdminAccount,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["admin-accounts"],
      });

      setFormData({
        fullName: "",
        email: "",
        phone: "",
        password: "",
      });

      setShowForm(false);

      setMessage({
        type: "success",
        text: "تم إنشاء حساب المشرف بنجاح.",
      });
    },

    onError: (error) => {
      setMessage({
        type: "error",
        text:
          error?.response?.data?.message ||
          error?.message ||
          "حدث خطأ أثناء إنشاء الحساب.",
      });
    },
  });

  // تفعيل أو تعطيل مشرف
  const statusMutation = useMutation({
    mutationFn: updateAdminStatus,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["admin-accounts"],
      });

      setMessage({
        type: "success",
        text: "تم تحديث حالة الحساب بنجاح.",
      });
    },

    onError: (error) => {
      setMessage({
        type: "error",
        text:
          error?.response?.data?.message ||
          error?.message ||
          "تعذر تحديث حالة الحساب.",
      });
    },
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCreate = (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    if (
      !formData.fullName.trim() ||
      !formData.email.trim() ||
      !formData.password
    ) {
      setMessage({
        type: "error",
        text: "يرجى تعبئة الاسم والبريد الإلكتروني وكلمة المرور.",
      });
      return;
    }

    if (
      formData.password.length < 8 ||
      !/[A-Z]/.test(formData.password) ||
      !/[a-z]/.test(formData.password) ||
      !/[0-9]/.test(formData.password)
    ) {
      setMessage({
        type: "error",
        text: "كلمة المرور يجب أن تحتوي على 8 أحرف على الأقل، وحرف كبير وصغير ورقم.",
      });
      return;
    }

    createMutation.mutate({
      fullName: formData.fullName.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      password: formData.password,
    });
  };

  const handleStatusChange = (admin) => {
    const action = admin.isActive ? "تعطيل" : "تفعيل";

    if (!window.confirm(`هل تريد ${action} حساب هذا المشرف؟`)) {
      return;
    }

    setMessage({ type: "", text: "" });

    statusMutation.mutate({
      id: admin.id,
      isActive: !admin.isActive,
    });
  };

  // دعم الاستجابات التي ترجع مصفوفة مباشرة أو داخل items
  const adminList = Array.isArray(admins) ? admins : admins?.items || [];

  return (
    <div className="space-y-6" dir="rtl">
      {/* عنوان الصفحة */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="text-primary" size={27} />

            <h1 className="text-2xl font-bold text-gray-800">
              إعدادات المشرفين
            </h1>
          </div>

          <p className="text-gray-500 mt-2">
            إدارة حسابات المشرفين والتحكم بصلاحية الدخول.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => refetch()}
            className="flex items-center gap-2 border border-gray-200 rounded-xl px-4 py-2.5 hover:bg-gray-50"
          >
            <RefreshCw size={17} />
            تحديث
          </button>

          <button
            onClick={() => {
              setShowForm(!showForm);
              setMessage({ type: "", text: "" });
            }}
            className="flex items-center gap-2 bg-primary text-white rounded-xl px-4 py-2.5 hover:opacity-90"
          >
            <UserPlus size={18} />
            إضافة مشرف
          </button>
        </div>
      </div>

      {/* الرسائل */}
      {message.text && (
        <div
          className={`rounded-xl p-4 text-sm ${
            message.type === "success"
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* نموذج إضافة مشرف */}
      {showForm && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="font-bold text-lg mb-5">إضافة حساب مشرف جديد</h2>

          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  الاسم الكامل *
                </label>

                <input
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  maxLength={80}
                  placeholder="أدخل الاسم الكامل"
                  className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  البريد الإلكتروني *
                </label>

                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  maxLength={120}
                  placeholder="example@email.com"
                  className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  رقم الهاتف
                </label>

                <input
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+963..."
                  className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">
                  كلمة المرور *
                </label>

                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="أدخل كلمة المرور"
                  className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-primary"
                />

                <p className="text-xs text-gray-400 mt-1">
                  8 أحرف على الأقل، وتتضمن حرفًا كبيرًا وصغيرًا ورقمًا.
                </p>
              </div>
            </div>

            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-5 py-2.5 rounded-xl border border-gray-200"
              >
                إلغاء
              </button>

              <button
                type="submit"
                disabled={createMutation.isPending}
                className="px-5 py-2.5 rounded-xl bg-primary text-white disabled:opacity-50"
              >
                {createMutation.isPending ? "جارٍ الإنشاء..." : "إنشاء الحساب"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* إحصائية */}
      <div className="bg-white border border-gray-100 rounded-2xl p-5 flex items-center gap-4 shadow-sm">
        <div className="bg-blue-50 text-primary p-3 rounded-xl">
          <Users size={25} />
        </div>

        <div>
          <p className="text-sm text-gray-500">إجمالي حسابات المشرفين</p>

          <p className="text-2xl font-bold text-gray-800">{adminList.length}</p>
        </div>
      </div>

      {/* جدول المشرفين */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h2 className="font-bold text-lg">حسابات المشرفين</h2>
        </div>

        {isLoading ? (
          <div className="p-10 text-center text-gray-500">
            جارٍ تحميل حسابات المشرفين...
          </div>
        ) : isError ? (
          <div className="p-8 text-center">
            <p className="text-red-600 mb-3">
              {error?.response?.data?.message ||
                error?.message ||
                "تعذر تحميل حسابات المشرفين."}
            </p>

            <button
              onClick={() => refetch()}
              className="text-primary font-medium"
            >
              إعادة المحاولة
            </button>
          </div>
        ) : adminList.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            لا توجد حسابات مشرفين لعرضها.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-right">
              <thead className="bg-gray-50 text-gray-500">
                <tr>
                  <th className="p-4">المشرف</th>
                  <th className="p-4">البريد الإلكتروني</th>
                  <th className="p-4">رقم الهاتف</th>
                  <th className="p-4">الحالة</th>
                  <th className="p-4">الإجراء</th>
                </tr>
              </thead>

              <tbody>
                {adminList.map((admin) => (
                  <tr
                    key={admin.id}
                    className="border-t border-gray-100 hover:bg-gray-50"
                  >
                    <td className="p-4 font-medium text-gray-800">
                      {admin.fullName}
                    </td>

                    <td className="p-4 text-gray-600">{admin.email}</td>

                    <td className="p-4 text-gray-600">{admin.phone || "—"}</td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          admin.isActive
                            ? "bg-green-50 text-green-700"
                            : "bg-red-50 text-red-700"
                        }`}
                      >
                        {admin.isActive ? "نشط" : "غير نشط"}
                      </span>
                    </td>

                    <td className="p-4">
                      <button
                        onClick={() => handleStatusChange(admin)}
                        disabled={
                          statusMutation.isPending ||
                          admin.isCurrentAdmin === true
                        }
                        title={
                          admin.isCurrentAdmin
                            ? "لا يمكنك تعطيل حسابك الحالي"
                            : ""
                        }
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium disabled:opacity-40 ${
                          admin.isActive
                            ? "bg-red-50 text-red-600 hover:bg-red-100"
                            : "bg-green-50 text-green-700 hover:bg-green-100"
                        }`}
                      >
                        <Power size={15} />

                        {admin.isActive ? "تعطيل" : "تفعيل"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
