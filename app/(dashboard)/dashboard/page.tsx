"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  Layers,
} from "lucide-react";
import { TaskCard } from "@/components/task-card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface Task {
  _id: string;
  title: string;
  description?: string;
  status: "todo" | "in-progress" | "done";
  priority: "low" | "medium" | "high";
  createdAt: string;
}

export default function DashboardPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

const fetchTasks = async () => {
  try {
    // Adding a timestamp (?t=...) ensures the browser never uses a cached version
    const res = await fetch(`/api/tasks?t=${Date.now()}`, {
      method: "GET",
      headers: { 
        "Authorization": `Bearer ${localStorage.getItem("token")}`,
        "Cache-Control": "no-cache" 
      },
      cache: "no-store", // This tells Next.js not to cache this request
    })
    
    const data = await res.json()
    if (Array.isArray(data)) {
      setTasks(data)
    }
  } catch (error) {
    console.error("Failed to fetch tasks:", error)
  } finally {
    setLoading(false)
  }
}

  useEffect(() => {
    fetchTasks();
  }, []);

  const filteredTasks = tasks.filter((task) => {
    if (filter === "all") return true;
    if (filter === "active") return task.status !== "done";
    if (filter === "completed") return task.status === "done";
    return true;
  });

  const stats = {
    total: tasks.length,
    active: tasks.filter((t) => t.status !== "done").length,
    highPriority: tasks.filter(
      (t) => t.priority === "high" && t.status !== "done"
    ).length,
  };

  if (loading)
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
      </div>
    );

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
            Workspace
          </h1>
          <p className="text-zinc-500 text-sm mt-1">
            Manage and track your tasks efficiently.
          </p>
        </div>
      </div>

      {/* Stats Cards - Refined */}
      <div className="grid gap-4 md:grid-cols-3">
        <StatCard
          title="Total Tasks"
          value={stats.total}
          icon={<Layers className="text-zinc-400" />}
          color="zinc"
        />
        <StatCard
          title="Active"
          value={stats.active}
          icon={<Clock className="text-amber-500" />}
          color="amber"
        />
        <StatCard
          title="High Priority"
          value={stats.highPriority}
          icon={<AlertCircle className="text-red-500" />}
          color="red"
        />
      </div>

      <div className="space-y-6">
        <Tabs defaultValue="all" onValueChange={setFilter}>
          <div className="flex items-center justify-between border-b border-zinc-200">
            <TabsList className="bg-transparent h-auto p-0 gap-6">
              <TabsTrigger
                value="all"
                className="relative h-10 bg-transparent rounded-sm hover: cursor-pointer border-b-2 border-transparent data-[state=active]:border-zinc-900 data-[state=active]:bg-transparent data-[state=active]:shadow-none text-zinc-500 data-[state=active]:text-zinc-900 font-medium px-2"
              >
                All Tasks
              </TabsTrigger>
              <TabsTrigger
                value="active"
                className="relative h-10 bg-transparent rounded-sm hover: cursor-pointer border-b-2 border-transparent data-[state=active]:border-zinc-900 data-[state=active]:bg-transparent data-[state=active]:shadow-none text-zinc-500 data-[state=active]:text-zinc-900 font-medium px-2"
              >
                Active
              </TabsTrigger>
              <TabsTrigger
                value="completed"
                className="relative h-10 bg-transparent rounded-sm hover: cursor-pointer border-b-2 border-transparent data-[state=active]:border-zinc-900 data-[state=active]:bg-transparent data-[state=active]:shadow-none text-zinc-500 data-[state=active]:text-zinc-900 font-medium px-2"
              >
                Completed
              </TabsTrigger>
            </TabsList>
            <span className="text-xs font-semibold text-zinc-400 tabular-nums">
              {filteredTasks.length}{" "}
              {filteredTasks.length === 1 ? "task" : "tasks"}
            </span>
          </div>
        </Tabs>

        <div className="grid gap-2">
          {filteredTasks.length > 0 ? (
            filteredTasks.map((task) => (
              <TaskCard key={task._id} task={task} onUpdate={fetchTasks} />
            ))
          ) : (
            <div className="text-center py-20 border-2 border-dashed border-zinc-200 rounded-3xl bg-zinc-50/30">
              <CheckCircle2 className="mx-auto h-10 w-10 text-zinc-200" />
              <p className="mt-2 text-zinc-500 font-medium">No tasks found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color }: any) {
  const colors: any = {
    zinc: "bg-zinc-50 border-zinc-200",
    amber: "bg-amber-50/50 border-amber-100",
    red: "bg-red-50/50 border-red-100",
  };
  return (
    <Card className={`shadow-none border ${colors[color]}`}>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
          {title}
        </CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-zinc-900">{value}</div>
      </CardContent>
    </Card>
  );
}
