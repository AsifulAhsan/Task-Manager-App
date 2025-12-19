"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { LayoutDashboard, CheckSquare, LogOut, Search } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarGroupContent,
} from "@/components/ui/sidebar";
import { CreateTaskDialog } from "@/components/create-task-dialog";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [mounted, setMounted] = React.useState(false);

  // 1. Prevent hydration errors by waiting for mount
  // 2. Redirect if no token is found
  React.useEffect(() => {
    setMounted(true);
    const token = localStorage.getItem("token");
    if (!token) {
      router.push("/"); // Redirect to register/login if not authenticated
    }
  }, [router]);

  const handleSignOut = () => {
    localStorage.removeItem("token");
    router.push("/");
  };

  // Prevents the UI from flickering before we know if the user is logged in
  if (!mounted) return null;

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-zinc-50/50">
        <Sidebar className="border-r border-zinc-200 bg-white">
          <SidebarHeader className="h-16 flex items-center px-6 border-b border-zinc-100">
            <div className="flex items-center gap-2 font-bold text-xl tracking-tight">
              <div className="bg-zinc-900 text-white p-1 rounded">
                <CheckSquare size={18} />
              </div>
              Tasks
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel className="px-6 py-4 text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Overview
              </SidebarGroupLabel>
              <SidebarGroupContent className="px-3">
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton asChild isActive>
                      <a
                        href="/dashboard"
                        className="flex items-center gap-3 px-3 py-2 rounded-lg transition-colors"
                      >
                        <LayoutDashboard size={18} />
                        <span className="font-medium">Dashboard</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
          <SidebarFooter className="p-4 border-t border-zinc-100">
            <SidebarMenu>
              <SidebarMenuItem>
                {/* SIGN OUT BUTTON */}
                <SidebarMenuButton
                  onClick={handleSignOut}
                  className="w-full text-zinc-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut size={18} />
                  <span className="font-medium">Sign Out</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>

        <main className="flex-1 flex flex-col">
          <header className="h-16 border-b border-zinc-200 bg-white flex items-center justify-between px-8 sticky top-0 z-10">
            <div className="flex items-center gap-4">
              <SidebarTrigger className="md:hidden" />
              <div className="relative hidden md:block">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-400" />
                <input
                  placeholder="Search tasks..."
                  className="pl-9 h-9 w-64 rounded-md border border-zinc-200 bg-zinc-50 text-sm focus:outline-none focus:ring-1 focus:ring-zinc-400"
                />
              </div>
            </div>

            {/* FIXED: Removed the outer Button wrapper */}
            <CreateTaskDialog onTaskCreated={() => window.location.reload()} />
          </header>
          <div className="p-8 max-w-6xl mx-auto w-full">{children}</div>
        </main>
      </div>
    </SidebarProvider>
  );
}
