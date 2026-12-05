import { Menu, Bell, UserCircle, ChevronDown } from "lucide-react";

export default function Topbar({ onMenuClick }) {
  return (
    <header className="h-20 bg-white border-b border-gray-100 px-5 md:px-8 flex items-center justify-between sticky top-0 z-30">
      {/* الجانب الأيمن */}
      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="md:hidden p-2 rounded-lg hover:bg-gray-100 text-gray-600"
        >
          <Menu size={24} />
        </button>

        <div>
          <h2 className="font-bold text-text-primary text-lg">لوحة التحكم</h2>

          <p className="text-xs text-text-secondary hidden sm:block">
            أهلاً بك في نظام إدارة Kan Go Box
          </p>
        </div>
      </div>

      {/* الجانب الأيسر */}
      <div className="flex items-center gap-3 md:gap-5">
        <button className="relative p-2 text-gray-500 hover:bg-gray-100 rounded-full">
          <Bell size={22} />

          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        <div className="h-9 w-px bg-gray-200" />

        <button className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-blue-50 text-primary flex items-center justify-center">
            <UserCircle size={25} />
          </div>

          <div className="hidden sm:block text-right">
            <p className="text-sm font-bold text-text-primary">المدير</p>

            <p className="text-xs text-text-secondary">Admin</p>
          </div>

          <ChevronDown size={16} className="text-gray-400 hidden sm:block" />
        </button>
      </div>
    </header>
  );
}
