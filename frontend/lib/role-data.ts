import type { MaterialClass, TransactionStage } from "@/types";

export type PassportRouteType = "direct_reuse" | "recycling";
export type CollectionStage =
  | "new_request"
  | "accepted"
  | "on_the_way"
  | "collected"
  | "completed";

export interface PassportStep {
  id: string;
  stage: "listed" | "assessed" | "accepted" | "processed" | "in_transit" | "received" | "used";
  actor: string;
  actorRole: "Construction Site" | "CIRCUIT AI" | "Recycler" | "Buyer" | "Admin";
  timestamp: string;
  massTonnes: number;
  note: string;
  verified: boolean;
}

export interface MaterialPassport {
  id: string;
  lotId: string;
  title: string;
  materialClass: MaterialClass;
  routeType: PassportRouteType;
  originSite: string;
  originLocation: string;
  imageUrl: string;
  qualityGrade: "A" | "B" | "C";
  contaminationPct: number;
  estimatedMassTonnes: number;
  estimatedRange: string;
  actualMassTonnes: number | null;
  volumeM3: number;
  modelVersion: string;
  confidencePct: number;
  co2eOffsetTonnes: number;
  currentHolder: string;
  status: TransactionStage | "processed" | "in_use";
  steps: PassportStep[];
}

export interface SiteIncomingOffer {
  id: string;
  lotId: string;
  passportId: string;
  lotTitle: string;
  materialClass: MaterialClass;
  imageUrl: string;
  fromName: string;
  contactPhone: string;
  fromRole: "recycler" | "buyer";
  routeType: PassportRouteType;
  distanceKm: number;
  quantityTonnes: number;
  pricePerTonneInr: number;
  pickupWindow: string;
  note: string;
  status: "pending" | "accepted" | "rejected";
}

export interface RecyclerCollectionJob {
  id: string;
  passportId: string;
  title: string;
  siteName: string;
  locationLabel: string;
  contactPhone: string;
  distanceKm: number;
  collectionDate: string;
  materialClass: MaterialClass;
  imageUrl: string;
  estimatedMassTonnes: number;
  estimatedRange: string;
  qualityGrade: "A" | "B" | "C";
  contaminationPct: number;
  conditionNote: string;
  stage: CollectionStage | "rejected";
  actualWeightReceivedTonnes: number | null;
  processedOutputTonnes: number | null;
  processedProductName: string | null;
  processedPriceInr: number | null;
  listedForBuyers: boolean;
}

export interface BuyerMarketplaceItem {
  id: string;
  passportId: string;
  title: string;
  materialClass: MaterialClass;
  sourceType: "direct_reuse" | "recycled_product";
  sellerName: string;
  sellerPhone: string;
  originSite: string;
  city: string;
  locationLabel: string;
  distanceKm: number;
  imageUrl: string;
  availableTonnes: number;
  pricePerTonneInr: number;
  qualityGrade: "A" | "B" | "C";
  contaminationPct: number;
  specNote: string;
  verified: boolean;
}

export interface BuyerOrder {
  id: string;
  passportId: string;
  itemId: string;
  title: string;
  materialClass: MaterialClass;
  sourceType: "direct_reuse" | "recycled_product";
  sellerName: string;
  quantityTonnes: number;
  pricePerTonneInr: number;
  orderedAt: string;
  deliveryStatus: "requested" | "in_transit" | "delivered" | "confirmed_used";
  destinationSite: string;
  receiptConfirmed: boolean;
  useNote?: string;
}

export interface AdminUserApproval {
  id: string;
  organization: string;
  contactName: string;
  phone: string;
  email: string;
  role: "Construction Site" | "Recycler" | "Buyer";
  city: string;
  submittedAt: string;
  documentRef: string;
  status: "pending" | "approved" | "rejected";
}

export interface AdminFlaggedIssue {
  id: string;
  passportId: string;
  lotTitle: string;
  materialClass: MaterialClass;
  imageUrl: string;
  siteName: string;
  confidencePct: number;
  summary: string;
  status: "open" | "approved" | "held";
}

