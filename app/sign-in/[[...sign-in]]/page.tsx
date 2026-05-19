import { SignIn } from "@clerk/nextjs";
import { AuthLayout, clerkAppearance } from "@/components/auth/AuthLayout";

export default function Page() {
  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to manage your document requests."
    >
      <SignIn path="/sign-in" appearance={clerkAppearance} />
    </AuthLayout>
  );
}
