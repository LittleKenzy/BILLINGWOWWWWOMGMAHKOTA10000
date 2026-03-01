"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Gamepad2,
  Tv,
  Receipt,
  Package,
  History,
  Wallet,
  Settings,
  LogOut,
} from "lucide-react";
import { cn } from "@/components/ui/cn";
import { Button } from "@/components/ui/button";
import { BUSINESS } from "@/lib/constants";
import { logout } from "@/app/actions/auth";

const nav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/billing", label: "Billing", icon: Receipt },
  { href: "/playstations", label: "PS Management", icon: Gamepad2 },
  { href: "/tvs", label: "TV Management", icon: Tv },
  { href: "/products", label: "Produk", icon: Package },
  { href: "/transactions", label: "Riwayat", icon: History },
  { href: "/saldo", label: "Saldo", icon: Wallet },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-border/50 bg-background/95 backdrop-blur-xl"
    >
      <div className="flex h-full flex-col">
        <div className="flex h-16 items-center gap-2 border-b border-border/50 px-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/20 text-primary">
            <Gamepad2 className="h-5 w-5" />
          </div>
          <span className="font-bold text-foreground">MAHKOTA</span>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
          {nav.map((item, i) => {
            const isActive = pathname === item.href;
            return (
              <motion.div
                key={item.href}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Link href={item.href}>
                  <span
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-200",
                      isActive
                        ? "bg-primary/20 text-primary shadow-inner"
                        : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                    )}
                  >
                    <item.icon className="h-5 w-5 shrink-0" />
                    {item.label}
                  </span>
                </Link>
              </motion.div>
            );
          })}
        </nav>
        <div className="border-t border-border/50 p-3">
          <form action={logout}>
            <Button type="submit" variant="ghost" size="sm" className="w-full justify-start gap-3">
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </form>
        </div>
        <div className="border-t border-border/50 p-3 text-xs text-muted-foreground">
          <p className="font-medium text-foreground">{BUSINESS.name}</p>
          <p>{BUSINESS.address}</p>
          <p>{BUSINESS.phone}</p>
          <p>{BUSINESS.instagram}</p>
        </div>
      </div>
    </motion.aside>
  );
}
