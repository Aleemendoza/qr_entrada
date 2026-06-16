import { LoginForm } from "@/components/login-form";
import { SiteHeader } from "@/components/site-header";

export default function LoginPage() {
  return (
    <>
      <SiteHeader />
      <main className="shell pb-16 pt-8">
        <LoginForm />
      </main>
    </>
  );
}
