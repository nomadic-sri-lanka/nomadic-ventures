"use client";

import React, { useEffect } from "react";
import { usePathname } from "next/navigation";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminHeader } from "@/components/admin/AdminHeader";
import { useAuth } from "@/hooks/useAuth";
import { Toaster } from "sonner";

const ADMIN_TITLES: Record<string, string> = {
  "/admin-dashboard": "Admin Dashboard",
  "/admin-dashboard/tours": "Admin — Tours",
  "/admin-dashboard/resorts": "Admin — Maldives Resorts",
  "/admin-dashboard/experiences": "Admin — Experiences",
  "/admin-dashboard/offers": "Admin — Offers",
  "/admin-dashboard/reviews": "Admin — Reviews",
  "/admin-dashboard/homepage": "Admin — Site Settings",
  "/admin-dashboard/categories": "Admin — Categories",
  "/admin-dashboard/categories/tours": "Admin — Tour Categories",
  "/admin-dashboard/categories/resorts": "Admin — Resort Categories",
  "/admin-dashboard/users": "Admin — Users",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { requireAuth, isLoading, user } = useAuth();
  const pathname = usePathname();

  useEffect(() => {
    requireAuth();
  }, [requireAuth]);

  useEffect(() => {
    const label = ADMIN_TITLES[pathname] || "Admin Dashboard";
    document.title = `${label} | Nomadic Ventures`;
  }, [pathname]);

  // Show a full-screen loader while checking auth
  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#030213]">
        <div className="w-8 h-8 border-4 border-[#F4B942] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex font-sans">
      <AdminSidebar />
      
      {/* 
        Main Content Area 
        Margin left to offset the fixed 280px sidebar 
      */}
      <div className="flex-1 ml-[280px] flex flex-col min-h-screen">
        <AdminHeader />
        
        <main className="flex-1 p-8 overflow-y-auto">
          {children}
        </main>
      </div>
      <Toaster richColors position="top-right" />
    </div>
  );
}
