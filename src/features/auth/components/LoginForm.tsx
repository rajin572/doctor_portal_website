"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { AlertCircle, Clock, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FormInput, FormPassword } from "@/components/ui/CustomUi/ReuseForm/Form";
import { loginUser } from "@/service/AuthService/AuthServiceAPi";
import { cn } from "@/lib/utils";
import { code, form, notice as noticeCls, noticeTone } from "@/styles/ui";

const loginSchema = z.object({
  email: z.string().trim().min(1, "Enter your email address.").pipe(z.email("Enter a valid email address.")),
  password: z.string().min(1, "Enter your password.").min(6, "Passwords are at least 6 characters."),
});
type LoginValues = z.infer<typeof loginSchema>;

type Notice = { kind: "err" | "warn" | "info"; node: React.ReactNode } | null;

/** Accept only same-site relative paths for ?next= (no open redirect). */
const safeNext = (next?: string) => (next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/login") ? next : "/dashboard");

export default function LoginForm({ next, expired, demo }: { next?: string; expired?: boolean; demo: { email: string; password: string } | null }) {
  const router = useRouter();
  const [notice, setNotice] = useState<Notice>(expired ? { kind: "info", node: "Your session expired. Sign in again to pick up where you left off." } : null);
  const [limited, setLimited] = useState(false);
  const { control, handleSubmit, setValue, setFocus, formState } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  useEffect(() => setFocus("email"), [setFocus]);

  const onSubmit = async (values: LoginValues) => {
    setNotice(expired ? notice : null);
    const res = await loginUser({ body: values });
    if (res.success) {
      router.replace(safeNext(next));
      router.refresh();
      return;
    }
    if (res.status === 429) {
      setLimited(true);
      setNotice({ kind: "warn", node: <><b>Too many sign-in attempts.</b> For your security, try again in 15 minutes.</> });
    } else if (res.status === 401 || res.status === 403) {
      setNotice({ kind: "err", node: res.status === 403 ? <><b>This account doesn&apos;t have admin access.</b> Use the admin account your clinic set up.</> : <><b>Invalid email or password.</b> Check both and try again.</> });
      setValue("password", "");
      setFocus("password");
    } else {
      setNotice({ kind: "err", node: <><b>Couldn&apos;t sign in.</b> {res.message || "The server didn't respond. Try again."}</> });
    }
  };

  const busy = formState.isSubmitting;
  const Icon = notice?.kind === "warn" ? Lock : notice?.kind === "info" ? Clock : AlertCircle;

  return (
    <form className="grid w-[360px] max-w-full gap-5 max-md:w-auto" aria-labelledby="lg-t" noValidate onSubmit={handleSubmit(onSubmit)}>
      <div>
        <h1 id="lg-t" className={`m-0 font-display text-[36px] leading-[1.05] font-semibold tracking-[-0.025em]`}>Sign in</h1>
        <p className="mx-0 mt-1 mb-0 text-lighter-color">Admin access only. Use the account your clinic set up for you.</p>
      </div>
      {notice?.kind === "info" && (
        <div className={cn(noticeCls, noticeTone.info)} role="status"><Icon size={16} aria-hidden="true" /><div>{notice.node}</div></div>
      )}
      <div className={form}>
        <FormInput control={control} name="email" label="Email" type="email" placeholder="you@clinic.com" autoComplete="username" disabled={busy} />
        <FormPassword control={control} name="password" label="Password" placeholder="Your password" disabled={busy} />
      </div>
      {notice && notice.kind !== "info" && (
        <div className={cn(noticeCls, noticeTone[notice.kind])} role="alert"><Icon size={16} aria-hidden="true" /><div>{notice.node}</div></div>
      )}
      <Button type="submit" size="lg" block loading={busy} loadingText="Signing in…" disabled={limited}>
        Sign in
      </Button>
      {demo && (
        <div className="flex flex-wrap gap-1.5 border-t border-line-color pt-3.5 text-[12.5px] text-lighter-color">
          <span>Demo account</span>
          <span className={code} style={{ color: "var(--color-base-color)" }}>{demo.email}</span>
          <span>with password</span>
          <span className={code} style={{ color: "var(--color-base-color)" }}>{demo.password}</span>
        </div>
      )}
    </form>
  );
}
