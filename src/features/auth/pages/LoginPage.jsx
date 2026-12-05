import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Package, Mail, Lock, Eye, EyeOff, ArrowLeft } from "lucide-react";

import { login } from "../services/authService";

export default function LoginPage() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const data = await login(email, password);

      if (data.user.role === "ADMIN") {
        navigate("/admin");
      } else if (data.user.role === "MOVER") {
        navigate("/mover/orders");
      } else {
        alert("هذا الحساب ليس لديه صلاحية الدخول إلى لوحة التحكم");
      }
    } catch (error) {
      console.error("Login Error:", error);

      alert(error.response?.data?.message || "حدث خطأ أثناء تسجيل الدخول");
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center bg-background p-5">
      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl overflow-hidden grid md:grid-cols-2">
        {/* الجانب التعريفي */}
        <section className="hidden md:flex flex-col justify-between bg-primary text-white p-12">
          <div>
            <div className="flex items-center gap-3 mb-16">
              <div className="bg-white/15 p-3 rounded-xl">
                <Package size={32} />
              </div>

              <span className="text-2xl font-bold font-english">
                Kan Go Box
              </span>
            </div>

            <h1 className="text-4xl font-bold leading-relaxed mb-5">
              أهلاً بك في لوحة التحكم
            </h1>

            <p className="text-white/75 text-lg leading-9">
              منصة واحدة لإدارة الخدمات والطلبات ومتابعة عمليات النقل بكل سهولة
              واحترافية.
            </p>
          </div>

          <p className="text-white/60 text-sm">أمان شحنتك ووقتك مسؤوليتنا</p>
        </section>

        {/* نموذج تسجيل الدخول */}
        <section className="p-7 sm:p-12 flex flex-col justify-center">
          <div className="md:hidden flex items-center gap-3 mb-10">
            <div className="bg-primary text-white p-3 rounded-xl">
              <Package size={26} />
            </div>

            <span className="text-xl font-bold text-primary font-english">
              Kan Go Box
            </span>
          </div>

          <div className="mb-9">
            <h2 className="text-3xl font-bold text-text-primary mb-3">
              تسجيل الدخول
            </h2>

            <p className="text-text-secondary">
              أدخل بياناتك للوصول إلى لوحة التحكم
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* البريد الإلكتروني */}
            <div>
              <label className="block text-sm font-semibold mb-2">
                البريد الإلكتروني
              </label>

              <div className="relative">
                <Mail
                  size={20}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@email.com"
                  className="w-full border border-gray-200 rounded-xl py-3.5 pr-12 pl-4 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition"
                />
              </div>
            </div>

            {/* كلمة المرور */}
            <div>
              <label className="block text-sm font-semibold mb-2">
                كلمة المرور
              </label>

              <div className="relative">
                <Lock
                  size={20}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="أدخل كلمة المرور"
                  className="w-full border border-gray-200 rounded-xl py-3.5 pr-12 pl-12 outline-none focus:border-primary focus:ring-2 focus:ring-primary/10 transition"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            {/* زر تسجيل الدخول */}
            <button
              type="submit"
              className="w-full bg-primary hover:bg-blue-800 text-white rounded-xl py-4 font-bold flex items-center justify-center gap-2 transition"
            >
              تسجيل الدخول
              <ArrowLeft size={20} />
            </button>
          </form>

          <p className="text-center text-xs text-gray-400 mt-8">
            © Kan Go Box - جميع الحقوق محفوظة
          </p>
        </section>
      </div>
    </main>
  );
}
