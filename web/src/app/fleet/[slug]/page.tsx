import { notFound } from "next/navigation";
import { getVehicleBySlugOrId, listBranches, listFleet } from "@/lib/queries";
import { VehicleDetailClient } from "@/components/VehicleDetailClient";

export const dynamic = "force-dynamic";

export default async function FleetDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const data = getVehicleBySlugOrId(slug);
  if (!data) {
    notFound();
  }
  const branches = listBranches();
  const allFleet = listFleet({ sort: "featured" });
  const relatedVehicles = allFleet
    .filter((v) => v.id !== data.vehicle.id)
    .sort((a, b) => {
      const sameBodyA = a.bodyType === data.vehicle.bodyType ? 1 : 0;
      const sameBodyB = b.bodyType === data.vehicle.bodyType ? 1 : 0;
      return sameBodyB - sameBodyA;
    })
    .slice(0, 3);

  return (
    <VehicleDetailClient
      vehicle={data.vehicle}
      blockedWindows={data.blockedWindows}
      branches={branches}
      relatedVehicles={relatedVehicles}
    />
  );
}
