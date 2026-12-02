import { PolicyShell } from "@/components/PolicyShell";

export default function CancellationPolicyPage() {
  return (
    <PolicyShell
      title="Cancellation & Rescheduling Policy"
      subtitle="Draft cancellation rules requiring owner verification."
      sections={[
        {
          heading: "1. Early Cancellation",
          body: "Customers may cancel pending or confirmed requests from their My Bookings portal prior to vehicle dispatch. Final refund deductions (if any advance was collected) follow confirmed business terms.",
        },
        {
          heading: "2. No-Show & Late Modification",
          body: "Requests modified within 24 hours of pickup are subject to fleet availability and branch approval.",
        },
      ]}
    />
  );
}
