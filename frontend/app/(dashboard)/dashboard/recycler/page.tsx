"use client";

import React, { useState } from "react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { RecyclerDashboard } from "@/components/dashboard/RecyclerDashboard";
import { MaterialPassportModal } from "@/components/passport/MaterialPassportModal";
import type { MaterialPassport } from "@/lib/role-data";

export default function RecyclerDashboardPage() {
  const [activePassport, setActivePassport] = useState<MaterialPassport | null>(null);

  return (
    <RoleGuard allowed={["recycler"]}>
      <RecyclerDashboard onOpenPassport={setActivePassport} />
      <MaterialPassportModal
        passport={activePassport}
        onClose={() => setActivePassport(null)}
      />
    </RoleGuard>
  );
}
