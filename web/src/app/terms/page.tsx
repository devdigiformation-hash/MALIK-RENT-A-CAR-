import { PolicyShell } from "@/components/PolicyShell";

export default function TermsPage() {
  return (
    <PolicyShell
      title="Terms & Conditions"
      subtitle="Draft terms template pending Malik’s Rent A Car legal and owner approval."
      sections={[
        {
          heading: "1. Demonstration Scope",
          body: "Bookings created while NEXT_PUBLIC_DEMO_MODE is enabled represent demonstration requests and do not constitute binding commercial contracts until the business launches with verified inventory and rates.",
        },
        {
          heading: "2. Driver Eligibility & Conduct",
          body: "Vehicles must only be operated by the assigned company chauffeur or an approved, licensed self-drive renter in compliance with Pakistani traffic laws.",
        },
        {
          heading: "3. Prohibited Uses",
          body: "Sub-leasing, off-road abuse beyond vehicle rating, racing, or transporting prohibited goods is strictly forbidden.",
        },
      ]}
    />
  );
}
