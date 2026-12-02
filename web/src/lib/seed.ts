import { hashPassword } from "./auth";
import { getDb, withImmediateTransaction } from "./db";

const TENANT_ID = "tenant-maliks-lahore";

export function ensureSeeded(): void {
  const db = getDb();
  const existing = db
    .prepare("SELECT COUNT(*) as cnt FROM tenants WHERE id = ?")
    .get(TENANT_ID) as { cnt: number };

  if (existing && existing.cnt > 0) {
    // Sync updated real car photos & Vigo 4x4 addition for existing local SQLite databases
    const realPhotoUpdates = [
      ["mdl-corolla-altis", "/fleet/toyota-corolla-altis.jpg"],
      ["mdl-yaris-ativ", "/fleet/toyota-yaris-ativ.jpg"],
      ["mdl-bmw-3-series", "/fleet/bmw-3-series.jpg"],
      ["mdl-fortuner-sigma", "/fleet/toyota-fortuner-sigma.jpg"],
      ["mdl-hilux-revo", "/fleet/toyota-hilux-revo.jpg"],
      ["mdl-vigo-4x4", "/fleet/toyota-vigo-4x4.jpg"],
    ];
    const updImg = db.prepare(
      "UPDATE vehicle_images SET url = ? WHERE model_id = ? AND is_primary = 1"
    );
    for (const [modelId, url] of realPhotoUpdates) {
      updImg.run(url, modelId);
    }

    db.prepare(
      "UPDATE vehicle_models SET is_featured = 0 WHERE id IN ('mdl-alto-vxr', 'mdl-yaris-ativ', 'mdl-civic-rs', 'mdl-kia-sportage')"
    ).run();
    db.prepare(
      "UPDATE vehicle_models SET is_featured = 1 WHERE id IN ('mdl-corolla-altis', 'mdl-bmw-3-series', 'mdl-fortuner-sigma', 'mdl-hilux-revo', 'mdl-vigo-4x4', 'mdl-land-cruiser')"
    ).run();

    const hasVigo = db
      .prepare("SELECT COUNT(*) as cnt FROM vehicle_models WHERE id = 'mdl-vigo-4x4'")
      .get() as { cnt: number };
    if (hasVigo && hasVigo.cnt === 0) {
      db.prepare(
        `INSERT INTO vehicle_models (id, tenant_id, slug, brand, model, variant, body_type, seats, bags, transmission, fuel, ac, drivetrain, description, is_featured, is_demo)
         VALUES ('mdl-vigo-4x4', ?, 'toyota-vigo-4x4', 'Toyota', 'Hilux Vigo', 'Champ 4×4 (Black)', 'SUV/4x4', 5, 6, 'Automatic', 'Diesel', 1, '4x4', 'Black 4×4 Toyota Hilux Vigo double-cabin pickup built for Lahore executive escort, northern highways, and rugged terrain.', 1, 1)`
      ).run(TENANT_ID);
      db.prepare(
        `INSERT INTO fleet_vehicles (id, tenant_id, model_id, branch_id, model_year, color, registration_number, driver_policy, daily_mileage_km, minimum_rental_days, status, insurance_verified, is_demo)
         VALUES ('veh-vigo-4x4-1', ?, 'mdl-vigo-4x4', 'br-lahore-bedian', 2021, 'Attitude Black', 'LSA-1616-V (DEMO)', 'with_driver', 240, 1, 'active', 0, 1)`
      ).run(TENANT_ID);
      db.prepare(
        `INSERT INTO vehicle_images (id, tenant_id, model_id, url, alt_text, sort_order, is_primary)
         VALUES ('img-mdl-vigo-4x4-0', ?, 'mdl-vigo-4x4', '/fleet/toyota-vigo-4x4.jpg', 'Black Toyota Hilux Vigo 4x4 parked at Malik’s Rent A Car (Demo visual)', 0, 1)`
      ).run(TENANT_ID);
      db.prepare(
        `INSERT INTO rates (id, tenant_id, vehicle_id, daily_pkr, weekly_pkr, monthly_pkr, driver_daily_pkr, security_deposit_pkr, extra_km_pkr, is_verified_rate)
         VALUES ('rate-veh-vigo-4x4-1', ?, 'veh-vigo-4x4-1', 19500, 126000, 455000, 3500, 55000, 55, 0)`
      ).run(TENANT_ID);
    }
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

    // 3. Demo Users (clearly marked demo credentials in documentation/QA checklist)
    const demoUsers = [
      {
        id: "usr-owner-1",
        role: "owner",
        name: "Tariq Malik (Demo Owner)",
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

    // 4. Branches (explicitly marked demo address)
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

    // 5. Pakistani Fleet Models & Vehicles (all flagged is_demo = 1)
    const fleetSeed = [
      {
        modelId: "mdl-corolla-altis",
        vehicleId: "veh-corolla-altis-1",
        slug: "toyota-corolla-altis",
        brand: "Toyota",
        model: "Corolla",
        variant: "Altis 1.6 Automatic",
        year: 2023,
        bodyType: "Sedan",
        seats: 5,
        bags: 3,
        transmission: "Automatic",
        fuel: "Petrol",
        drivetrain: "FWD",
        color: "Super White",
        reg: "LEA-7356 (DEMO)",
        driverPolicy: "both",
        dailyPkr: 8500,
        weeklyPkr: 54000,
        monthlyPkr: 195000,
        driverDailyPkr: 2500,
        depositPkr: 25000,
        mileageKm: 220,
        featured: 1,
        branchId: "br-lahore-bedian",
        image: "/fleet/toyota-corolla-altis.jpg",
        extraImages: [
          { url: "/sequences/video-03/frame-001.jpg", alt: "White Toyota Corolla parked at Malik’s Rent A Car storefront (Demo visual)" },
          { url: "/sequences/video-01/frame-001.jpg", alt: "Malik’s Rent A Car Lahore storefront fleet lineup (Demo visual)" },
        ],
        desc: "Flagship executive sedan in Lahore for corporate travel, family errands, and motorway journeys. Right-hand-drive, dual-zone AC, and spacious boot.",
      },
      {
        modelId: "mdl-alto-vxr",
        vehicleId: "veh-alto-vxr-1",
        slug: "suzuki-alto-vxr",
        brand: "Suzuki",
        model: "Alto",
        variant: "VXR / AGS",
        year: 2024,
        bodyType: "Economy",
        seats: 4,
        bags: 2,
        transmission: "Manual",
        fuel: "Petrol",
        drivetrain: "FWD",
        color: "Pearl White",
        reg: "LEC-1102 (DEMO)",
        driverPolicy: "both",
        dailyPkr: 4500,
        weeklyPkr: 29000,
        monthlyPkr: 105000,
        driverDailyPkr: 2200,
        depositPkr: 15000,
        mileageKm: 180,
        featured: 0,
        branchId: "br-lahore-bedian",
        image: "/fleet/suzuki-alto-vxr.svg",
        extraImages: [],
        desc: "Practical fuel-efficient city hatchback suited for daily Lahore commutes, quick errands, and budget-friendly city travel.",
      },
      {
        modelId: "mdl-vigo-4x4",
        vehicleId: "veh-vigo-4x4-1",
        slug: "toyota-vigo-4x4",
        brand: "Toyota",
        model: "Hilux Vigo",
        variant: "Champ 4×4 (Black)",
        year: 2021,
        bodyType: "SUV/4x4",
        seats: 5,
        bags: 6,
        transmission: "Automatic",
        fuel: "Diesel",
        drivetrain: "4x4",
        color: "Attitude Black",
        reg: "LSA-1616-V (DEMO)",
        driverPolicy: "with_driver",
        dailyPkr: 19500,
        weeklyPkr: 126000,
        monthlyPkr: 455000,
        driverDailyPkr: 3500,
        depositPkr: 55000,
        mileageKm: 240,
        featured: 1,
        branchId: "br-lahore-bedian",
        image: "/fleet/toyota-vigo-4x4.jpg",
        extraImages: [
          { url: "/sequences/video-01/frame-001.jpg", alt: "Black Toyota 4x4 in Malik’s Rent A Car showroom lineup (Demo visual)" },
        ],
        desc: "Black 4×4 Toyota Hilux Vigo double-cabin pickup built for Lahore executive escort, northern highways, and rugged terrain.",
      },
      {
        modelId: "mdl-cultus-vxl",
        vehicleId: "veh-cultus-vxl-1",
        slug: "suzuki-cultus-vxl",
        brand: "Suzuki",
        model: "Cultus",
        variant: "VXL AGS",
        year: 2023,
        bodyType: "Hatchback",
        seats: 5,
        bags: 2,
        transmission: "Automatic",
        fuel: "Petrol",
        drivetrain: "FWD",
        color: "Graphite Grey",
        reg: "LED-2241 (DEMO)",
        driverPolicy: "both",
        dailyPkr: 5500,
        weeklyPkr: 35000,
        monthlyPkr: 128000,
        driverDailyPkr: 2200,
        depositPkr: 18000,
        mileageKm: 200,
        featured: 0,
        branchId: "br-lahore-bedian",
        image: "/fleet/suzuki-cultus-vxl.svg",
        extraImages: [],
        desc: "Compact automatic hatchback offering smooth city handling, reliable AC, and economical fuel consumption.",
      },
      {
        modelId: "mdl-swift-glx",
        vehicleId: "veh-swift-glx-1",
        slug: "suzuki-swift-glx",
        brand: "Suzuki",
        model: "Swift",
        variant: "GLX CVT",
        year: 2024,
        bodyType: "Hatchback",
        seats: 5,
        bags: 2,
        transmission: "Automatic",
        fuel: "Petrol",
        drivetrain: "FWD",
        color: "Solid Red",
        reg: "LEE-4091 (DEMO)",
        driverPolicy: "both",
        dailyPkr: 7000,
        weeklyPkr: 44000,
        monthlyPkr: 162000,
        driverDailyPkr: 2400,
        depositPkr: 20000,
        mileageKm: 200,
        featured: 0,
        branchId: "br-lahore-dha",
        image: "/fleet/suzuki-swift-glx.svg",
        extraImages: [],
        desc: "Modern sporty hatchback with push-start, cruise control, and responsive CVT transmission for urban & ring-road driving.",
      },
      {
        modelId: "mdl-yaris-ativ",
        vehicleId: "veh-yaris-ativ-1",
        slug: "toyota-yaris-ativ",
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
        featured: 0,
        branchId: "br-lahore-bedian",
        image: "/fleet/toyota-yaris-ativ.jpg",
        extraImages: [
          { url: "/sequences/video-01/frame-001.jpg", alt: "Black Toyota sedan shown in Malik’s storefront lineup (Demo visual)" },
        ],
        desc: "Comfortable compact sedan balancing fuel economy and generous trunk space for airport pickups and family visits.",
      },
      {
        modelId: "mdl-city-aspire",
        vehicleId: "veh-city-aspire-1",
        slug: "honda-city-aspire",
        brand: "Honda",
        model: "City",
        variant: "Aspire 1.5 CVT",
        year: 2023,
        bodyType: "Sedan",
        seats: 5,
        bags: 3,
        transmission: "Automatic",
        fuel: "Petrol",
        drivetrain: "FWD",
        color: "Modern Steel",
        reg: "LEF-5518 (DEMO)",
        driverPolicy: "both",
        dailyPkr: 8000,
        weeklyPkr: 51000,
        monthlyPkr: 185000,
        driverDailyPkr: 2500,
        depositPkr: 25000,
        mileageKm: 220,
        featured: 0,
        branchId: "br-lahore-bedian",
        image: "/fleet/honda-city-aspire.svg",
        extraImages: [],
        desc: "Popular executive sedan with rear AC vents, leatherette interior, and smooth motorway cruise stability.",
      },
      {
        modelId: "mdl-civic-rs",
        vehicleId: "veh-civic-rs-1",
        slug: "honda-civic-rs",
        brand: "Honda",
        model: "Civic",
        variant: "Oriel / RS Turbo",
        year: 2024,
        bodyType: "Premium Sedan",
        seats: 5,
        bags: 3,
        transmission: "Automatic",
        fuel: "Petrol",
        drivetrain: "FWD",
        color: "Meteoroid Grey",
        reg: "LEG-8820 (DEMO)",
        driverPolicy: "with_driver",
        dailyPkr: 14500,
        weeklyPkr: 92000,
        monthlyPkr: 330000,
        driverDailyPkr: 3000,
        depositPkr: 40000,
        mileageKm: 250,
        featured: 0,
        branchId: "br-lahore-bedian",
        image: "/fleet/honda-civic-rs.svg",
        extraImages: [],
        desc: "Executive premium sedan tailored for corporate delegations, weddings, and VIP Lahore–Islamabad M2 motorway transfers.",
      },
      {
        modelId: "mdl-elantra-gls",
        vehicleId: "veh-elantra-gls-1",
        slug: "hyundai-elantra-gls",
        brand: "Hyundai",
        model: "Elantra",
        variant: "GLS 2.0",
        year: 2023,
        bodyType: "Premium Sedan",
        seats: 5,
        bags: 3,
        transmission: "Automatic",
        fuel: "Petrol",
        drivetrain: "FWD",
        color: "Polar White",
        reg: "LEH-6140 (DEMO)",
        driverPolicy: "both",
        dailyPkr: 13000,
        weeklyPkr: 84000,
        monthlyPkr: 295000,
        driverDailyPkr: 2800,
        depositPkr: 35000,
        mileageKm: 240,
        featured: 0,
        branchId: "br-lahore-dha",
        image: "/fleet/hyundai-elantra-gls.svg",
        extraImages: [],
        desc: "Refined 2.0L sedan with sunroof, wireless charging, and quiet cabin insulation for long-distance executive travel.",
      },
      {
        modelId: "mdl-bmw-3-series",
        vehicleId: "veh-bmw-3-series-1",
        slug: "bmw-3-series",
        brand: "BMW",
        model: "3 Series",
        variant: "Executive Saloon",
        year: 2021,
        bodyType: "Luxury",
        seats: 5,
        bags: 3,
        transmission: "Automatic",
        fuel: "Petrol",
        drivetrain: "RWD",
        color: "Alpine White",
        reg: "LER-7030 (DEMO)",
        driverPolicy: "with_driver",
        dailyPkr: null, // Demonstrates honest "Request quote" behavior when rate unverified
        weeklyPkr: null,
        monthlyPkr: null,
        driverDailyPkr: 4500,
        depositPkr: 75000,
        mileageKm: 180,
        featured: 1,
        branchId: "br-lahore-bedian",
        image: "/fleet/bmw-3-series.jpg",
        extraImages: [
          { url: "/sequences/video-01/frame-001.jpg", alt: "White BMW saloon featured in Malik’s storefront showcase (Demo visual)" },
        ],
        desc: "Chauffeur-driven luxury saloon for executive protocol, bridal arrivals, and diplomatic visits. Custom quote verified per itinerary.",
      },
      {
        modelId: "mdl-kia-stonic",
        vehicleId: "veh-kia-stonic-1",
        slug: "kia-stonic-ex",
        brand: "Kia",
        model: "Stonic",
        variant: "EX+ Crossover",
        year: 2023,
        bodyType: "SUV/4x4",
        seats: 5,
        bags: 3,
        transmission: "Automatic",
        fuel: "Petrol",
        drivetrain: "FWD",
        color: "Signal Red",
        reg: "LEJ-3305 (DEMO)",
        driverPolicy: "both",
        dailyPkr: 10500,
        weeklyPkr: 66000,
        monthlyPkr: 240000,
        driverDailyPkr: 2500,
        depositPkr: 30000,
        mileageKm: 220,
        featured: 0,
        branchId: "br-lahore-bedian",
        image: "/fleet/kia-stonic-ex.svg",
        extraImages: [],
        desc: "Nimble urban crossover with elevated seating visibility, Apple CarPlay, and compact footprint for Lahore streets.",
      },
      {
        modelId: "mdl-kia-sportage",
        vehicleId: "veh-kia-sportage-1",
        slug: "kia-sportage-awd",
        brand: "Kia",
        model: "Sportage",
        variant: "AWD Panoramic",
        year: 2023,
        bodyType: "SUV/4x4",
        seats: 5,
        bags: 4,
        transmission: "Automatic",
        fuel: "Petrol",
        drivetrain: "AWD",
        color: "Sparkling Silver",
        reg: "LEK-9012 (DEMO)",
        driverPolicy: "both",
        dailyPkr: 16500,
        weeklyPkr: 105000,
        monthlyPkr: 380000,
        driverDailyPkr: 3000,
        depositPkr: 45000,
        mileageKm: 250,
        featured: 0,
        branchId: "br-lahore-bedian",
        image: "/fleet/kia-sportage-awd.svg",
        extraImages: [],
        desc: "All-wheel-drive family SUV with panoramic sunroof and spacious cargo area — suited for northern Pakistan & motorway trips.",
      },
      {
        modelId: "mdl-hyundai-tucson",
        vehicleId: "veh-hyundai-tucson-1",
        slug: "hyundai-tucson-awd",
        brand: "Hyundai",
        model: "Tucson",
        variant: "Ultimate AWD",
        year: 2024,
        bodyType: "SUV/4x4",
        seats: 5,
        bags: 4,
        transmission: "Automatic",
        fuel: "Petrol",
        drivetrain: "AWD",
        color: "Shimmering Silver",
        reg: "LEL-4478 (DEMO)",
        driverPolicy: "both",
        dailyPkr: 17000,
        weeklyPkr: 108000,
        monthlyPkr: 390000,
        driverDailyPkr: 3000,
        depositPkr: 45000,
        mileageKm: 250,
        featured: 0,
        branchId: "br-islamabad-demo",
        image: "/fleet/hyundai-tucson-awd.svg",
        extraImages: [],
        desc: "Refined 5-seat AWD crossover with ventilated comfort and hill-descent control for Murree, Nathia Gali, and Northern tours.",
      },
      {
        modelId: "mdl-fortuner-sigma",
        vehicleId: "veh-fortuner-sigma-1",
        slug: "toyota-fortuner-sigma",
        brand: "Toyota",
        model: "Fortuner",
        variant: "Sigma 4 (2.8L 4×4)",
        year: 2023,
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
        extraImages: [
          { url: "/fleet/toyota-fortuner-dha.jpg", alt: "2023 Black Toyota Fortuner Sigma 4 full 3/4 view on DHA Lahore boulevard (Demo visual)" },
          { url: "/sequences/video-01/frame-001.jpg", alt: "Black Toyota Fortuner in Malik’s Rent A Car showroom lineup (Demo visual)" },
        ],
        desc: "7-seater 4×4 diesel SUV commanding corporate roadshows, family weddings, and high-altitude northern expeditions.",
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
        extraImages: [
          { url: "/sequences/video-01/frame-001.jpg", alt: "White Toyota Hilux pickup at Malik’s Rent A Car storefront (Demo visual)" },
        ],
        desc: "Rugged 4×4 double-cabin pickup built for site inspections, project logistics, Skardu/Hunza tours, and escort duty.",
      },
      {
        modelId: "mdl-land-cruiser",
        vehicleId: "veh-land-cruiser-1",
        slug: "toyota-land-cruiser",
        brand: "Toyota",
        model: "Land Cruiser",
        variant: "ZX / Prado Protocol 4×4",
        year: 2022,
        bodyType: "Luxury",
        seats: 7,
        bags: 6,
        transmission: "Automatic",
        fuel: "Petrol",
        drivetrain: "4x4",
        color: "Obsidian Black",
        reg: "LEC-0099 (DEMO)",
        driverPolicy: "with_driver",
        dailyPkr: 48000,
        weeklyPkr: 310000,
        monthlyPkr: null,
        driverDailyPkr: 4500,
        depositPkr: 120000,
        mileageKm: 220,
        featured: 1,
        branchId: "br-islamabad-demo",
        image: "/fleet/toyota-land-cruiser.svg",
        extraImages: [],
        desc: "Flagship executive 4×4 protocol SUV available exclusively with senior uniformed chauffeur for VIP & corporate itineraries.",
      },
    ];

    const insertModel = tx.prepare(
      `INSERT INTO vehicle_models (id, tenant_id, slug, brand, model, variant, body_type, seats, bags, transmission, fuel, ac, drivetrain, description, is_featured, is_demo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, 1)`
    );
    const insertVehicle = tx.prepare(
      `INSERT INTO fleet_vehicles (id, tenant_id, model_id, branch_id, model_year, color, registration_number, driver_policy, daily_mileage_km, minimum_rental_days, status, insurance_verified, is_demo)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 'active', 0, 1)`
    );
    const insertImage = tx.prepare(
      `INSERT INTO vehicle_images (id, tenant_id, model_id, url, alt_text, sort_order, is_primary)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    const insertRate = tx.prepare(
      `INSERT INTO rates (id, tenant_id, vehicle_id, daily_pkr, weekly_pkr, monthly_pkr, driver_daily_pkr, security_deposit_pkr, extra_km_pkr, is_verified_rate)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 45, 0)`
    );

    for (const f of fleetSeed) {
      insertModel.run(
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
      insertVehicle.run(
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
      insertImage.run(
        `img-${f.modelId}-0`,
        TENANT_ID,
        f.modelId,
        f.image,
        `${f.brand} ${f.model} ${f.variant} (Demo Fleet Card)`,
        0,
        1
      );
      f.extraImages.forEach((ex, idx) => {
        insertImage.run(
          `img-${f.modelId}-${idx + 1}`,
          TENANT_ID,
          f.modelId,
          ex.url,
          ex.alt,
          idx + 1,
          0
        );
      });
      insertRate.run(
        `rate-${f.vehicleId}`,
        TENANT_ID,
        f.vehicleId,
        f.dailyPkr,
        f.weeklyPkr,
        f.monthlyPkr,
        f.driverDailyPkr,
        f.depositPkr
      );
    }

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

    // 7. Demo Bookings spanning recent months (so 3/4/5 month custom reports return rich truthful data)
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
        sub: 25500,
        drvFee: 7500,
        total: 33000,
        dep: 10000,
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
        vehicleId: "veh-civic-rs-1",
        customerId: "cust-demo-1",
        driverId: "drv-1",
        pickupAt: "2026-10-05T11:00:00+05:00",
        returnAt: "2026-10-07T11:00:00+05:00",
        driverMode: "with_driver",
        status: "completed",
        sub: 29000,
        drvFee: 6000,
        total: 35000,
        dep: 16000,
      },
      {
        id: "bkg-demo-1004",
        ref: "MRK-DEMO-1004",
        token: "tok-demo-1004",
        vehicleId: "veh-kia-sportage-1",
        customerId: "cust-demo-2",
        driverId: null,
        pickupAt: "2026-09-14T08:00:00+05:00",
        returnAt: "2026-09-19T20:00:00+05:00",
        driverMode: "self_drive",
        status: "completed",
        sub: 82500,
        drvFee: 0,
        total: 82500,
        dep: 45000,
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
       VALUES (?, ?, 'usr-owner-1', 'Demo environment initialized', 'All sample fleet, bookings, and branch details are labeled DEMO until owner verification.', 'system')`
    ).run("ntf-demo-1", TENANT_ID);

    tx.prepare(
      `INSERT INTO audit_events (id, tenant_id, actor_user_id, action, entity_type, entity_id, metadata)
       VALUES (?, ?, 'usr-owner-1', 'seed_demo_catalog', 'tenant', ?, ?)`
    ).run(
      "aud-demo-1",
      TENANT_ID,
      TENANT_ID,
      JSON.stringify({ note: "Initial demo dataset seeded cleanly" })
    );
  });
}

export { TENANT_ID };
