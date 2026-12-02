import { notFound } from "next/navigation";
import { getVehicleBySlugOrId, listBranches } from "@/lib/queries";
import { BookPageClient } from "@/components/BookPageClient";

export const dynamic = "force-dynamic";

export default async function BookVehiclePage({
  params,
}: {
  params: Promise<{ vehicleId: string }>;
}) {
  const { vehicleId } = await params;
  const found = getVehicleBySlugOrId(vehicleId);
  if (!found) {
    notFound();
  }
  const branches = listBranches();

  return <BookPageClient vehicle={found.vehicle} branches={branches} />;
}
