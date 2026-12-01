import { PasswordForm } from "@/components/forms/member-forms";
import { requireMember } from "@/lib/server/member-auth";

export default async function PasswordPage() {
  await requireMember();
  return (
    <div className="max-w-xl">
      <h2 className="mb-5 text-3xl text-maroon-800">पासवर्ड बदलें</h2>
      <PasswordForm mode="change" />
    </div>
  );
}