export interface AdminDispute {
  id: string;
  passportId: string;
  parties: string;
  materialClass: MaterialClass;
  claimSummary: string;
  varianceTonnes: number;
  openedAt: string;
  status: "open" | "resolved_site" | "resolved_receiver" | "split";
}

export const INITIAL_PASSPORTS: Record<string, MaterialPassport> = {
  "PAS-2026-0501": {
    id: "PAS-2026-0501",
    lotId: "lot-501a-concrete",
    title: "Clean Crushed Slab Concrete",
    materialClass: "concrete",
    routeType: "recycling",
    originSite: "Andheri East Redevelopment — Block 4",
    originLocation: "Andheri East, Mumbai, Maharashtra",
    imageUrl: "/images/cd-waste-pile.jpg",
    qualityGrade: "A",
    contaminationPct: 2.1,
    estimatedMassTonnes: 10.0,
    estimatedRange: "8.5 – 11.5 tonnes",
    actualMassTonnes: 9.8,
    volumeM3: 6.45,
    modelVersion: "yolov8l-seg-circuit-v2.1",
    confidencePct: 96,
    co2eOffsetTonnes: 1.16,
    currentHolder: "GreenBuild Recyclers · Pune",
    status: "processed",
    steps: [
      {
        id: "ps-1",
        stage: "listed",
        actor: "ReNew Construction Solutions",
        actorRole: "Construction Site",
        timestamp: "30/12/2026 · 09:10",
        massTonnes: 10.0,
        note: "Site pad photo uploaded with 60 × 60 cm calibration marker.",
        verified: true,
      },
      {
        id: "ps-2",
        stage: "assessed",
        actor: "CIRCUIT Vision Pipeline",
        actorRole: "CIRCUIT AI",
        timestamp: "30/12/2026 · 09:18",
        massTonnes: 10.0,
        note: "Concrete slab segmented (96% confidence, 6.45 m³).",
        verified: true,
      },
      {
        id: "ps-3",
        stage: "accepted",
        actor: "GreenBuild Recyclers",
        actorRole: "Recycler",
        timestamp: "30/12/2026 · 14:42",
        massTonnes: 9.8,
        note: "Weighbridge slip #WB-88412 confirmed (−2.0% vs estimate).",
        verified: true,
      },
      {
        id: "ps-4",
        stage: "processed",
        actor: "GreenBuild Recyclers",
        actorRole: "Recycler",
        timestamp: "31/12/2026 · 16:20",
        massTonnes: 9.4,
        note: "Crushed & screened to 20 mm Recycled Concrete Aggregate (RCA).",
        verified: true,
      },
    ],
  },
  "PAS-2026-0502": {
    id: "PAS-2026-0502",
    lotId: "lot-502b-brick",
    title: "Recovered Red Clay Bricks",
    materialClass: "brick",
    routeType: "direct_reuse",
    originSite: "Andheri East Redevelopment — Block 4",
    originLocation: "Andheri East, Mumbai, Maharashtra",
    imageUrl: "/images/cd-waste-pile.jpg",
    qualityGrade: "A",
    contaminationPct: 3.4,
    estimatedMassTonnes: 4.2,
    estimatedRange: "3.6 – 4.8 tonnes",
    actualMassTonnes: null,
    volumeM3: 3.18,
    modelVersion: "yolov8l-seg-circuit-v2.1",
    confidencePct: 93,
    co2eOffsetTonnes: 0.69,
    currentHolder: "ReNew Construction Solutions",
    status: "accepted",
    steps: [
      {
        id: "ps-b1",
        stage: "listed",
        actor: "ReNew Construction Solutions",
        actorRole: "Construction Site",
        timestamp: "30/12/2026 · 10:14",
        massTonnes: 4.2,
        note: "Hand-stacked whole red bricks from partition dismantling.",
        verified: true,
      },
      {
        id: "ps-b2",
        stage: "assessed",
        actor: "CIRCUIT Vision Pipeline",
        actorRole: "CIRCUIT AI",
        timestamp: "30/12/2026 · 10:18",
        massTonnes: 4.2,
        note: "Clay brick identified (93% confidence, Grade A direct reuse).",
        verified: true,
      },
      {
        id: "ps-b3",
        stage: "accepted",
        actor: "Urban Reuse Materials",
        actorRole: "Buyer",
        timestamp: "31/12/2026 · 11:05",
        massTonnes: 4.2,
        note: "Direct-reuse request received for Pune courtyard project.",
        verified: false,
      },
    ],
  },
  "PAS-2026-0503": {
    id: "PAS-2026-0503",
    lotId: "lot-503c-wood",
    title: "Reclaimed Untreated Timber Beams",
    materialClass: "wood",
    routeType: "direct_reuse",
    originSite: "Baner Commercial Retrofit",
    originLocation: "Baner, Pune, Maharashtra",
    imageUrl: "/images/cd-waste-pile.jpg",
    qualityGrade: "A",
    contaminationPct: 1.8,
    estimatedMassTonnes: 2.45,
    estimatedRange: "2.1 – 2.8 tonnes",
    actualMassTonnes: 2.38,
    volumeM3: 4.54,
    modelVersion: "yolov8l-seg-circuit-v2.1",
    confidencePct: 89,
    co2eOffsetTonnes: 0.93,
    currentHolder: "Urban Reuse Materials · Bengaluru",
    status: "in_use",
    steps: [
      {
        id: "ps-w1",
        stage: "listed",
        actor: "ReNew Construction Solutions",
        actorRole: "Construction Site",
        timestamp: "28/12/2026 · 10:00",
        massTonnes: 2.45,
        note: "Untreated teak & sal framing beams, dry storage.",
        verified: true,
      },
      {
        id: "ps-w2",
        stage: "received",
        actor: "Urban Reuse Materials",
        actorRole: "Buyer",
        timestamp: "30/12/2026 · 15:40",
        massTonnes: 2.38,
        note: "Delivered & weighed at Bengaluru warehouse.",
        verified: true,
      },
      {
        id: "ps-w3",
        stage: "used",
        actor: "Urban Reuse Materials",
        actorRole: "Buyer",
        timestamp: "01/01/2027 · 09:15",
        massTonnes: 2.38,
        note: "Installed in Indiranagar library ceiling soffit.",
        verified: true,
      },
    ],
  },
  "PAS-2026-0504": {
    id: "PAS-2026-0504",
    lotId: "lot-504d-metal",
    title: "Recovered Steel Rebar Bundle",
    materialClass: "metal",
    routeType: "recycling",
    originSite: "Andheri East Redevelopment — Block 4",
    originLocation: "Andheri East, Mumbai, Maharashtra",
    imageUrl: "/images/cd-waste-pile.jpg",
    qualityGrade: "B",
    contaminationPct: 4.2,
    estimatedMassTonnes: 2.6,
    estimatedRange: "2.2 – 3.0 tonnes",
    actualMassTonnes: 2.71,
    volumeM3: 1.06,
    modelVersion: "yolov8l-seg-circuit-v2.1",
    confidencePct: 91,
    co2eOffsetTonnes: 3.85,
    currentHolder: "Mumbai Circular Materials",
    status: "verified",
    steps: [
      {
        id: "ps-m1",
        stage: "listed",
        actor: "ReNew Construction Solutions",
        actorRole: "Construction Site",
        timestamp: "24/12/2026 · 08:20",
        massTonnes: 2.6,
        note: "Fe500 steel rebar bundles sorted cleanly from rubble.",
        verified: true,
      },
      {
        id: "ps-m2",
        stage: "received",
        actor: "Mumbai Circular Materials",
        actorRole: "Recycler",
        timestamp: "26/12/2026 · 08:02",
        massTonnes: 2.71,
        note: "Scale ticket verified (+4.2% above estimate).",
        verified: true,
      },
    ],
  },
  "PAS-2026-0505": {
    id: "PAS-2026-0505",
    lotId: "lot-505e-gypsum",
    title: "Gypsum Board & Interior Offcuts",
    materialClass: "gypsum",
    routeType: "recycling",
    originSite: "Bandra Kurla Office Strip-Out",
    originLocation: "BKC, Mumbai, Maharashtra",
    imageUrl: "/images/cd-salvage-heap.jpg",
    qualityGrade: "B",
    contaminationPct: 6.5,
    estimatedMassTonnes: 4.76,
    estimatedRange: "3.8 – 5.8 tonnes",
    actualMassTonnes: null,
    volumeM3: 6.1,
    modelVersion: "yolov8l-seg-circuit-v2.1",
    confidencePct: 91,
    co2eOffsetTonnes: 0.44,
    currentHolder: "ReNew Construction Solutions",
    status: "requested",
    steps: [
      {
        id: "ps-g1",
        stage: "listed",
        actor: "ReNew Construction Solutions",
        actorRole: "Construction Site",
        timestamp: "29/12/2026 · 14:30",
        massTonnes: 4.76,
        note: "Kept dry under tarpaulin sheet; 2 m range pole used.",
        verified: true,
      },
    ],
  },
};

