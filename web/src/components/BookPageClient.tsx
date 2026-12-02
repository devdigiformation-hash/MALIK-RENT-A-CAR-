"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { VehicleBookingModal } from "./VehicleBookingModal";
import type { FleetVehicleItem } from "@/lib/types";

interface BranchOption {
  id: string;
  name: string;
  city: string;
}

export function BookPageClient({
  vehicle,
  branches,
}: {
  vehicle: FleetVehicleItem;
  branches: BranchOption[];
}) {
  const router = useRouter();
  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <VehicleBookingModal
        vehicle={vehicle}
        branches={branches}
        onClose={() => router.push(`/fleet/${vehicle.slug}`)}
      />
    </div>
  );
}
