import { hashPassword } from "./auth";
import { getDb, withImmediateTransaction } from "./db";

const TENANT_ID = "tenant-maliks-lahore";

interface FleetSeedItem {
  modelId: string;
  vehicleId: string;
  slug: string;
  brand: string;
  model: string;
  variant: string;
  year: number;
  bodyType: string;
  seats: number;
  bags: number;
  transmission: string;
  fuel: string;
  drivetrain: string;
  color: string;
  reg: string;
  driverPolicy: "with_driver" | "self_drive" | "both";
  dailyPkr: number | null;
  weeklyPkr: number | null;
  monthlyPkr: number | null;
  driverDailyPkr: number;
  depositPkr: number;
  mileageKm: number;
  featured: number;
  branchId: string;
  image: string;
  extraImages: { url: string; alt: string }[];
  desc: string;
}

const FLEET_20: FleetSeedItem[] = [
  {
    modelId: "mdl-land-cruiser",
    vehicleId: "veh-land-cruiser-1",
    slug: "toyota-land-cruiser",
    brand: "Toyota",
    model: "Land Cruiser",
    variant: "LC300 ZX 4×4",
    year: 2024,
    bodyType: "Luxury",
    seats: 7,
    bags: 6,
    transmission: "Automatic",
    fuel: "Petrol",
    drivetrain: "4x4",
    color: "Obsidian Black",
    reg: "LEC-0099 (DEMO)",
    driverPolicy: "with_driver",
    dailyPkr: 52000,
    weeklyPkr: 335000,
    monthlyPkr: null,
    driverDailyPkr: 4500,
    depositPkr: 120000,
    mileageKm: 220,
    featured: 1,
    branchId: "br-lahore-bedian",
    image: "/fleet/toyota-land-cruiser.jpg",
    extraImages: [],
    desc: "Flagship black Toyota Land Cruiser LC300 4×4 parked outside Malik’s Rent A Car office—available with senior uniformed chauffeur for VIP delegations, weddings, and corporate itineraries.",
  },
  {
    modelId: "mdl-fortuner-sigma",
    vehicleId: "veh-fortuner-sigma-1",
    slug: "toyota-fortuner",
    brand: "Toyota",
    model: "Fortuner",
    variant: "Sigma 4 (2.8L 4×4)",
    year: 2024,
    bodyType: "7-Seater/Family",
    seats: 7,
    bags: 5,
    transmission: "Automatic",
    fuel: "Diesel",
    drivetrain: "4x4",
    color: "Attitude Black",
    reg: "LSA-1616 (DEMO)",
    driverPolicy: "with_driver",
    dailyPkr: 24000,
    weeklyPkr: 155000,
    monthlyPkr: 560000,
    driverDailyPkr: 3500,
    depositPkr: 65000,
    mileageKm: 260,
    featured: 1,
    branchId: "br-lahore-bedian",
    image: "/fleet/toyota-fortuner-sigma.jpg",
    extraImages: [],
    desc: "New-generation 7-seater 4×4 diesel SUV commanding corporate roadshows, family weddings, and high-altitude northern expeditions.",
  },
  {
    modelId: "mdl-hilux-revo",
    vehicleId: "veh-hilux-revo-1",
    slug: "toyota-hilux-revo",
    brand: "Toyota",
    model: "Hilux Revo",
    variant: "Rocco 4×4 Double Cabin",
    year: 2023,
    bodyType: "SUV/4x4",
    seats: 5,
    bags: 6,
    transmission: "Automatic",
    fuel: "Diesel",
    drivetrain: "4x4",
    color: "Super White",
    reg: "LEA-3423 (DEMO)",
    driverPolicy: "with_driver",
    dailyPkr: 22000,
    weeklyPkr: 142000,
    monthlyPkr: 510000,
    driverDailyPkr: 3500,
    depositPkr: 60000,
    mileageKm: 260,
    featured: 1,
    branchId: "br-lahore-bedian",
    image: "/fleet/toyota-hilux-revo.jpg",
    extraImages: [],
    desc: "Rugged 4×4 double-cabin pickup built for site inspections, project logistics, Skardu/Hunza tours, and escort duty.",
  },
  {
    modelId: "mdl-vigo-4x4",
    vehicleId: "veh-vigo-4x4-1",
    slug: "toyota-hilux-vigo",
    brand: "Toyota",
    model: "Hilux Vigo",
    variant: "Champ 4×4 Double Cabin",
    year: 2021,
    bodyType: "SUV/4x4",
    seats: 5,
    bags: 6,
    transmission: "Automatic",
    fuel: "Diesel",
    drivetrain: "4x4",
    color: "Super White",
    reg: "LEV-4410 (DEMO)",
    driverPolicy: "with_driver",
    dailyPkr: 19500,
    weeklyPkr: 126000,
    monthlyPkr: 455000,
    driverDailyPkr: 3500,
    depositPkr: 55000,
    mileageKm: 240,
    featured: 1,
    branchId: "br-lahore-bedian",
    image: "/fleet/toyota-hilux-vigo.jpg",
    extraImages: [],
    desc: "Clean white 4×4 Hilux Vigo double-cabin pickup parked at Malik’s showroom—built for highway escorts, field engineering, and intercity travel.",
  },
  {
    modelId: "mdl-corolla-altis",
    vehicleId: "veh-corolla-altis-1",
    slug: "toyota-corolla-grande",
    brand: "Toyota",
    model: "Corolla",
    variant: "Altis Grande 1.8 CVT",
    year: 2024,
    bodyType: "Sedan",
    seats: 5,
    bags: 3,
    transmission: "Automatic",
    fuel: "Petrol",
    drivetrain: "FWD",
    color: "Super White",
    reg: "LEA-7356 (DEMO)",
    driverPolicy: "both",
    dailyPkr: 9500,
    weeklyPkr: 60000,
    monthlyPkr: 215000,
    driverDailyPkr: 2500,
    depositPkr: 28000,
    mileageKm: 220,
    featured: 1,
    branchId: "br-lahore-bedian",
    image: "/fleet/toyota-corolla-altis.jpg",
    extraImages: [
      { url: "/sequences/video-03/frame-001.jpg", alt: "White Toyota Corolla parked at Malik’s Rent A Car storefront (Demo visual)" },
    ],
    desc: "Flagship Pakistani executive sedan with sunroof, climate control, and spacious boot for Lahore city and motorway travel.",
  },
  {
    modelId: "mdl-yaris-ativ",
    vehicleId: "veh-yaris-ativ-1",
    slug: "toyota-yaris",
    brand: "Toyota",
    model: "Yaris",
    variant: "ATIV X CVT 1.5",
    year: 2023,
    bodyType: "Sedan",
    seats: 5,
    bags: 3,
    transmission: "Automatic",
    fuel: "Petrol",
    drivetrain: "FWD",
    color: "Attitude Black",
    reg: "LER-7286 (DEMO)",
    driverPolicy: "both",
    dailyPkr: 7500,
    weeklyPkr: 48000,
    monthlyPkr: 175000,
    driverDailyPkr: 2500,
    depositPkr: 22000,
    mileageKm: 220,
    featured: 1,
    branchId: "br-lahore-bedian",
    image: "/fleet/toyota-yaris-ativ.jpg",
    extraImages: [],
    desc: "Comfortable compact sedan balancing fuel economy and generous trunk space for airport pickups and family visits.",
  },
  {
    modelId: "mdl-audi-a6",
    vehicleId: "veh-audi-a6-1",
    slug: "audi-a6",
    brand: "Audi",
    model: "A6",
    variant: "Quattro Business Saloon",
    year: 2022,
    bodyType: "Luxury",
    seats: 5,
    bags: 3,
    transmission: "Automatic",
    fuel: "Petrol",
    drivetrain: "AWD",
    color: "Mythos Black",
    reg: "LET-5060 (DEMO)",
    driverPolicy: "with_driver",
    dailyPkr: null,
    weeklyPkr: null,
    monthlyPkr: null,
    driverDailyPkr: 5000,
    depositPkr: 95000,
    mileageKm: 180,
    featured: 1,
    branchId: "br-lahore-dha",
    image: "/fleet/audi-a6.jpg",
    extraImages: [],
    desc: "Black Audi A6 Quattro executive saloon parked outside Malik’s Rent A Car office—tailored for formal events, VIP delegations, and executive receptions.",
  },
  {
    modelId: "mdl-mercedes-e-class",
    vehicleId: "veh-mercedes-e-class-1",
    slug: "mercedes-e-class",
    brand: "Mercedes-Benz",
    model: "E-Class",
    variant: "E200 AMG Line",
    year: 2017,
    bodyType: "Luxury",
    seats: 5,
    bags: 3,
    transmission: "Automatic",
    fuel: "Petrol",
    drivetrain: "RWD",
    color: "Obsidian Black",
    reg: "LES-2017 (DEMO)",
    driverPolicy: "with_driver",
    dailyPkr: null,
    weeklyPkr: null,
    monthlyPkr: null,
    driverDailyPkr: 5000,
    depositPkr: 100000,
    mileageKm: 180,
    featured: 1,
    branchId: "br-lahore-dha",
    image: "/fleet/mercedes-e-class.jpg",
    extraImages: [],
    desc: "Black 2017 Mercedes-Benz E-Class AMG Line parked outside Malik’s Rent A Car office—available with senior uniformed chauffeur for executive & wedding protocol.",
  },
  {
    modelId: "mdl-bmw-4-series",
    vehicleId: "veh-bmw-4-series-1",
    slug: "bmw-4-series",
    brand: "BMW",
    model: "4 Series Gran Coupe",
    variant: "M Sport Crimson Edition",
    year: 2023,
    bodyType: "Luxury",
    seats: 5,
    bags: 3,
    transmission: "Automatic",
    fuel: "Petrol",
    drivetrain: "RWD",
    color: "Obsidian Black / Red",
    reg: "LEB-4400 (DEMO)",
    driverPolicy: "with_driver",
    dailyPkr: null,
    weeklyPkr: null,
    monthlyPkr: null,
    driverDailyPkr: 5000,
    depositPkr: 100000,
    mileageKm: 180,
    featured: 1,
    branchId: "br-lahore-dha",
    image: "/fleet/bmw-4-series.jpg",
    extraImages: [],
    desc: "Custom black-and-crimson BMW 4 Series Gran Coupe M Sport parked outside Malik’s Rent A Car office—ideal for VIP bridal arrivals, executive events, and luxury shoots.",
  },
];