export const INITIAL_SITE_OFFERS: SiteIncomingOffer[] = [
  {
    id: "off-01",
    lotId: "lot-501a-concrete",
    passportId: "PAS-2026-0501",
    lotTitle: "10.0 tonnes Clean Crushed Slab Concrete",
    materialClass: "concrete",
    imageUrl: "/images/cd-waste-pile.jpg",
    fromName: "GreenBuild Recyclers",
    contactPhone: "+91 98201 44120",
    fromRole: "recycler",
    routeType: "recycling",
    distanceKm: 6.2,
    quantityTonnes: 10.0,
    pricePerTonneInr: 450,
    pickupWindow: "03/01/2027 · 08:00–12:00",
    note: "Tipper truck ready for morning pickup and crushing into 20 mm aggregate.",
    status: "pending",
  },
  {
    id: "off-02",
    lotId: "lot-502b-brick",
    passportId: "PAS-2026-0502",
    lotTitle: "4.2 tonnes Recovered Red Clay Bricks",
    materialClass: "brick",
    imageUrl: "/images/cd-waste-pile.jpg",
    fromName: "Urban Reuse Materials",
    contactPhone: "+91 98450 77812",
    fromRole: "buyer",
    routeType: "direct_reuse",
    distanceKm: 8.4,
    quantityTonnes: 4.2,
    pricePerTonneInr: 1850,
    pickupWindow: "04/01/2027 · 09:00–13:00",
    note: "Direct reuse for boundary wall & courtyard work in Pune.",
    status: "pending",
  },
  {
    id: "off-03",
    lotId: "lot-503c-wood",
    passportId: "PAS-2026-0503",
    lotTitle: "2.45 tonnes Reclaimed Timber Beams",
    materialClass: "wood",
    imageUrl: "/images/cd-waste-pile.jpg",
    fromName: "Mumbai Circular Materials",
    contactPhone: "+91 98220 33091",
    fromRole: "buyer",
    routeType: "direct_reuse",
    distanceKm: 4.9,
    quantityTonnes: 2.45,
    pricePerTonneInr: 8200,
    pickupWindow: "Completed 30/12/2026",
    note: "Dry timber confirmed and dispatched directly.",
    status: "accepted",
  },
];

