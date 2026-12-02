export type UserRole =
  | "owner"
  | "manager"
  | "booking_agent"
  | "driver"
  | "accountant"
  | "customer";

export type DriverPolicy = "with_driver" | "self_drive" | "both";
export type DriverMode = "with_driver" | "self_drive";
export type RentalPlan = "daily" | "weekly" | "monthly";

export type BookingStatus =
  | "draft"
  | "requested"
  | "awaiting_review"
  | "awaiting_payment"
  | "confirmed"
  | "ready_for_pickup"
  | "active"
  | "returned"
  | "completed"
  | "cancelled"
  | "no_show";

export const ACTIVE_LOCKING_STATUSES: BookingStatus[] = [
  "awaiting_payment",
  "confirmed",
  "ready_for_pickup",
  "active",
];

export const STAFF_ROLES: UserRole[] = [
  "owner",
  "manager",
  "booking_agent",
  "driver",
  "accountant",
];

export interface AuthUser {
  id: string;
  tenantId: string;
  role: UserRole;
  fullName: string;
  email: string;
  phone: string | null;
}

export interface FleetVehicleItem {
  id: string;
  modelId: string;
  slug: string;
  brand: string;
  model: string;
  variant: string;
  modelYear: number;
  bodyType: string;
  seats: number;
  bags: number;
  transmission: string;
  fuel: string;
  ac: boolean;
  drivetrain: string;
  color: string;
  description: string;
  branchId: string;
  branchName: string;
  city: string;
  driverPolicy: DriverPolicy;
  dailyMileageKm: number;
  minimumRentalDays: number;
  status: "active" | "maintenance" | "inactive";
  insuranceVerified: boolean;
  isFeatured: boolean;
  isDemo: boolean;
  primaryImage: string;
  gallery: { url: string; altText: string }[];
  dailyPkr: number | null;
  weeklyPkr: number | null;
  monthlyPkr: number | null;
  driverDailyPkr: number;
  securityDepositPkr: number;
  extraKmPkr: number;
  isVerifiedRate: boolean;
  availableForDates?: boolean;
  unavailableReason?: string | null;
  registrationNumber?: string; // Admin only
}

export interface PriceQuote {
  vehicleId: string;
  rentalPlan: RentalPlan;
  driverMode: DriverMode;
  rentalDays: number;
  billingUnits: number;
  unitLabel: string;
  baseRentalPkr: number;
  driverFeePkr: number;
  deliveryFeePkr: number;
  taxPkr: number;
  totalPkr: number;
  depositPkr: number;
  isQuoteOnly: boolean;
  available: boolean;
  conflictReason: string | null;
  lineItems: {
    itemType: string;
    label: string;
    quantity: number;
    unitPkr: number;
    totalPkr: number;
  }[];
}
