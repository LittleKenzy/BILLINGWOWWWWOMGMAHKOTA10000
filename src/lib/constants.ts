export const PS_HOURLY_RATES: Record<string, number> = {
  PS3: 5000,
  PS4: 8000,
  PS5: 12000,
};

export const BUSINESS = {
  name: "RENTAL PS MAHKOTA",
  address: "Jl Raden Wijaya RT 6 RW 1 Sidokumpul Sidoarjo",
  phone: "082395928309",
  instagram: "@mahkota_games",
  location: "Sidoarjo",
} as const;

// Warning threshold: minutes left before time's up to show warning
export const BILLING_WARNING_MINUTES = 5;

// Polling interval for active billings (ms)
export const BILLING_POLL_INTERVAL = 2000;