export const INITIAL_RECYCLER_JOBS: RecyclerCollectionJob[] = [
  {
    id: "JOB-201",
    passportId: "PAS-2026-0501",
    title: "Clean Concrete Slab Rubble",
    siteName: "Andheri East Redevelopment",
    locationLabel: "Andheri East, Mumbai",
    contactPhone: "+91 98204 11290",
    distanceKm: 6.2,
    collectionDate: "03/01/2027",
    materialClass: "concrete",
    imageUrl: "/images/cd-waste-pile.jpg",
    estimatedMassTonnes: 10.0,
    estimatedRange: "8.5 – 11.5 tonnes",
    qualityGrade: "A",
    contaminationPct: 2.1,
    conditionNote: "Dry concrete rubble, sorted cleanly.",
    stage: "completed",
    actualWeightReceivedTonnes: 9.8,
    processedOutputTonnes: 9.4,
    processedProductName: "20 mm Recycled Concrete Aggregate (RCA)",
    processedPriceInr: 780,
    listedForBuyers: true,
  },
  {
    id: "JOB-202",
    passportId: "PAS-2026-0502",
    title: "Whole Red Clay Bricks",
    siteName: "Kothrud Residential Demolition",
    locationLabel: "Kothrud, Pune",
    contactPhone: "+91 98501 66742",
    distanceKm: 4.8,
    collectionDate: "04/01/2027",
    materialClass: "brick",
    imageUrl: "/images/cd-waste-pile.jpg",
    estimatedMassTonnes: 4.2,
    estimatedRange: "3.6 – 4.8 tonnes",
    qualityGrade: "A",
    contaminationPct: 3.4,
    conditionNote: "Mostly whole bricks, ready to load.",
    stage: "new_request",
    actualWeightReceivedTonnes: null,
    processedOutputTonnes: null,
    processedProductName: null,
    processedPriceInr: null,
    listedForBuyers: false,
  },
  {
    id: "JOB-203",
    passportId: "PAS-2026-0505",
    title: "Gypsum Boards & Strip-Out",
    siteName: "BKC Office Interior Work",
    locationLabel: "Bandra Kurla Complex, Mumbai",
    contactPhone: "+91 98192 55418",
    distanceKm: 11.4,
    collectionDate: "05/01/2027",
    materialClass: "gypsum",
    imageUrl: "/images/cd-salvage-heap.jpg",
    estimatedMassTonnes: 4.76,
    estimatedRange: "3.8 – 5.8 tonnes",
    qualityGrade: "B",
    contaminationPct: 6.5,
    conditionNote: "Kept dry indoors under cover.",
    stage: "accepted",
    actualWeightReceivedTonnes: null,
    processedOutputTonnes: null,
    processedProductName: null,
    processedPriceInr: null,
    listedForBuyers: false,
  },
  {
    id: "JOB-204",
    passportId: "PAS-2026-0504",
    title: "Mixed Road-Base Aggregate",
    siteName: "Hinjewadi Metro Approach",
    locationLabel: "Hinjewadi, Pune",
    contactPhone: "+91 97654 22109",
    distanceKm: 9.3,
    collectionDate: "06/01/2027",
    materialClass: "mixed_aggregate",
    imageUrl: "/images/material-hero.jpg",
    estimatedMassTonnes: 14.5,
    estimatedRange: "12.8 – 16.2 tonnes",
    qualityGrade: "B",
    contaminationPct: 4.8,
    conditionNote: "Dry trench fill, easy truck access.",
    stage: "on_the_way",
    actualWeightReceivedTonnes: null,
    processedOutputTonnes: null,
    processedProductName: null,
    processedPriceInr: null,
    listedForBuyers: false,
  },
];

