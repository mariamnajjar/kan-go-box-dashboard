import { useEffect, useState } from "react";
import { X } from "lucide-react";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  unit: "FIXED",
  image: "",
};

export default function ServiceModal({
  isOpen,
  onClose,
  onSave,
  service,
  isSubmitting = false,
}) {
  const [formData, setFormData] = useState(emptyForm);

  // تعبئة البيانات عند التعديل أو تفريغها عند الإضافة
  useEffect(() => {
    if (service) {
      setFormData({
        name: service.name || "",
        description: service.description || "",
        price: service.price || "",
        unit: service.pricingUnit || "FIXED",
        image: service.image || service.thumbnailUrl || "",
      });
    } else {
      setFormData(emptyForm);
    }
  }, [service, isOpen]);

  if (!isOpen) return null;

  // تحديث الحقول
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // إرسال البيانات إلى ServicesPage
  const handleSubmit = (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      alert("يرجى إدخال اسم الخدمة");
      return;
    }

    if (!formData.price || Number(formData.price) <= 0) {
      alert("يرجى إدخال سعر صحيح وأكبر من صفر");
      return;
    }

    onSave({
      ...formData,
      name: formData.name.trim(),
      description: formData.description.trim(),
      price: Number(formData.price),
      image: formData.image.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div
        className="bg-white rounded-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto"
        dir="rtl"
      >
        {/* رأس النافذة */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-text-primary">
            {service ? "تعديل الخدمة" : "إضافة خدمة جديدة"}
          </h2>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="p-2 hover:bg-gray-100 rounded-lg disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* اسم الخدمة */}
          <div>
            <label className="block text-sm font-semibold mb-2">
              اسم الخدمة
            </label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              disabled={isSubmitting}
              placeholder="أدخل اسم الخدمة"
              className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-primary disabled:bg-gray-100"
            />
          </div>

          {/* وصف الخدمة */}
          <div>
            <label className="block text-sm font-semibold mb-2">
              وصف الخدمة
            </label>

            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="3"
              disabled={isSubmitting}
              placeholder="أدخل وصف الخدمة"
              className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-primary disabled:bg-gray-100"
            />
          </div>

          {/* السعر */}
          <div>
            <label className="block text-sm font-semibold mb-2">السعر</label>

            <input
              type="number"
              name="price"
              value={formData.price}
              onChange={handleChange}
              required
              min="0.01"
              step="0.01"
              disabled={isSubmitting}
              placeholder="أدخل السعر"
              className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-primary disabled:bg-gray-100"
            />
          </div>

          {/* وحدة التسعير */}
          <div>
            <label className="block text-sm font-semibold mb-2">
              وحدة التسعير
            </label>

            <select
              name="unit"
              value={formData.unit}
              onChange={handleChange}
              disabled={isSubmitting}
              className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-primary disabled:bg-gray-100"
            >
              <option value="FIXED">سعر ثابت</option>
            </select>
          </div>

          {/* رابط الصورة */}
          <div>
            <label className="block text-sm font-semibold mb-2">
              رابط صورة الخدمة (اختياري)
            </label>

            <input
              type="url"
              name="image"
              value={formData.image}
              onChange={handleChange}
              disabled={isSubmitting}
              placeholder="https://example.com/image.jpg"
              className="w-full border border-gray-200 rounded-xl p-3 outline-none focus:border-primary disabled:bg-gray-100"
            />
          </div>

          {/* الأزرار */}
          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-primary text-white rounded-xl py-3 font-semibold hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting
                ? "جارٍ الحفظ..."
                : service
                  ? "حفظ التعديلات"
                  : "إضافة الخدمة"}
            </button>

            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="flex-1 bg-gray-100 text-gray-700 rounded-xl py-3 font-semibold hover:bg-gray-200 disabled:opacity-50"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