function syncCatalog20(db: ReturnType<typeof getDb>) {
  withImmediateTransaction((tx) => {
    // Deactivate legacy models outside the strict 20-vehicle catalog without breaking historical booking FKs
    const keepIds = FLEET_20.map((f) => `'${f.vehicleId}'`).join(",");
    tx.prepare(
      `UPDATE fleet_vehicles SET status = 'inactive' WHERE tenant_id = ? AND id NOT IN (${keepIds})`
    ).run(TENANT_ID);

    const upsertModel = tx.prepare(
      `INSERT INTO vehicle_models (id, tenant_id, slug, brand, model, variant, body_type, seats, bags, transmission, fuel, ac, drivetrain, description, is_featured, is_demo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, 1)
       ON CONFLICT(id) DO UPDATE SET
         slug = excluded.slug,
         brand = excluded.brand,
         model = excluded.model,
         variant = excluded.variant,
         body_type = excluded.body_type,
         seats = excluded.seats,
         bags = excluded.bags,
         transmission = excluded.transmission,
         fuel = excluded.fuel,
         drivetrain = excluded.drivetrain,
         description = excluded.description,
         is_featured = excluded.is_featured`
    );

    const upsertVehicle = tx.prepare(
      `INSERT INTO fleet_vehicles (id, tenant_id, model_id, branch_id, model_year, color, registration_number, driver_policy, daily_mileage_km, minimum_rental_days, status, insurance_verified, is_demo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'active', 0, 1)
       ON CONFLICT(id) DO UPDATE SET
         model_id = excluded.model_id,
         branch_id = excluded.branch_id,
         model_year = excluded.model_year,
         color = excluded.color,
         driver_policy = excluded.driver_policy,
         daily_mileage_km = excluded.daily_mileage_km,
         status = 'active'`
    );

    const upsertRate = tx.prepare(
      `INSERT INTO rates (id, tenant_id, vehicle_id, daily_pkr, weekly_pkr, monthly_pkr, driver_daily_pkr, security_deposit_pkr, extra_km_pkr, is_verified_rate)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 45, 0)
       ON CONFLICT(id) DO UPDATE SET
         daily_pkr = excluded.daily_pkr,
         weekly_pkr = excluded.weekly_pkr,
         monthly_pkr = excluded.monthly_pkr,
         driver_daily_pkr = excluded.driver_daily_pkr,
         security_deposit_pkr = excluded.security_deposit_pkr`
    );

    const deleteImgs = tx.prepare("DELETE FROM vehicle_images WHERE model_id = ? AND tenant_id = ?");
    const insertImg = tx.prepare(
      `INSERT INTO vehicle_images (id, tenant_id, model_id, url, alt_text, sort_order, is_primary)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );

    for (const f of FLEET_20) {
      upsertModel.run(
        f.modelId,
        TENANT_ID,
        f.slug,
        f.brand,
        f.model,
        f.variant,
        f.bodyType,
        f.seats,
        f.bags,
        f.transmission,
        f.fuel,
        f.drivetrain,
        f.desc,
        f.featured
      );
      upsertVehicle.run(
        f.vehicleId,
        TENANT_ID,
        f.modelId,
        f.branchId,
        f.year,
        f.color,
        f.reg,
        f.driverPolicy,
        f.mileageKm
      );
      upsertRate.run(
        `rate-${f.vehicleId}`,
        TENANT_ID,
        f.vehicleId,
        f.dailyPkr,
        f.weeklyPkr,
        f.monthlyPkr,
        f.driverDailyPkr,
        f.depositPkr
      );
      deleteImgs.run(f.modelId, TENANT_ID);
      insertImg.run(
        `img-${f.modelId}-0`,
        TENANT_ID,
        f.modelId,
        f.image,
        `${f.brand} ${f.model} ${f.variant} (Demo Fleet)`,
        0,
        1
      );
      f.extraImages.forEach((ex, idx) => {
        insertImg.run(
          `img-${f.modelId}-${idx + 1}`,
          TENANT_ID,
          f.modelId,
          ex.url,
          ex.alt,
          idx + 1,
          0
        );
      });
    }
  });
}

export function ensureSeeded(): void {
  const db = getDb();
  const existing = db
    .prepare("SELECT COUNT(*) as cnt FROM tenants WHERE id = ?")
    .get(TENANT_ID) as { cnt: number };

  if (existing && existing.cnt > 0) {
    // Keep all seeded photographed cars active and deactivate any legacy unphotographed (.svg) cars
    const expectedIds = FLEET_20.map((f) => `'${f.vehicleId}'`).join(",");
    const activeSeeded = db
      .prepare(
        `SELECT COUNT(*) as cnt FROM fleet_vehicles WHERE tenant_id = ? AND status != 'inactive' AND id IN (${expectedIds})`
      )
      .get(TENANT_ID) as { cnt: number };
    const unphotographedActive = db
      .prepare(
        `SELECT COUNT(*) as cnt
         FROM fleet_vehicles fv
         LEFT JOIN vehicle_images vi ON vi.model_id = fv.model_id AND vi.is_primary = 1
         WHERE fv.tenant_id = ?
           AND fv.status != 'inactive'
           AND (vi.url IS NULL OR vi.url LIKE '%.svg')`
      )
      .get(TENANT_ID) as { cnt: number };
    if (activeSeeded.cnt < FLEET_20.length || unphotographedActive.cnt > 0) {
      syncCatalog20(db);
    } else {
      db.prepare(
        "UPDATE vehicle_images SET url = '/fleet/toyota-fortuner-sigma.jpg' WHERE model_id = 'mdl-fortuner-sigma' AND is_primary = 1"
      ).run();
      db.prepare(
        "UPDATE vehicle_images SET url = '/fleet/toyota-land-cruiser.jpg' WHERE model_id = 'mdl-land-cruiser' AND is_primary = 1"
      ).run();
      db.prepare(
        "UPDATE fleet_vehicles SET color = 'Obsidian Black' WHERE id = 'veh-land-cruiser-1'"
      ).run();
      db.prepare(
        "UPDATE vehicle_images SET url = '/fleet/toyota-hilux-vigo.jpg' WHERE model_id = 'mdl-vigo-4x4' AND is_primary = 1"
      ).run();
      db.prepare(
        "UPDATE fleet_vehicles SET color = 'Super White' WHERE id = 'veh-vigo-4x4-1'"
      ).run();
    }
    db.prepare(
      "UPDATE users SET full_name = 'MALIK UMER (Demo Owner)' WHERE id = 'usr-owner-1' AND full_name != 'MALIK UMER (Demo Owner)'"
    ).run();
    return;
  }

  withImmediateTransaction((tx) => {
    const check = tx
      .prepare("SELECT COUNT(*) as cnt FROM tenants WHERE id = ?")
      .get(TENANT_ID) as { cnt: number };
    if (check && check.cnt > 0) return;

    // 1. Tenant
    tx.prepare(
      `INSERT INTO tenants (id, slug, name, slogan, timezone, currency, whatsapp_number_e164, whatsapp_verified, contact_email, contact_email_verified, is_demo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      TENANT_ID,
      "maliks-rent-a-car",
      "Malik’s Rent A Car",
      "Drive Your Way | Rent with Confidence",
      "Asia/Karachi",
      "PKR",
      null,
      0,
      "contact@maliksrentacar.example",
      0,
      1
    );

    // 2. Roles
    const roles = [
      { id: "owner", label: "Owner", permissions: ["*"] },
      {
        id: "manager",
        label: "Branch Manager",
        permissions: ["fleet:write", "bookings:write", "drivers:write", "reports:read", "messages:write", "pricing:write"],
      },
      {
        id: "booking_agent",
        label: "Booking Agent",
        permissions: ["bookings:write", "messages:write", "fleet:read", "customers:read"],
      },
      {
        id: "driver",
        label: "Chauffeur / Driver",
        permissions: ["trips:read", "trips:update"],
      },
      {
        id: "accountant",
        label: "Accountant (Read-Only)",
        permissions: ["reports:read", "bookings:read", "payments:read", "audit:read"],
      },
      {
        id: "customer",
        label: "Customer",
        permissions: ["own_bookings:read", "own_bookings:create"],
      },
    ];
    const insertRole = tx.prepare(
      "INSERT OR IGNORE INTO roles (id, label, permissions) VALUES (?, ?, ?)"
    );
    for (const r of roles) {
      insertRole.run(r.id, r.label, JSON.stringify(r.permissions));
    }

    // 3. Demo Users
    const demoUsers = [
      {
        id: "usr-owner-1",
        role: "owner",
        name: "MALIK UMER (Demo Owner)",
        email: "owner@maliksrentacar.example",
        phone: "+92-300-0000101",
        pass: "MaliksOwner!2026",
      },
      {
        id: "usr-manager-1",
        role: "manager",
        name: "Bilal Ahmed (Demo Manager)",
        email: "manager@maliksrentacar.example",
        phone: "+92-300-0000102",
        pass: "MaliksManager!2026",
      },
      {
        id: "usr-agent-1",
        role: "booking_agent",
        name: "Usman Raza (Demo Agent)",
        email: "agent@maliksrentacar.example",
        phone: "+92-300-0000103",
        pass: "MaliksAgent!2026",
      },
      {
        id: "usr-accountant-1",
        role: "accountant",
        name: "Salman Siddiqui (Demo Accountant)",
        email: "accounts@maliksrentacar.example",
        phone: "+92-300-0000104",
        pass: "MaliksAccounts!2026",
      },
      {
        id: "usr-customer-1",
        role: "customer",
        name: "Hamza Nawaz (Demo Customer)",
        email: "customer@maliksrentacar.example",
        phone: "+92-300-0000201",
        pass: "CustomerDemo!2026",
      },
    ];
    const insertUser = tx.prepare(
      `INSERT INTO users (id, tenant_id, role_id, full_name, email, phone, password_hash, email_verified, phone_verified)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, 1)`
    );
    for (const u of demoUsers) {
      insertUser.run(
        u.id,
        TENANT_ID,
        u.role,
        u.name,
        u.email,
        u.phone,
        hashPassword(u.pass)
      );
    }

    // 4. Branches
    const branches = [
      {
        id: "br-lahore-bedian",
        name: "Lahore — Phase 1, Bedian Road (Demo Branch)",
        city: "Lahore",
        address: "Phase 1, Bedian Road, Lahore, Punjab, Pakistan (Demo location — confirm before launch)",
      },
      {
        id: "br-lahore-dha",
        name: "Lahore — DHA / Airport Pickup Point (Demo)",
        city: "Lahore",
        address: "Allama Iqbal International Airport / DHA Pickup Zone (Demo placeholder)",
      },
      {
        id: "br-islamabad-demo",
        name: "Islamabad — Intercity Drop / Pickup (Demo)",
        city: "Islamabad",
        address: "F-7 / Blue Area Intercity Coordination (Demo placeholder)",
      },
    ];
    const insertBranch = tx.prepare(
      `INSERT INTO branches (id, tenant_id, name, city, address_line, is_demo_address)
       VALUES (?, ?, ?, ?, ?, 1)`
    );
    for (const b of branches) {
      insertBranch.run(b.id, TENANT_ID, b.name, b.city, b.address);
    }
  });

  // 5. Insert all 20 fleet records cleanly
  syncCatalog20(db);

  withImmediateTransaction((tx) => {
    const custExists = tx
      .prepare("SELECT COUNT(*) as cnt FROM customers WHERE id = 'cust-demo-1'")
      .get() as { cnt: number };
    if (custExists.cnt > 0) return;

    // 6. Demo Customers & Drivers
    tx.prepare(
      `INSERT INTO customers (id, tenant_id, user_id, full_name, email, phone, city, cnic_last4, license_verified, notes, marketing_consent, is_demo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
    ).run(
      "cust-demo-1",
      TENANT_ID,
      "usr-customer-1",
      "Hamza Nawaz (Demo Customer)",
      "customer@maliksrentacar.example",
      "+92-300-0000201",
      "Lahore",
      "4219",
      1,
      "Demo customer record for portfolio demonstration.",
      1
    );

    tx.prepare(
      `INSERT INTO customers (id, tenant_id, user_id, full_name, email, phone, city, cnic_last4, license_verified, notes, marketing_consent, is_demo)
       VALUES (?, ?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, 1)`
    ).run(
      "cust-demo-2",
      TENANT_ID,
      "Faisal Mehmood (Demo Corporate)",
      "corporate.demo@maliksrentacar.example",
      "+92-300-0000202",
      "Islamabad",
      "8831",
      1,
      "Demo corporate account.",
      0
    );

    const drivers = [
      { id: "drv-1", name: "Muhammad Akram (Demo Driver)", phone: "+92-300-0000301", city: "Lahore", status: "available" },
      { id: "drv-2", name: "Imran Khan Niazi (Demo Driver)", phone: "+92-300-0000302", city: "Lahore", status: "assigned" },
      { id: "drv-3", name: "Sajid Mahmood (Demo Driver)", phone: "+92-300-0000303", city: "Islamabad", status: "available" },
    ];
    for (const d of drivers) {
      tx.prepare(
        `INSERT INTO drivers (id, tenant_id, full_name, phone, city, status, is_demo)
         VALUES (?, ?, ?, ?, ?, ?, 1)`
      ).run(d.id, TENANT_ID, d.name, d.phone, d.city, d.status);
    }

    // 7. Demo Bookings
    const demoBookings = [
      {
        id: "bkg-demo-1001",
        ref: "MRK-DEMO-1001",
        token: "tok-demo-1001",
        vehicleId: "veh-corolla-altis-1",
        customerId: "cust-demo-1",
        driverId: "drv-2",
        pickupAt: "2026-12-03T10:00:00+05:00",
        returnAt: "2026-12-06T10:00:00+05:00",
        driverMode: "with_driver",
        status: "confirmed",
        sub: 28500,
        drvFee: 7500,
        total: 36000,
        dep: 11200,
      },
      {
        id: "bkg-demo-1002",
        ref: "MRK-DEMO-1002",
        token: "tok-demo-1002",
        vehicleId: "veh-fortuner-sigma-1",
        customerId: "cust-demo-2",
        driverId: "drv-1",
        pickupAt: "2026-11-10T09:00:00+05:00",
        returnAt: "2026-11-14T18:00:00+05:00",
        driverMode: "with_driver",
        status: "completed",
        sub: 96000,
        drvFee: 14000,
        total: 110000,
        dep: 26000,
      },
      {
        id: "bkg-demo-1003",
        ref: "MRK-DEMO-1003",
        token: "tok-demo-1003",
        vehicleId: "veh-vigo-4x4-1",
        customerId: "cust-demo-1",
        driverId: "drv-1",
        pickupAt: "2026-10-05T11:00:00+05:00",
        returnAt: "2026-10-07T11:00:00+05:00",
        driverMode: "with_driver",
        status: "completed",
        sub: 39000,
        drvFee: 7000,
        total: 46000,
        dep: 16000,
      },
      {
        id: "bkg-demo-1004",
        ref: "MRK-DEMO-1004",
        token: "tok-demo-1004",
        vehicleId: "veh-land-cruiser-1",
        customerId: "cust-demo-2",
        driverId: "drv-1",
        pickupAt: "2026-09-14T08:00:00+05:00",
        returnAt: "2026-09-19T20:00:00+05:00",
        driverMode: "with_driver",
        status: "completed",
        sub: 260000,
        drvFee: 22500,
        total: 282500,
        dep: 120000,
      },
      {
        id: "bkg-demo-1005",
        ref: "MRK-DEMO-1005",
        token: "tok-demo-1005",
        vehicleId: "veh-yaris-ativ-1",
        customerId: "cust-demo-1",
        driverId: null,
        pickupAt: "2026-12-08T09:00:00+05:00",
        returnAt: "2026-12-10T09:00:00+05:00",
        driverMode: "self_drive",
        status: "requested",
        sub: 15000,
        drvFee: 0,
        total: 15000,
        dep: 22000,
      },
    ];

    const insertBooking = tx.prepare(
      `INSERT INTO bookings (id, tenant_id, reference, tracking_token, vehicle_id, customer_id, driver_id, pickup_branch_id, return_branch_id, pickup_at, return_at, driver_mode, rental_plan, status, subtotal_pkr, driver_fee_pkr, delivery_fee_pkr, tax_pkr, total_pkr, deposit_pkr, is_quote_only, notes, is_demo)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'br-lahore-bedian', 'br-lahore-bedian', ?, ?, ?, 'daily', ?, ?, ?, 0, 0, ?, ?, 0, 'Demo sample reservation record', 1)`
    );
    const insertPayment = tx.prepare(
      `INSERT INTO payments (id, tenant_id, booking_id, amount_pkr, method, status, provider_ref)
       VALUES (?, ?, ?, ?, 'pay_on_pickup', ?, ?)`
    );
    const insertDeposit = tx.prepare(
      `INSERT INTO deposits (id, tenant_id, booking_id, amount_pkr, status, notes)
       VALUES (?, ?, ?, ?, ?, 'Demo deposit record')`
    );

    for (const b of demoBookings) {
      insertBooking.run(
        b.id,
        TENANT_ID,
        b.ref,
        b.token,
        b.vehicleId,
        b.customerId,
        b.driverId,
        b.pickupAt,
        b.returnAt,
        b.driverMode,
        b.status,
        b.sub,
        b.drvFee,
        b.total,
        b.dep
      );
      insertPayment.run(
        `pay-${b.id}`,
        TENANT_ID,
        b.id,
        b.total,
        b.status === "completed" ? "confirmed" : "pending",
        b.status === "completed" ? `DEMO-RCPT-${b.ref}` : null
      );
      insertDeposit.run(
        `dep-${b.id}`,
        TENANT_ID,
        b.id,
        b.dep,
        b.status === "completed" ? "released" : "pending"
      );
    }

    // 8. Sample Maintenance & Audit Log
    tx.prepare(
      `INSERT INTO maintenance (id, tenant_id, vehicle_id, title, cost_pkr, scheduled_start, scheduled_end, status, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'scheduled', ?)`
    ).run(
      "mnt-demo-1",
      TENANT_ID,
      "veh-hilux-revo-1",
      "60,000 km Periodic Inspection & Oil Service (Demo)",
      18500,
      "2026-12-15T09:00:00+05:00",
      "2026-12-15T16:00:00+05:00",
      "Demo scheduled maintenance record"
    );

    tx.prepare(
      `INSERT INTO availability_blocks (id, tenant_id, vehicle_id, start_at, end_at, block_type, reason, created_by)
       VALUES (?, ?, ?, ?, ?, 'maintenance', ?, 'usr-manager-1')`
    ).run(
      "blk-demo-1",
      TENANT_ID,
      "veh-hilux-revo-1",
      "2026-12-15T09:00:00+05:00",
      "2026-12-15T16:00:00+05:00",
      "Scheduled 60,000 km inspection (Demo)"
    );

    tx.prepare(
      `INSERT INTO messages (id, tenant_id, customer_id, sender_name, sender_phone, sender_email, subject, body, channel, status)
       VALUES (?, ?, 'cust-demo-2', 'Faisal Mehmood (Demo)', '+92-300-0000202', 'corporate.demo@maliksrentacar.example', 'Corporate Fleet Quote — 3 Sedans (Demo)', 'Sample corporate inquiry for monthly Lahore office shuttle.', 'web_form', 'new')`
    ).run("msg-demo-1", TENANT_ID);

    tx.prepare(
      `INSERT INTO notifications (id, tenant_id, user_id, title, body, category)
       VALUES (?, ?, 'usr-owner-1', 'Demo environment initialized', 'All 20 sample fleet models, bookings, and branch details are labeled DEMO until owner verification.', 'system')`
    ).run("ntf-demo-1", TENANT_ID);

    tx.prepare(
      `INSERT INTO audit_events (id, tenant_id, actor_user_id, action, entity_type, entity_id, metadata)
       VALUES (?, ?, 'usr-owner-1', 'seed_demo_catalog', 'tenant', ?, ?)`
    ).run(
      "aud-demo-1",
      TENANT_ID,
      TENANT_ID,
      JSON.stringify({ note: "20-vehicle demo dataset seeded cleanly" })
    );
  });
}

export { TENANT_ID };
