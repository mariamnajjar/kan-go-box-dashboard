import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Package,
  ClipboardList,
  Users,
  Truck,
  Settings,
  X,
} from "lucide-react";

const menuItems = [
  {
    title: "الرئيسية",
    path: "/admin",
    icon: LayoutDashboard,
  },
  {
    title: "إدارة الخدمات",
    path: "/admin/services",
    icon: Package,
  },
  {
    title: "إدارة الطلبات",
    path: "/admin/orders",
    icon: ClipboardList,
  },
  {
    title: "موظفو النقل",
    path: "/admin/movers",
    icon: Truck,
  },
  {
    title: "المستخدمون",
    path: "/admin/users",
    icon: Users,
  },
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {/* خلفية القائمة على الهاتف */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 bg-black/40 z-40 md:hidden"
        />
      )}

      <aside
        className={`
          fixed top-0 right-0 z-50 h-screen w-64
          bg-white border-l border-gray-100
          flex flex-col transition-transform duration-300
          ${isOpen ? "translate-x-0" : "translate-x-full"}
          md:translate-x-0
        `}
      >
        {/* الشعار */}
        <div className="h-20 px-6 flex items-center justify-between border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-primary rounded-xl flex items-center justify-center text-white">
              <Package size={25} />
            </div>

            <div>
              <h1 className="font-bold text-primary text-lg font-english">
                Kan Go Box
              </h1>
              <p className="text-xs text-text-secondary">لوحة الإدارة</p>
            </div>
          </div>

          <button onClick={onClose} className="md:hidden text-gray-500">
            <X size={22} />
          </button>
        </div>

        {/* روابط القائمة */}
        <nav className="flex-1 p-4 space-y-2">
          <p className="text-xs text-gray-400 font-semibold px-3 mb-4">
            القائمة الرئيسية
          </p>

          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/admin"}
                onClick={onClose}
                className={({ isActive }) => `
                  flex items-center gap-3 px-4 py-3 rounded-xl
                  transition-all duration-200
                  ${
                    isActive
                      ? "bg-primary text-white shadow-md shadow-blue-200"
                      : "text-text-secondary hover:bg-blue-50 hover:text-primary"
                  }
                `}
              >
                <Icon size={20} />
                <span className="font-semibold text-sm">{item.title}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* الإعدادات */}
        <div className="p-4 border-t border-gray-100">
          <button className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-text-secondary hover:bg-gray-50">
            <Settings size={20} />
            <span className="font-semibold text-sm">الإعدادات</span>
          </button>

          <p className="text-center text-xs text-gray-400 mt-4">
            Kan Go Box © 2026
          </p>
        </div>
      </aside>
    </>
  );
}
