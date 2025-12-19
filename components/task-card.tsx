"use client"

import { useState } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { MoreHorizontal, Trash2, Calendar } from "lucide-react"
import { isPast, isToday, format } from "date-fns"
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from "@/components/ui/dropdown-menu"
import { toast } from "sonner"
import { EditTaskDialog } from "./edit-task-dialog"

export function TaskCard({ task, onUpdate }: { task: any, onUpdate: () => void }) {
  const [loading, setLoading] = useState(false)

  const toggleStatus = async () => {
    setLoading(true)
    const newStatus = task.status === "done" ? "todo" : "done"
    await fetch(`/api/tasks/${task._id}`, {
      method: "PATCH",
      headers: { 
        "Content-Type": "application/json",
        "Authorization": `Bearer ${localStorage.getItem("token")}`
      },
      body: JSON.stringify({ status: newStatus }),
    })
    onUpdate()
    setLoading(false)
  }

  const deleteTask = async () => {
    await fetch(`/api/tasks/${task._id}`, {
      method: "DELETE",
      headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` },
    })
    toast.success("Task deleted")
    onUpdate()
  }

  const priorityStyles: any = {
    high: "bg-red-50 text-red-700 border-red-100 ring-red-100",
    medium: "bg-amber-50 text-amber-700 border-amber-100 ring-amber-100",
    low: "bg-emerald-50 text-emerald-700 border-emerald-100 ring-emerald-100",
  }

  return (
    <div className={`group flex items-center justify-between p-3 px-4 rounded-xl border border-zinc-200 bg-white hover:border-zinc-300 hover:shadow-sm transition-all duration-200 ${task.status === 'done' ? 'bg-zinc-50/50' : ''}`}>
      <div className="flex items-center gap-4 flex-1">
        <Checkbox 
          checked={task.status === "done"} 
          onCheckedChange={toggleStatus}
          disabled={loading}
          className="h-5 w-5 rounded-md border-zinc-300 data-[state=checked]:bg-zinc-900 data-[state=checked]:border-zinc-900"
        />
        <div className="flex flex-col">
          <span className={`text-sm font-medium transition-all ${task.status === 'done' ? 'line-through text-zinc-400' : 'text-zinc-900'}`}>
            {task.title}
          </span>
          {task.description && (
            <span className="text-xs text-zinc-500 line-clamp-1 max-w-md">{task.description}</span>
          )}
        </div>
      </div>
      
      <div className="flex items-center gap-4">
        <Badge variant="outline" className={`h-6 text-[10px] font-bold uppercase tracking-wider px-2 border-transparent ring-1 ring-inset ${priorityStyles[task.priority]}`}>
          {task.priority}
        </Badge>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="p-1.5 rounded-md text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-colors">
              <MoreHorizontal size={18} />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <EditTaskDialog task={task} onUpdate={onUpdate} />
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={deleteTask} className="text-red-600 focus:text-red-600 focus:bg-red-50 cursor-pointer">
              <Trash2 size={14} className="mr-2" /> Delete Task
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}