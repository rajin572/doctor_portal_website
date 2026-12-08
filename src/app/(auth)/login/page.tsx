import type { Metadata } from "next";
import LoginArt from "@/features/auth/components/LoginArt";
import LoginForm from "@/features/auth/components/LoginForm";
import { showDemoCredentials } from "@/helpers/config/envConfig";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const sp = await searchParams;
  const next = typeof sp.next === "string" ? sp.next : undefined;
  return (
    <div className="login">
      <LoginArt />
      <div className="lg-form">
        <LoginForm next={next} expired={sp.expired === "1"} showDemo={showDemoCredentials()} />
      </div>
    </div>
  );
}
