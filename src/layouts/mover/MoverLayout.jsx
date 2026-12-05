import { Outlet, NavLink } from "react-router-dom";
import { Package, ClipboardList, UserCircle, LogOut } from "lucide-react";

export default function MoverLayout() {
  return (
    <div className="min-h-screen bg-background">
      {/* الشريط العلوي */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-5 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 bg-primary rounded-xl flex items-center justify-center text-white">
              <Package size={25} />
            </div>

            <div>
              <h1 className="font-bold text-primary font-english text-lg">
                Kan Go Box
              </h1>
              <p className="text-xs text-text-secondary">لوحة موظف النقل</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2">
              <div className="w-10 h-10 bg-blue-50 text-primary rounded-full flex items-center justify-center">
                <UserCircle size={25} />
              </div>

              <div>
                <p className="text-sm font-bold">موظف النقل</p>
                <p className="text-xs text-text-secondary">Mover</p>
              </div>
            </div>

            <button
              onClick={() => (window.location.href = "/login")}
              className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
              title="تسجيل الخروج"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>

        {/* روابط التنقل */}
        <nav className="border-t border-gray-100">
          <div className="max-w-7xl mx-auto px-5 flex gap-2">
            <NavLink
              to="/mover/orders"
              className={({ isActive }) =>
                `flex items-center gap-2 px-4 py-4 border-b-2 text-sm font-semibold ${
                  isActive
                    ? "border-primary text-primary"
                    : "border-transparent text-text-secondary hover:text-primary"
                }`
              }
            >
              <ClipboardList size={19} />
              الطلبات الواردة
            </NavLink>
          </div>
        </nav>
      </header>

      {/* محتوى الصفحة */}
      <main className="max-w-7xl mx-auto p-5 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}
