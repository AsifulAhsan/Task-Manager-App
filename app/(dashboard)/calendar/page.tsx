"use client"

import { useState, useEffect } from "react"
import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { TaskCard } from "@/components/task-card"
import { format, isSameDay } from "date-fns"
import { Calendar as CalendarIcon, Loader2 } from "lucide-react"

interface Task {
  _id: string;
  title: string;
  description?: string;
  status: "todo" | "done";
  priority: "low" | "medium" | "high";
  dueDate?: string;
  category: string;
}

export default function CalendarPage() {
  const [date, setDate] = useState<Date | undefined>(new Date())
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)

  const fetchTasks = async () => {
    const res = await fetch("/api/tasks", {
      headers: { "Authorization": `Bearer ${localStorage.getItem("token")}` }
    })
    const data = await res.json()
    setTasks(Array.isArray(data) ? data : [])
    setLoading(false)
  }

  useEffect(() => { fetchTasks() }, [])

  // Filter tasks that match the selected calendar day
  const selectedTasks = tasks.filter(task => 
    task.dueDate && date && isSameDay(new Date(task.dueDate), date)
  )

  if (loading) return <div className="flex h-[60vh] items-center justify-center"><Loader2 className="animate-spin" /></div>

  return (
    <div className="space-y-8 max-w-5xl mx-auto animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">Schedule</h1>
        <p className="text-zinc-500 text-sm mt-1">Plan your week and view upcoming deadlines.</p>
      </div>

      <div className="grid gap-8 md:grid-cols-[400px_1fr]">
        {/* Calendar Picker Card */}
        <Card className="border-zinc-200 shadow-sm h-fit">
          <CardHeader className="border-b border-zinc-100 pb-4">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <CalendarIcon size={16} className="text-zinc-500" />
              Pick a Date
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4 flex justify-center">
            <Calendar
              mode="single"
              selected={date}
              onSelect={setDate}
              className="rounded-md border-none"
            />
          </CardContent>
        </Card>

        {/* Tasks for Selected Date */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-zinc-900">
              {date ? format(date, "MMMM do, yyyy") : "Select a date"}
            </h2>
            <span className="text-xs font-bold text-zinc-400 uppercase">
              {selectedTasks.length} {selectedTasks.length === 1 ? 'Task' : 'Tasks'}
            </span>
          </div>

          <div className="grid gap-3">
            {selectedTasks.length > 0 ? (
              selectedTasks.map(task => (
                <TaskCard key={task._id} task={task} onUpdate={fetchTasks} />
              ))
            ) : (
              <div className="text-center py-20 border-2 border-dashed border-zinc-200 rounded-3xl bg-zinc-50/30">
                <p className="text-zinc-400 text-sm font-medium">No deadlines for this day.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}