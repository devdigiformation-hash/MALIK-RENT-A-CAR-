import { notFound } from "next/navigation";
import { getVehicleBySlugOrId, listBranches } from "@/lib/queries";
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

  return (
    <VehicleDetailClient
      vehicle={data.vehicle}
      blockedWindows={data.blockedWindows}
      branches={branches}
    />
  );
}