export const INITIAL_BUYER_ITEMS: BuyerMarketplaceItem[] = [
  {
    id: "buy-01",
    passportId: "PAS-2026-0502",
    title: "Recovered Red Clay Bricks",
    materialClass: "brick",
    sourceType: "direct_reuse",
    sellerName: "ReNew Construction Solutions",
    sellerPhone: "+91 98204 11290",
    originSite: "Andheri East, Mumbai",
    city: "Mumbai",
    locationLabel: "Andheri East, Mumbai",
    distanceKm: 6.4,
    imageUrl: "/images/cd-waste-pile.jpg",
    availableTonnes: 4.2,
    pricePerTonneInr: 1850,
    qualityGrade: "A",
    contaminationPct: 3.4,
    specNote: "Cleaned whole clay bricks, suitable for masonry & boundary walls.",
    verified: true,
  },
  {
    id: "buy-02",
    passportId: "PAS-2026-0501",
    title: "20 mm Recycled Concrete Aggregate (RCA)",
    materialClass: "concrete",
    sourceType: "recycled_product",
    sellerName: "EcoStone Aggregates",
    sellerPhone: "+91 98501 88421",
    originSite: "GreenBuild Plant, Pune",
    city: "Pune",
    locationLabel: "Chakan Industrial Area, Pune",
    distanceKm: 5.0,
    imageUrl: "/images/material-hero.jpg",
    availableTonnes: 24.0,
    pricePerTonneInr: 780,
    qualityGrade: "A",
    contaminationPct: 0.9,
    specNote: "Crushed & washed aggregate for road sub-base and PCC.",
    verified: true,
  },
  {
    id: "buy-03",
    passportId: "PAS-2026-0504",
    title: "Recovered Fe500 Steel Rebar",
    materialClass: "metal",
    sourceType: "direct_reuse",
    sellerName: "Mumbai Circular Materials",
    sellerPhone: "+91 98220 33091",
    originSite: "Lower Parel, Mumbai",
    city: "Mumbai",
    locationLabel: "Lower Parel, Mumbai",
    distanceKm: 5.0,
    imageUrl: "/images/cd-salvage-heap.jpg",
    availableTonnes: 2.6,
    pricePerTonneInr: 38500,
    qualityGrade: "B",
    contaminationPct: 4.2,
    specNote: "Straight 2.4–4.0 m deformed steel bars bundled by size.",
    verified: true,
  },
  {
    id: "buy-04",
    passportId: "PAS-2026-0503",
    title: "Reclaimed Teak & Sal Timber Beams",
    materialClass: "wood",
    sourceType: "direct_reuse",
    sellerName: "Urban Reuse Materials",
    sellerPhone: "+91 98450 77812",
    originSite: "Whitefield, Bengaluru",
    city: "Bengaluru",
    locationLabel: "Whitefield, Bengaluru",
    distanceKm: 8.6,
    imageUrl: "/images/material-hero.jpg",
    availableTonnes: 3.8,
    pricePerTonneInr: 9200,
    qualityGrade: "A",
    contaminationPct: 1.5,
    specNote: "De-nailed dry beams ready for carpentry or ceiling cladding.",
    verified: true,
  },
  {
    id: "buy-05",
    passportId: "PAS-2026-0505",
    title: "Recycled Graded Road Sub-Base (0–40 mm)",
    materialClass: "mixed_aggregate",
    sourceType: "recycled_product",
    sellerName: "EcoStone Aggregates",
    sellerPhone: "+91 90041 33920",
    originSite: "Gachibowli Yard, Hyderabad",
    city: "Hyderabad",
    locationLabel: "Gachibowli, Hyderabad",
    distanceKm: 13.7,
    imageUrl: "/images/cd-salvage-heap.jpg",
    availableTonnes: 42.0,
    pricePerTonneInr: 560,
    qualityGrade: "B",
    contaminationPct: 3.0,
    specNote: "Screened fill ideal for parking lots, roads and plinth levelling.",
    verified: true,
  },
  {
    id: "buy-06",
    passportId: "PAS-2026-0501",
    title: "Tempered Facade Glass Panels",
    materialClass: "glass",
    sourceType: "direct_reuse",
    sellerName: "GreenBuild Recyclers",
    sellerPhone: "+91 98250 11874",
    originSite: "SG Highway, Ahmedabad",
    city: "Ahmedabad",
    locationLabel: "SG Highway, Ahmedabad",
    distanceKm: 3.8,
    imageUrl: "/images/material-hero.jpg",
    availableTonnes: 3.4,
    pricePerTonneInr: 4400,
    qualityGrade: "A",
    contaminationPct: 1.2,
    specNote: "12 mm clear tempered glass crated securely on A-frames.",
    verified: true,
  },
];

