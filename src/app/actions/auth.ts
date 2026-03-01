"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { verifyPassword, createSession, setSessionCookie, clearSession } from "@/lib/auth";

export async function login(formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  if (!email || !password) {
    return { error: "Email dan password wajib diisi." };
  }
  const user = await prisma.user.findUnique({ where: { email: email.trim() } });
  if (!user) {
    return { error: "Email atau password salah." };
  }
  const valid = await verifyPassword(password, user.password);
  if (!valid) {
    return { error: "Email atau password salah." };
  }
  const token = await createSession({
    userId: user.id,
    email: user.email,
  });
  await setSessionCookie(token);
  redirect("/dashboard");
}

export async function logout() {
  await clearSession();
  redirect("/login");
}
