import { listBranches, listFleet } from "@/lib/queries";
import { HomeClient } from "@/components/HomeClient";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const vehicles = listFleet({ sort: "featured" });
  const branches = listBranches();

  return <HomeClient vehicles={vehicles} branches={branches} />;
}
