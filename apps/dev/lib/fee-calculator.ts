export function calculateFee(grossAmount: number): {
  fee: number;
  driverAmount: number;
} {
  if (grossAmount <= 4000) {
    return { fee: 0, driverAmount: grossAmount };
  }

  const rawFee = 0.25 * (grossAmount - 4000);
  const fee = Math.min(rawFee, 1500);
  const driverAmount = grossAmount - fee;

  return { fee, driverAmount };
}

export function formatNaira(amount: number): string {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
  }).format(amount);
}
