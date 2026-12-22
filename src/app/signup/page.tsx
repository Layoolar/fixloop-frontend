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
    <Suspense fallback={null}>
      <Signup />
    </Suspense>
  );
}
