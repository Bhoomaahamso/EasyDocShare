import { SignUp } from "@clerk/nextjs";
import { AuthLayout, clerkAppearance } from "@/components/auth/AuthLayout";

export default function Page() {
  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start sending document requests in minutes."
    >
      <SignUp path="/sign-up" appearance={clerkAppearance} />
    </AuthLayout>
  );
}
