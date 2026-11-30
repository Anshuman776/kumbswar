interface CheckoutOptions {
  key: string;
  order_id: string;
  amount: number;
  currency: "INR";
  name: string;
  description: string;
  prefill: { name: string; email: string; contact: string };
  theme: { color: string };
  handler: () => void;
  modal: { ondismiss: () => void };
}

declare global {
  interface Window {
    Razorpay?: new (options: CheckoutOptions) => { open(): void };
  }
}

const SRC = "https://checkout.razorpay.com/v1/checkout.js";

/** Loads Razorpay's script only when a donor actually proceeds to pay. */
function loadScript(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = SRC;
    s.onload = () => resolve();
    s.onerror = () => {
      s.remove();
      reject(new Error("checkout script failed to load"));
    };
    document.head.append(s);
  });
}

export type CheckoutInput = Omit<CheckoutOptions, "handler" | "modal" | "theme" | "currency">;

/** "submitted" means the donor completed checkout. It is not proof of payment; only the webhook is. */
export async function openCheckout(input: CheckoutInput): Promise<"submitted" | "dismissed"> {
  await loadScript();
  const Razorpay = window.Razorpay;
  if (!Razorpay) throw new Error("checkout unavailable");
  return new Promise((resolve) => {
    new Razorpay({
      ...input,
      currency: "INR",
      theme: { color: "#5c1523" },
      handler: () => resolve("submitted"),
      modal: { ondismiss: () => resolve("dismissed") },
    }).open();
  });
}