export const INITIAL_BUYER_ORDERS: BuyerOrder[] = [
  {
    id: "ORD-8821",
    passportId: "PAS-2026-0501",
    itemId: "buy-02",
    title: "20 mm Recycled Concrete Aggregate (RCA)",
    materialClass: "concrete",
    sourceType: "recycled_product",
    sellerName: "EcoStone Aggregates",
    quantityTonnes: 8.0,
    pricePerTonneInr: 780,
    orderedAt: "29/12/2026",
    deliveryStatus: "delivered",
    destinationSite: "Indiranagar Metro Annex, Bengaluru",
    receiptConfirmed: false,
  },
  {
    id: "ORD-8814",
    passportId: "PAS-2026-0503",
    itemId: "buy-04",
    title: "Reclaimed Teak & Sal Timber Beams",
    materialClass: "wood",
    sourceType: "direct_reuse",
    sellerName: "Urban Reuse Materials",
    quantityTonnes: 2.38,
    pricePerTonneInr: 9200,
    orderedAt: "22/12/2026",
    deliveryStatus: "confirmed_used",
    destinationSite: "Jayanagar Community Library, Bengaluru",
    receiptConfirmed: true,
    useNote: "Installed in reading room ceiling soffit.",
  },
];

export const INITIAL_ADMIN_APPROVALS: AdminUserApproval[] = [
  {
    id: "usr-app-1",
    organization: "Deccan Civil Infra Pvt. Ltd.",
    contactName: "Sandeep Kulkarni",
    phone: "+91 98230 11842",
    email: "sandeep@deccancivil.in",
    role: "Construction Site",
    city: "Pune",
    submittedAt: "31/12/2026",
    documentRef: "GST-27AAECD1142F1Z5",
    status: "pending",
  },
  {
    id: "usr-app-2",
    organization: "SwachhCrush Recovery Yards",
    contactName: "Meera Nair",
    phone: "+91 98451 44012",
    email: "meera@swachhcrush.in",
    role: "Recycler",
    city: "Bengaluru",
    submittedAt: "30/12/2026",
    documentRef: "KSPCB Consent #PCB-4412",
    status: "pending",
  },
  {
    id: "usr-app-3",
    organization: "Krama Architecture Studio",
    contactName: "Rohan Deshmukh",
    phone: "+91 98110 77823",
    email: "rohan@kramastudio.in",
    role: "Buyer",
    city: "Delhi",
    submittedAt: "28/12/2026",
    documentRef: "COA Reg CA/2018/94411",
    status: "pending",
  },
];

