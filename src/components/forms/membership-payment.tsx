"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { site } from "@/content/site";
import { formatInr } from "@/lib/donation";
import { FormStatus } from "./form-parts";
import { openCheckout } from "./razorpay-checkout";
import { postJson, type FormState } from "./use-form";

interface Order { orderId: string; keyId: string; amountPaise: number; name: string; email: string; mobile: string }

async function confirmed(url: string): Promise<boolean> {
  for (let i = 0; i < 15; i++) {
    await new Promise((r) => setTimeout(r, 2000));
    try {
      const res = await fetch(url, { cache: "no-store" });
      if (res.ok && ((await res.json()) as { status: string }).status === "successful") return true;
    } catch {
      // Transient network failure: keep polling.
    }
  }
  return false;
}

export function MembershipPayment({ amountPaise, enabled, renewal }: { amountPaise: number; enabled: boolean; renewal?: boolean }) {
  const [state, setState] = useState<FormState>({ kind: "idle" });
  const [checking, setChecking] = useState(false);
  const router = useRouter();
  const busy = state.kind === "sending";

  async function pay() {
    setState({ kind: "sending" });
    const order = await postJson<Order>(renewal ? "/api/member/renew" : "/api/membership/order", {});
    if (!order.ok || !order.orderId || !order.keyId || !order.amountPaise) {
      setState({ kind: "error", message: order.message ?? "भुगतान प्रारंभ नहीं हो सका।" });
      return;
    }
    try {
      const outcome = await openCheckout({
        key: order.keyId,
        order_id: order.orderId,
        amount: order.amountPaise,
        name: site.nameEn,
        description: renewal ? "सदस्यता नवीनीकरण" : "सदस्यता शुल्क",
        prefill: { name: order.name ?? "", email: order.email ?? "", contact: order.mobile ?? "" },
      });
      if (outcome === "dismissed") {
        setState({ kind: "error", message: "भुगतान पूरा नहीं हुआ। आपका आवेदन सुरक्षित है, आप पुनः प्रयास कर सकते हैं।" });
        return;
      }
    } catch {
      setState({ kind: "error", message: "भुगतान पृष्ठ नहीं खुल सका। कोई राशि नहीं ली गई है।" });
      return;
    }
    setChecking(true);
    const done = await confirmed(renewal ? `/api/member/renew?order=${order.orderId}` : "/api/membership/status");
    setChecking(false);
    if (done) {
      setState(renewal ? { kind: "success", message: "भुगतान सत्यापित हो गया है। आपकी सदस्यता की अवधि बढ़ा दी गई है।" } : { kind: "idle" });
      router.refresh();
    }
    else setState({ kind: "error", message: `भुगतान की पुष्टि अभी प्राप्त नहीं हुई है। कृपया दोबारा भुगतान न करें। संदर्भ संख्या ${order.orderId} के साथ हमसे संपर्क करें।` });
  }

  return (
    <div className="space-y-4">
      <FormStatus state={state} />
      {checking && <p role="status" className="font-medium text-maroon-800">भुगतान की पुष्टि की जा रही है। कृपया यह पृष्ठ बंद न करें।</p>}
      <Button type="button" size="lg" onClick={pay} disabled={!enabled || busy}>{busy ? "कृपया प्रतीक्षा करें" : `${formatInr(amountPaise / 100)} भुगतान करें`}</Button>
    </div>
  );
}
