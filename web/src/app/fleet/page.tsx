import { listBranches, listFleet } from "@/lib/queries";
import { FleetCatalogClient } from "@/components/FleetCatalogClient";

export const dynamic = "force-dynamic";

export default async function FleetPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : undefined;
  const category = typeof sp.category === "string" ? sp.category : undefined;
  const city = typeof sp.city === "string" ? sp.city : undefined;
  const driverMode = typeof sp.driverMode === "string" ? sp.driverMode : undefined;
  const pickupAt = typeof sp.pickupAt === "string" ? sp.pickupAt : undefined;
  const returnAt = typeof sp.returnAt === "string" ? sp.returnAt : undefined;

  const vehicles = listFleet({
    q,
    category,
    city,
    driverMode,
    pickupAt,
    returnAt,
    sort: "featured",
  });
  const branches = listBranches();

  return (
    <FleetCatalogClient
      initialVehicles={vehicles}
      branches={branches}
      initialQuery={{ q, category, city, driverMode, pickupAt, returnAt }}
    />
  );
}