export const INITIAL_FLAGGED_ISSUES: AdminFlaggedIssue[] = [
  {
    id: "flg-01",
    passportId: "PAS-2026-0505",
    lotTitle: "Unclassified Debris Mound — BKC Site",
    materialClass: "unknown",
    imageUrl: "/images/cd-salvage-heap.jpg",
    siteName: "Bandra Kurla Office Strip-Out, Mumbai",
    confidencePct: 43,
    summary: "AI confidence 43% is below the 55% cutoff. Held for manual check.",
    status: "open",
  },
  {
    id: "flg-02",
    passportId: "PAS-2026-0505",
    lotTitle: "Gypsum Boards — Moisture Flag",
    materialClass: "gypsum",
    imageUrl: "/images/cd-salvage-heap.jpg",
    siteName: "Bandra Kurla Office Strip-Out, Mumbai",
    confidencePct: 71,
    summary: "Paper backing & moisture contamination reported at 6.5%.",
    status: "open",
  },
];

export const INITIAL_DISPUTES: AdminDispute[] = [
  {
    id: "DSP-109",
    passportId: "PAS-2026-0504",
    parties: "ReNew Construction vs. Mumbai Circular Materials",
    materialClass: "metal",
    claimSummary: "Weighbridge recorded 2.71 tonnes vs AI estimate 2.60 tonnes (+4.2%).",
    varianceTonnes: 0.11,
    openedAt: "27/12/2026",
    status: "open",
  },
  {
    id: "DSP-104",
    passportId: "PAS-2026-0501",
    parties: "ReNew Construction vs. GreenBuild Recyclers",
    materialClass: "concrete",
    claimSummary: "Fines deduction of 0.2 tonnes after crushing & magnetic screening.",
    varianceTonnes: -0.2,
    openedAt: "30/12/2026",
    status: "open",
  },
];

export const ESTIMATION_ERROR_LOG = [
  { lot: "Concrete #501", estimated: 10.0, actual: 9.8, errorPct: -2.0 },
  { lot: "Timber #503", estimated: 2.45, actual: 2.38, errorPct: -2.9 },
  { lot: "Steel #504", estimated: 2.6, actual: 2.71, errorPct: 4.2 },
  { lot: "PVC #506", estimated: 1.24, actual: 1.19, errorPct: -4.0 },
  { lot: "Glass #508", estimated: 3.4, actual: 3.25, errorPct: -4.4 },
];
