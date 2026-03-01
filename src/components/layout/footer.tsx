import { BUSINESS } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="border-t border-border/50 bg-background/80 py-4 backdrop-blur-sm">
      <div className="container flex flex-wrap items-center justify-between gap-4 px-4">
        <div>
          <p className="font-semibold text-foreground">{BUSINESS.name}</p>
          <p className="text-sm text-muted-foreground">
            {BUSINESS.address} · {BUSINESS.location}
          </p>
        </div>
        <div className="text-sm text-muted-foreground">
          <span>Telp: {BUSINESS.phone}</span>
          <span className="mx-2">|</span>
          <span>Instagram: {BUSINESS.instagram}</span>
        </div>
      </div>
    </footer>
  );
}
