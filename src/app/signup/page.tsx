"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";

function Signup() {
  // ?invite=<token> joins an existing workspace instead of creating one.
  const invite = useSearchParams().get("invite");
  return <AuthForm mode="signup" invite={invite} />;
}

export default function SignupPage() {
  return (
    // The fallback is the same form, so the page HTML has its heading and fields before scripts load.
    <Suspense fallback={<AuthForm mode="signup" invite={null} />}>
      <Signup />
    </Suspense>
  );
}
