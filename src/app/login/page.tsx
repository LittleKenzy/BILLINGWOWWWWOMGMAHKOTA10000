import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { LoginForm } from "@/app/login/login-form";
import { BUSINESS } from "@/lib/constants";
import { Gamepad2 } from "lucide-react";

export default async function LoginPage() {
  const session = await getSession();
  if (session) redirect("/dashboard");

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-primary/10 p-4">
      <div className="w-full max-w-md">
        <div className="glass-card p-8 space-y-6">
          <div className="flex flex-col items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/20 text-primary">
              <Gamepad2 className="h-8 w-8" />
            </div>
            <div className="text-center">
              <h1 className="text-2xl font-bold tracking-tight">{BUSINESS.name}</h1>
              <p className="text-sm text-muted-foreground mt-1">Sistem Billing · {BUSINESS.location}</p>
            </div>
          </div>
          <LoginForm />
        </div>
        <p className="text-center text-xs text-muted-foreground mt-4">
          {BUSINESS.address} · {BUSINESS.phone} · {BUSINESS.instagram}
        </p>
      </div>
    </div>
  );
}
