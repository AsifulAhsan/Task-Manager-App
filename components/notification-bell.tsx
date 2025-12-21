"use client"

import { useEffect, useState } from "react"
import { Bell, AlertCircle } from "lucide-react"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu"
import { isToday, isPast } from "date-fns"

export function NotificationBell() {
  const [notifications, setNotifications] = useState<any[]>([])

  useEffect(() => {
    const checkTasks = async () => {
      const res = await fetch("/api/tasks", {
        headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
      })
      const tasks = await res.json()
      if (!Array.isArray(tasks)) return

      // Logic for reminders: Due Today or Overdue
      const alerts = tasks.filter(t => 
        t.status !== "done" && t.dueDate && (isToday(new Date(t.dueDate)) || isPast(new Date(t.dueDate)))
      )
      setNotifications(alerts)
    }
    checkTasks()
  }, [])

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="relative p-2 rounded-full hover:bg-zinc-100 transition-colors">
          <Bell size={20} className="text-zinc-500" />
          {notifications.length > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white" />
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72 p-2">
        <DropdownMenuLabel className="text-xs font-bold text-zinc-400 uppercase">Notifications</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {notifications.length > 0 ? (
          notifications.map(n => (
            <DropdownMenuItem key={n._id} className="flex flex-col items-start gap-1 p-3 cursor-default">
              <div className="flex items-center gap-2 font-semibold text-sm">
                <AlertCircle size={14} className="text-red-500" />
                {n.title}
              </div>
              <p className="text-xs text-zinc-500">
                {isToday(new Date(n.dueDate)) ? "Due Today" : "Overdue Task"}
              </p>
            </DropdownMenuItem>
          ))
        ) : (
          <div className="p-4 text-center text-xs text-zinc-400">All caught up!</div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}