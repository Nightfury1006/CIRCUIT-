"use client";

import React from "react";
import { Bell, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/components/layout/Providers";
import { Badge, Button, Card } from "@/components/ui/primitives";
import { Eyebrow } from "@/components/motion/MotionPrimitives";
import { RECENT_ACTIVITY } from "@/lib/mock-data";

export default function NotificationsPage() {
  const { unreadNotifications, clearNotifications } = useAuth();

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-end justify-between pb-5 border-b border-rule">
        <div className="space-y-2">
          <Eyebrow index="INBOX">Notifications</Eyebrow>
          <h1 className="font-serif text-3xl text-basalt">Activity Alerts</h1>
        </div>
        {unreadNotifications > 0 && (
          <Button variant="outline" size="sm" onClick={clearNotifications}>
            <CheckCircle2 className="h-3.5 w-3.5" />
            Mark all read
          </Button>
        )}
      </div>

      <div className="space-y-3">
        {RECENT_ACTIVITY.map((a, i) => (
          <Card key={a.id} className="p-4 flex items-start justify-between gap-4">
            <div className="flex gap-3">
              <Bell className="h-4 w-4 text-moss shrink-0 mt-1" />
              <div>
                <div className="text-sm font-semibold text-basalt">{a.title}</div>
                <div className="text-xs text-mortar mt-0.5">{a.detail}</div>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1 shrink-0">
              {i < unreadNotifications && <Badge tone="terracotta">New</Badge>}
              <span className="font-mono text-[10px] text-pebble">{a.time}</span>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
