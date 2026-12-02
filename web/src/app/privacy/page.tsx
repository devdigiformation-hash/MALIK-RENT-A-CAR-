import { PolicyShell } from "@/components/PolicyShell";

export default function PrivacyPage() {
  return (
    <PolicyShell
      title="Privacy & Identity Retention Policy"
      subtitle="Draft privacy notice covering CNIC, driving license, and customer contact handling."
      sections={[
        {
          heading: "1. Minimal Collection",
          body: "Customer CNIC metadata and license verification status are collected strictly when required for vehicle handover and security compliance. Sensitive identity numbers are never exposed publicly.",
        },
        {
          heading: "2. Access Control & Auditability",
          body: "Only authorized staff roles (owner, manager, booking agent) may view customer contact details; all booking status modifications generate immutable audit events.",
        },
      ]}
    />
  );
}
