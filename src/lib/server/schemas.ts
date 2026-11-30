import "server-only";
import { z } from "zod";
import { activities, donationCategories } from "@/content/site";
import { DONATION_MAX, DONATION_MIN } from "@/lib/donation";
import { normaliseMobile } from "@/lib/phone";

const name = z.string("नाम लिखें").trim().min(2, "कृपया अपना पूरा नाम लिखें").max(100, "नाम बहुत लंबा है");
const email = z.string("ईमेल लिखें").trim().toLowerCase().max(200, "ईमेल बहुत लंबा है").pipe(z.email("कृपया सही ईमेल पता लिखें"));
const mobile = z.string("मोबाइल नंबर लिखें").max(30, "सही मोबाइल नंबर लिखें").transform((v, ctx) => {
  const n = normaliseMobile(v);
  if (!n) {
    ctx.addIssue({ code: "custom", message: "10 अंकों का सही मोबाइल नंबर लिखें" });
    return z.NEVER;
  }
  return n;
});
const optionalText = z.string().trim().max(1000, "संदेश 1000 अक्षरों से छोटा रखें").optional().transform((v) => v || null);

export const membershipSchema = z.object({
  name,
  mobile,
  email,
  address: z.string("पता लिखें").trim().min(8, "कृपया पूरा पता लिखें").max(500, "पता बहुत लंबा है"),
  sevaArea: z.enum(activities.map((a) => a.title), "कृपया सेवा क्षेत्र चुनें"),
  message: optionalText,
});

export const contactSchema = z.object({
  name,
  mobile,
  email: z.union([z.literal("").transform(() => null), email], "कृपया सही ईमेल पता लिखें").optional().transform((v) => v ?? null),
  message: z.string("संदेश लिखें").trim().min(5, "कृपया अपना संदेश लिखें").max(1000, "संदेश 1000 अक्षरों से छोटा रखें"),
});

export const donationSchema = z.object({
  category: z.enum(donationCategories.map((c) => c.id), "कृपया सहयोग का क्षेत्र चुनें"),
  amount: z.coerce
    .number("कृपया सही राशि लिखें")
    .int("राशि पूर्ण रुपयों में लिखें")
    .min(DONATION_MIN, `न्यूनतम राशि ₹${DONATION_MIN} है`)
    .max(DONATION_MAX, "इससे बड़ी राशि के लिए कृपया हमसे संपर्क करें"),
  name,
  mobile,
  email,
  message: optionalText,
});
