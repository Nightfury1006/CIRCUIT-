"use client";

import React, { useState } from "react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { BuyerDashboard } from "@/components/dashboard/BuyerDashboard";
import { MaterialPassportModal } from "@/components/passport/MaterialPassportModal";
import type { MaterialPassport } from "@/lib/role-data";

export default function BuyerDashboardPage() {
  const [activePassport, setActivePassport] = useState<MaterialPassport | null>(null);

  return (
    <RoleGuard allowed={["project_owner"]}>
      <BuyerDashboard onOpenPassport={setActivePassport} />
      <MaterialPassportModal
        passport={activePassport}
        onClose={() => setActivePassport(null)}
      />
    </RoleGuard>
  );
}
