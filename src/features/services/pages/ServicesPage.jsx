import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Package,
  CheckCircle,
  EyeOff,
} from "lucide-react";

import ServiceModal from "../components/ServiceModal";

import {
  getAdminServices,
  createService,
  updateService,
  deleteService,
  toggleService,
} from "../services/serviceService";

export default function ServicesPage() {
  const queryClient = useQueryClient();

  // جلب الخدمات من الباك إند
  const {
    data: apiServices = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["admin-services"],
    queryFn: getAdminServices,
  });

  // حالات الصفحة
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(null);

  // تحويل بيانات الخدمات
  const services = apiServices.map((service) => ({
    ...service,
    active: service.isActive,
    image: service.thumbnailUrl,
    unit: service.pricingUnit === "FIXED" ? "سعر ثابت" : service.pricingUnit,
  }));

  // إضافة خدمة
  const createMutation = useMutation({
    mutationFn: createService,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["admin-services"],
      });

      setModalOpen(false);
      setSelectedService(null);

      alert("تمت إضافة الخدمة بنجاح!");
    },

    onError: (error) => {
      console.error("Create service error:", error);

      alert(error.response?.data?.message || "حدث خطأ أثناء إضافة الخدمة");
    },
  });

  // تعديل خدمة
  const updateMutation = useMutation({
    mutationFn: updateService,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["admin-services"],
      });

      setModalOpen(false);
      setSelectedService(null);

      alert("تم تعديل الخدمة بنجاح!");
    },

    onError: (error) => {
      console.error("Update service error:", error);

      alert(error.response?.data?.message || "حدث خطأ أثناء تعديل الخدمة");
    },
  });

  // حذف خدمة
  const deleteMutation = useMutation({
    mutationFn: deleteService,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["admin-services"],
      });

      alert("تم حذف الخدمة بنجاح!");
    },

    onError: (error) => {
      console.error("Delete service error:", error);

      const message = error.response?.data?.message;

      alert(
        message ||
          "تعذر حذف الخدمة. قد تكون مرتبطة بطلب سابق، وفي هذه الحالة يجب تعطيلها بدلاً من حذفها.",
      );
    },
  });

  // تفعيل وإيقاف الخدمة
  const toggleMutation = useMutation({
    mutationFn: toggleService,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["admin-services"],
      });

      alert("تم تغيير حالة الخدمة بنجاح!");
    },

    onError: (error) => {
      console.error("Toggle service error:", error);

      alert(error.response?.data?.message || "حدث خطأ أثناء تغيير حالة الخدمة");
    },
  });

  // البحث عن الخدمات
  const filteredServices = services.filter((service) =>
    service.name.toLowerCase().includes(search.toLowerCase()),
  );

  // فتح نافذة الإضافة
  const openAddModal = () => {
    setSelectedService(null);
    setModalOpen(true);
  };

  // فتح نافذة التعديل
  const openEditModal = (service) => {
    setSelectedService(service);
    setModalOpen(true);
  };

  // حفظ الخدمة: إضافة أو تعديل
  const handleSave = (serviceData) => {
    const payload = {
      name: serviceData.name.trim(),
      description: serviceData.description.trim(),
      price: String(serviceData.price),
      pricingUnit: serviceData.unit || "FIXED",
    };

    if (selectedService) {
      // تعديل الخدمة
      updateMutation.mutate({
        id: selectedService.id,
        serviceData: payload,
      });
    } else {
      // إضافة خدمة جديدة
      createMutation.mutate({
        ...payload,
        thumbnailUrl: serviceData.image?.trim() || null,
      });
    }
  };

  // حذف الخدمة
  const handleDelete = (id) => {
    const confirmed = window.confirm(
      "هل أنت متأكد من حذف هذه الخدمة؟ لا يمكن التراجع عن هذا الإجراء.",
    );

    if (confirmed) {
      deleteMutation.mutate(id);
    }
  };

  // تغيير حالة الخدمة
  const handleToggleService = (id) => {
    toggleMutation.mutate(id);
  };

  // الإحصائيات
  const activeCount = services.filter((service) => service.active).length;

  // حالة التحميل
  if (isLoading) {
    return (
      <div className="p-10 text-center text-text-secondary" dir="rtl">
        جارٍ تحميل الخدمات...
      </div>
    );
  }

  // حالة الخطأ
  if (isError) {
    return (
      <div className="p-10 text-center space-y-4" dir="rtl">
        <p className="text-red-600">تعذر تحميل الخدمات: {error?.message}</p>

        <button
          onClick={() => refetch()}
          className="bg-primary text-white px-5 py-2 rounded-xl"
        >
          إعادة المحاولة
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-7" dir="rtl">
      {/* عنوان الصفحة */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">
            إدارة الخدمات
          </h1>

          <p className="text-text-secondary text-sm mt-2">
            إدارة الخدمات والأسعار والتحكم في ظهورها للعملاء.
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="bg-primary hover:bg-blue-800 text-white px-5 py-3 rounded-xl flex items-center justify-center gap-2 font-semibold transition"
        >
          <Plus size={20} />
          إضافة خدمة جديدة
        </button>
      </div>

      {/* بطاقات الإحصائيات */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* إجمالي الخدمات */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-secondary">إجمالي الخدمات</p>

              <h3 className="text-3xl font-bold mt-2 font-english">
                {services.length}
              </h3>
            </div>

            <div className="w-12 h-12 bg-blue-50 text-primary rounded-xl flex items-center justify-center">
              <Package size={24} />
            </div>
          </div>
        </div>

        {/* الخدمات المفعلة */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-secondary">الخدمات المفعلة</p>

              <h3 className="text-3xl font-bold mt-2 text-green-600 font-english">
                {activeCount}
              </h3>
            </div>

            <div className="w-12 h-12 bg-green-50 text-green-600 rounded-xl flex items-center justify-center">
              <CheckCircle size={24} />
            </div>
          </div>
        </div>

        {/* الخدمات المخفية */}
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-text-secondary">الخدمات المخفية</p>

              <h3 className="text-3xl font-bold mt-2 text-gray-500 font-english">
                {services.length - activeCount}
              </h3>
            </div>

            <div className="w-12 h-12 bg-gray-100 text-gray-500 rounded-xl flex items-center justify-center">
              <EyeOff size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* جدول الخدمات */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {/* البحث */}
        <div className="p-5 flex flex-col sm:flex-row gap-4 justify-between border-b border-gray-100">
          <div>
            <h2 className="font-bold text-lg">قائمة الخدمات</h2>

            <p className="text-sm text-text-secondary mt-1">
              جميع الخدمات المتاحة في المنصة
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={19}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="ابحث عن خدمة..."
              className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pr-11 pl-4 outline-none focus:border-primary text-sm"
            />
          </div>
        </div>

        {/* الجدول */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[750px] text-right">
            <thead className="bg-gray-50 text-text-secondary text-sm">
              <tr>
                <th className="px-6 py-4 font-semibold">الخدمة</th>

                <th className="px-6 py-4 font-semibold">السعر</th>

                <th className="px-6 py-4 font-semibold">الحالة</th>

                <th className="px-6 py-4 font-semibold">الإجراءات</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredServices.map((service) => (
                <tr key={service.id} className="hover:bg-gray-50/70 transition">
                  {/* اسم الخدمة */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-blue-50 text-primary flex items-center justify-center overflow-hidden shrink-0">
                        {service.image ? (
                          <img
                            src={service.image}
                            alt={service.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Package size={23} />
                        )}
                      </div>

                      <div>
                        <p className="font-bold text-text-primary">
                          {service.name}
                        </p>

                        <p className="text-xs text-text-secondary mt-1">
                          {service.description}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* السعر */}
                  <td className="px-6 py-4">
                    <p className="font-bold text-text-primary font-english">
                      {service.price}
                    </p>

                    <p className="text-xs text-text-secondary mt-1">
                      {service.unit}
                    </p>
                  </td>

                  {/* الحالة */}
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleToggleService(service.id)}
                      disabled={toggleMutation.isPending}
                      title={
                        service.active
                          ? "اضغط لإيقاف الخدمة"
                          : "اضغط لتفعيل الخدمة"
                      }
                      className={`px-3 py-1.5 rounded-full text-xs font-bold transition disabled:opacity-50 disabled:cursor-not-allowed ${
                        service.active
                          ? "bg-green-50 text-green-700 hover:bg-green-100"
                          : "bg-gray-100 text-gray-500 hover:bg-gray-200"
                      }`}
                    >
                      {service.active ? "مفعلة" : "مخفية"}
                    </button>
                  </td>

                  {/* الإجراءات */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openEditModal(service)}
                        title="تعديل"
                        className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                      >
                        <Pencil size={18} />
                      </button>

                      <button
                        onClick={() => handleDelete(service.id)}
                        title="حذف"
                        disabled={deleteMutation.isPending}
                        className="p-2 rounded-lg text-red-500 hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {filteredServices.length === 0 && (
                <tr>
                  <td
                    colSpan="4"
                    className="text-center py-12 text-text-secondary"
                  >
                    لا توجد خدمات مطابقة لبحثك.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* عدد النتائج */}
        <div className="p-4 border-t border-gray-100 text-sm text-text-secondary">
          عدد النتائج: {filteredServices.length}
        </div>
      </div>

      {/* نافذة الإضافة والتعديل */}
      <ServiceModal
        isOpen={modalOpen}
        onClose={() => {
          if (!createMutation.isPending && !updateMutation.isPending) {
            setModalOpen(false);
          }
        }}
        onSave={handleSave}
        service={selectedService}
        isSubmitting={createMutation.isPending || updateMutation.isPending}
      />
    </div>
  );
}
