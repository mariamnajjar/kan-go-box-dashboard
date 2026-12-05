import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import {
  Search,
  Users,
  UserCheck,
  UserX,
  Eye,
  X,
  Mail,
  Phone,
  CalendarDays,
  ShoppingBag,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import useOrdersStore from "../../orders/stores/useOrdersStore";
import { getAdminCustomers } from "../services/userService";

// بطاقة الإحصائيات
function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <h3 className="mt-2 text-2xl font-bold text-[#172033]">{value}</h3>
        </div>

        <div className={`rounded-xl p-3 ${color}`}>
          <Icon size={23} />
        </div>
      </div>
    </div>
  );
}

// عنصر داخل نافذة التفاصيل
function DetailItem({ icon: Icon, label, value }) {
  return (
    <div className="flex items-center gap-3 border-b border-gray-100 pb-3">
      <div className="rounded-lg bg-gray-100 p-2 text-gray-600">
        <Icon size={18} />
      </div>

      <div className="min-w-0">
        <p className="text-xs text-gray-500">{label}</p>
        <p className="mt-1 break-words text-sm font-medium text-gray-800">
          {value || "غير متوفر"}
        </p>
      </div>
    </div>
  );
}

// تنسيق التاريخ
function formatDate(date) {
  if (!date) return "غير متوفر";

  return new Intl.DateTimeFormat("ar", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(new Date(date));
}

// نافذة تفاصيل المستخدم
function UserDetailsModal({ user, orders, onClose }) {
  if (!user) return null;

  const userOrders = orders.filter((order) => order.phone === user.phone);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* رأس النافذة */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#172033]">
              تفاصيل المستخدم
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              معلومات الحساب والطلبات
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        </div>

        {/* بيانات المستخدم الأساسية */}
        <div className="mb-6 flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-100 text-xl font-bold text-[#0017B2]">
            {user.fullName?.charAt(0) || "؟"}
          </div>

          <div>
            <h3 className="font-bold text-gray-800">{user.fullName}</h3>

            <span
              className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-medium ${
                user.isActive
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {user.isActive ? "نشط" : "غير نشط"}
            </span>
          </div>
        </div>

        {/* تفاصيل المستخدم */}
        <div className="space-y-4">
          <DetailItem
            icon={Mail}
            label="البريد الإلكتروني"
            value={user.email}
          />

          <DetailItem icon={Phone} label="رقم الهاتف" value={user.phone} />

          <DetailItem
            icon={Users}
            label="نوع الحساب"
            value={user.role === "CUSTOMER" ? "عميل" : user.role}
          />

          <DetailItem
            icon={CalendarDays}
            label="تاريخ التسجيل"
            value={formatDate(user.createdAt)}
          />

          <DetailItem
            icon={ShoppingBag}
            label="عدد الطلبات"
            value={userOrders.length}
          />
        </div>

        <button
          onClick={onClose}
          className="mt-7 w-full rounded-xl bg-[#0017B2] py-3 font-semibold text-white transition hover:bg-blue-800"
        >
          إغلاق
        </button>
      </div>
    </div>
  );
}

// الصفحة الرئيسية لإدارة المستخدمين
export default function UsersPage() {
  const orders = useOrdersStore((state) => state.orders);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedUser, setSelectedUser] = useState(null);

  // جلب العملاء من API
  const {
    data: users = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["admin-customers"],
    queryFn: getAdminCustomers,
  });

  // الإحصائيات
  const totalUsers = users.length;

  const activeUsers = users.filter((user) => user.isActive).length;

  const inactiveUsers = users.filter((user) => !user.isActive).length;

  // البحث والتصفية
  const filteredUsers = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        (user.fullName || "").toLowerCase().includes(searchValue) ||
        (user.email || "").toLowerCase().includes(searchValue) ||
        (user.phone || "").includes(searchValue);

      const matchesFilter =
        filter === "all" ||
        (filter === "active" && user.isActive) ||
        (filter === "inactive" && !user.isActive);

      return matchesSearch && matchesFilter;
    });
  }, [users, search, filter]);

  // حساب عدد الطلبات
  const getUserOrdersCount = (phone) => {
    return orders.filter((order) => order.phone === phone).length;
  };

  return (
    <div className="space-y-6" dir="rtl">
      {/* عنوان الصفحة */}
      <div>
        <h1 className="text-2xl font-bold text-[#172033]">إدارة المستخدمين</h1>

        <p className="mt-2 text-sm text-gray-500">
          عرض حسابات العملاء المسجلين في المنصة.
        </p>
      </div>

      {/* الإحصائيات */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title="إجمالي المستخدمين"
          value={totalUsers}
          icon={Users}
          color="bg-blue-100 text-blue-700"
        />

        <StatCard
          title="المستخدمون النشطون"
          value={activeUsers}
          icon={UserCheck}
          color="bg-green-100 text-green-700"
        />

        <StatCard
          title="المستخدمون غير النشطين"
          value={inactiveUsers}
          icon={UserX}
          color="bg-red-100 text-red-700"
        />
      </div>

      {/* البحث والتصفية */}
      <div className="flex flex-col gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-md">
          <Search
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={19}
          />

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="ابحث بالاسم أو البريد أو الهاتف..."
            className="w-full rounded-xl border border-gray-200 py-3 pr-10 pl-4 text-sm outline-none focus:border-[#2A8FE7]"
          />
        </div>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#2A8FE7]"
        >
          <option value="all">جميع المستخدمين</option>
          <option value="active">النشطون</option>
          <option value="inactive">غير النشطين</option>
        </select>
      </div>

      {/* حالة التحميل */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-gray-100 bg-white py-16">
          <LoaderCircle size={35} className="animate-spin text-[#0017B2]" />

          <p className="mt-4 text-sm text-gray-500">
            جارٍ تحميل بيانات المستخدمين...
          </p>
        </div>
      )}

      {/* حالة الخطأ */}
      {isError && (
        <div className="rounded-2xl border border-red-100 bg-white p-8 text-center">
          <AlertCircle size={35} className="mx-auto text-red-500" />

          <p className="mt-3 font-semibold text-gray-800">
            تعذر تحميل المستخدمين
          </p>

          <p className="mt-2 text-sm text-gray-500">
            {error?.response?.data?.message ||
              error?.message ||
              "حدث خطأ أثناء الاتصال بالخادم."}
          </p>

          <button
            onClick={() => refetch()}
            className="mt-5 rounded-xl bg-[#0017B2] px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-800"
          >
            إعادة المحاولة
          </button>
        </div>
      )}

      {/* جدول المستخدمين */}
      {!isLoading && !isError && (
        <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 p-5">
            <h2 className="font-bold text-[#172033]">قائمة المستخدمين</h2>

            <p className="mt-1 text-sm text-gray-500">
              عدد النتائج: {filteredUsers.length}
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-right">
              <thead className="bg-gray-50 text-sm text-gray-500">
                <tr>
                  <th className="px-5 py-4">المستخدم</th>
                  <th className="px-5 py-4">رقم الهاتف</th>
                  <th className="px-5 py-4">تاريخ التسجيل</th>
                  <th className="px-5 py-4">الطلبات</th>
                  <th className="px-5 py-4">الحالة</th>
                  <th className="px-5 py-4">الإجراءات</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="transition hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-800">
                        {user.fullName}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">{user.email}</p>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {user.phone}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {formatDate(user.createdAt)}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-gray-700">
                      {getUserOrdersCount(user.phone)}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                          user.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {user.isActive ? "نشط" : "غير نشط"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => setSelectedUser(user)}
                        title="عرض التفاصيل"
                        className="rounded-lg bg-blue-50 p-2 text-blue-700 hover:bg-blue-100"
                      >
                        <Eye size={17} />
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredUsers.length === 0 && (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-5 py-12 text-center text-gray-500"
                    >
                      لا يوجد مستخدمون مطابقون لعملية البحث.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* نافذة تفاصيل المستخدم */}
      {selectedUser && (
        <UserDetailsModal
          user={selectedUser}
          orders={orders}
          onClose={() => setSelectedUser(null)}
        />
      )}
    </div>
  );
}
