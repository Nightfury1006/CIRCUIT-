"use client";

import React from "react";
import { useAuth } from "@/components/layout/Providers";
import { Badge, Card } from "@/components/ui/primitives";
import { Eyebrow } from "@/components/motion/MotionPrimitives";

export default function ProfilePage() {
  const { user, role } = useAuth();

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="pb-5 border-b border-rule space-y-2">
        <Eyebrow index="USER">Account Profile</Eyebrow>
        <h1 className="font-serif text-3xl text-basalt">{user.name}</h1>
      </div>

      <Card className="p-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-[3px] bg-moss-solid text-on-solid font-mono text-lg font-semibold flex items-center justify-center">
            {user.avatarInitials}
          </div>
          <div>
            <div className="font-serif text-xl text-basalt">{user.name}</div>
            <div className="text-sm text-mortar">{user.organizationName}</div>
            <div className="mt-1">
              <Badge tone="moss">{role.replace("_", " ")}</Badge>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-rule text-xs font-mono">
          <div>
            <span className="text-stone block text-[10px] uppercase">Email</span>
            <span className="text-basalt">{user.email}</span>
          </div>
          <div>
            <span className="text-stone block text-[10px] uppercase">User UUID</span>
            <span className="text-basalt">{user.id}</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
