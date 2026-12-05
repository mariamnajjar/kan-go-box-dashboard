import { Package, ShieldCheck } from "lucide-react";

function App() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-lg p-10 text-center max-w-md w-full">
        <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-5">
          <Package size={32} color="white" />
        </div>

        <h1 className="text-3xl font-bold text-primary mb-3">Kan Go Box</h1>

        <p className="text-text-secondary mb-6">أمان شحنتك ووقتك مسؤوليتنا</p>

        <div className="flex items-center justify-center gap-2 bg-green-50 text-green-700 rounded-lg p-3">
          <ShieldCheck size={20} />
          <span>تم إعداد المشروع بنجاح</span>
        </div>
      </div>
    </main>
  );
}

export default App;
