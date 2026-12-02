const FAQS = [
  {
    q: "Are the listed vehicles, rates, and Lahore branch address live right now?",
    a: "This build runs with clearly labeled DEMO records for portfolio demonstration. Real fleet units, verified PKR rates, branch address confirmation, and WhatsApp activation require owner sign-off prior to production launch.",
  },
  {
    q: "What documents are required for Self-Drive vs With-Chauffeur bookings?",
    a: "Chauffeur-driven trips typically require customer contact confirmation and itinerary details. Self-drive rentals (on eligible models) require a valid Pakistani driving license, original CNIC verification, and a refundable security deposit.",
  },
  {
    q: "Can two customers reserve the same vehicle for overlapping dates?",
    a: "No. Our backend performs atomic date-overlap checks inside a database transaction against confirmed/active bookings and maintenance blocks.",
  },
  {
    q: "How are mileage, fuel, and late returns handled?",
    a: "Each vehicle carries a daily mileage allowance (e.g. 180–260 km/day) and per-km overage rate. Fuel is normally matched at return, and late return policies are subject to owner-approved terms.",
  },
];

export default function FaqPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-28 pb-20 space-y-6">
      <div className="space-y-2">
        <span className="px-3 py-1 rounded-full bg-[#E50920]/15 border border-[#E50920]/30 text-[#FF6B7A] text-xs font-semibold uppercase">
          FAQ & Eligibility
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white">
          Frequently Asked Questions
        </h1>
      </div>

      <div className="space-y-4">
        {FAQS.map((item) => (
          <div key={item.q} className="glass-card rounded-3xl p-6 space-y-2">
            <h2 className="text-base font-bold text-white">{item.q}</h2>
            <p className="text-sm text-[#A1A8B5] leading-relaxed">{item.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
