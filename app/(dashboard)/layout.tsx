"use client"

import * as React from "react"
import { useRouter, usePathname } from "next/navigation"
import { 
  LayoutDashboard, 
  CheckSquare, 
  LogOut, 
  Search,
  Calendar as CalendarIcon,
  CheckCircle2
} from "lucide-react"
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
  SidebarGroupContent
} from "@/components/ui/sidebar"
import { CreateTaskDialog } from "@/components/create-task-dialog"
import { NotificationBell } from "@/components/notification-bell"
import { cn } from "@/lib/utils"

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const [mounted, setMounted] = React.useState(false)

  // Auth Protection & Hydration Fix
  React.useEffect(() => {
    setMounted(true)
    const token = localStorage.getItem("token")
    if (!token) {
      router.push("/login") 
    }
  }, [router])

  const handleSignOut = () => {
    localStorage.removeItem("token")
    router.push("/login")
  }

  // Prevent flicker during hydration/auth check
  if (!mounted) return null

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-zinc-50/50 font-sans antialiased">
        {/* SIDEBAR NAVIGATION */}
        <Sidebar className="border-r border-zinc-200 bg-white">
          <SidebarHeader className="h-16 flex items-center px-6 border-b border-zinc-100">
            <div className="flex items-center gap-2.5 font-bold text-xl tracking-tight text-zinc-900">
              <div className="bg-zinc-900 text-white p-1.5 rounded-lg shadow-sm">
                <CheckCircle2 size={18} />
              </div>
              Tasks
            </div>
          </SidebarHeader>

          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel className="px-6 py-5 text-[10px] font-bold uppercase text-zinc-400 tracking-[0.15em]">
                Main Menu
              </SidebarGroupLabel>
              <SidebarGroupContent className="px-3">
                <SidebarMenu className="gap-1">
                  <SidebarMenuItem>
                    <SidebarMenuButton 
                      asChild 
                      isActive={pathname === "/dashboard"}
                    >
                      <a href="/dashboard" className="flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-200">
                        <LayoutDashboard size={18} />
                        <span className="font-semibold text-sm">Dashboard</span>
                      </a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                  
                  <SidebarMenuItem>
                    <SidebarMenuButton 
                      asChild 
                      isActive={pathname === "/calendar"}
                    >
                      <a href="/calendar" className="flex items-center gap-3 px-3 py-2 rounded-xl transition-all duration-200">
                        <CalendarIcon size={18} />
                        <span className="font-semibold text-sm">Calendar</span>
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
                <SidebarMenuButton 
                  onClick={handleSignOut}
                  className="w-full text-zinc-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all duration-200 px-3 py-2"
                >
                  <LogOut size={18} />
                  <span className="font-semibold text-sm">Sign Out</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>
        </Sidebar>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* TOP HEADER */}
          <header className="h-16 border-b border-zinc-200 bg-white/80 backdrop-blur-md flex items-center justify-between px-8 sticky top-0 z-30">
            <div className="flex items-center gap-6">
              <SidebarTrigger className="md:hidden text-zinc-500" />
              
              {/* Premium Search Bar */}
              <div className="relative hidden md:block group">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 group-focus-within:text-zinc-900 transition-colors" />
                <input 
                  placeholder="Search tasks..." 
                  className="pl-11 h-10 w-72 rounded-full border border-zinc-200 bg-zinc-50/50 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/5 focus:bg-white focus:border-zinc-300 transition-all shadow-sm"
                />
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Notification Center */}
              <NotificationBell />
              
              <div className="h-6 w-px bg-zinc-200 mx-1" />
              
              {/* Global Create Task Button */}
              <CreateTaskDialog onTaskCreated={() => window.location.reload()} />
            </div>
          </header>

          {/* PAGE CONTENT */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden p-6 md:p-10">
            <div className="max-w-6xl mx-auto">
              {children}
            </div>
          </div>
        </main>
      </div>
    </SidebarProvider>
  )
}