import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

const initialOrders = [
  {
    id: "KGB-2001",
    customer: "أحمد محمد",
    phone: "0599000001",
    from: "رام الله - المصايف",
    to: "نابلس - رفيديا",
    date: "2026-12-10",
    time: "10:00",
    boxes: [
      { id: 1, name: "صندوق عادي", quantity: 5 },
      { id: 2, name: "صندوق هش", quantity: 2 },
    ],
    extraServices: ["تغليف احترافي"],
    status: "pending",
    currentStep: 0,
    rejectionReason: "",
    mover: null,
  },
  {
    id: "KGB-2002",
    customer: "سارة خالد",
    phone: "0599000002",
    from: "البيرة - حي أم الشرايط",
    to: "رام الله - الطيرة",
    date: "2026-12-12",
    time: "12:00",
    boxes: [{ id: 1, name: "صندوق عادي", quantity: 8 }],
    extraServices: ["فك وتركيب الأثاث"],
    status: "pending",
    currentStep: 0,
    rejectionReason: "",
    mover: null,
  },
  {
    id: "KGB-2003",
    customer: "محمود حسن",
    phone: "0599000003",
    from: "نابلس - المركز",
    to: "جنين - الجامعة",
    date: "2026-12-15",
    time: "09:00",
    boxes: [
      { id: 1, name: "صندوق عادي", quantity: 4 },
      { id: 2, name: "صندوق هش", quantity: 3 },
    ],
    extraServices: [],
    status: "pending",
    currentStep: 0,
    rejectionReason: "",
    mover: null,
  },
];

const useOrdersStore = create(
  persist(
    (set) => ({
      orders: initialOrders,

      acceptOrder: (id) =>
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === id ? { ...order, status: "accepted" } : order,
          ),
        })),

      rejectOrder: (id, reason) =>
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === id
              ? {
                  ...order,
                  status: "rejected",
                  rejectionReason: reason,
                }
              : order,
          ),
        })),

      updateOrderStep: (id, step) =>
        set((state) => ({
          orders: state.orders.map((order) =>
            order.id === id
              ? {
                  ...order,
                  currentStep: step,
                  status: step === 2 ? "completed" : "in_progress",
                }
              : order,
          ),
        })),
    }),
    {
      name: "kan-go-box-orders",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

export default useOrdersStore;
