"use client";

import React, { useState } from "react";
import { RoleGuard } from "@/components/auth/RoleGuard";
import { AdminDashboard } from "@/components/dashboard/AdminDashboard";
import { MaterialPassportModal } from "@/components/passport/MaterialPassportModal";
import type { MaterialPassport } from "@/lib/role-data";

export default function AdminDashboardPage() {
  const [activePassport, setActivePassport] = useState<MaterialPassport | null>(null);

  return (
    <RoleGuard allowed={["admin"]}>
      <AdminDashboard onOpenPassport={setActivePassport} />
      <MaterialPassportModal
        passport={activePassport}
        onClose={() => setActivePassport(null)}
      />
    </RoleGuard>
  );
}
