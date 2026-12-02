import { PolicyShell } from "@/components/PolicyShell";

export default function RentalPolicyPage() {
  return (
    <PolicyShell
      title="Rental, Fuel & Mileage Policy"
      subtitle="Draft operational terms subject to owner confirmation."
      sections={[
        {
          heading: "1. Daily Mileage & Extra Kilometers",
          body: "Each vehicle listing states its daily kilometer allowance and extra-km PKR charge. Multi-day rentals aggregate the daily allowance across the total booking duration.",
        },
        {
          heading: "2. Fuel & Toll Charges",
          body: "Fuel, motorway tolls (M-Tag), and parking fees are borne by the renter unless explicitly included in a confirmed corporate agreement.",
        },
        {
          heading: "3. Security Deposit",
          body: "Refundable deposits are held prior to key handover and released following the return inspection checklist.",
        },
      ]}
    />
  );
}
