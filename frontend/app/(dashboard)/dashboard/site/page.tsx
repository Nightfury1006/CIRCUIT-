"use client";

import React, { useState } from "react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { SiteDashboard } from "@/components/dashboard/SiteDashboard";
import { MaterialPassportModal } from "@/components/passport/MaterialPassportModal";
import type { MaterialPassport } from "@/lib/role-data";

export default function SiteDashboardPage() {
  const [activePassport, setActivePassport] = useState<MaterialPassport | null>(null);

  return (
    <RoleGuard allowed={["construction_site"]}>
      <SiteDashboard onOpenPassport={setActivePassport} />
      <MaterialPassportModal
        passport={activePassport}
        onClose={() => setActivePassport(null)}
      />
    </RoleGuard>
  );
}
