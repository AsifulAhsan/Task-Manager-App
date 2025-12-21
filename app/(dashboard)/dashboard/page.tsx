"use client";

import { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  Layers,
  Filter,
} from "lucide-react";
import { TaskCard } from "@/components/task-card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Updated Interface to include new fields
interface Task {
  _id: string;
  title: string;
  description?: string;
  status: "todo" | "in-progress" | "done";
  priority: "low" | "medium" | "high";
  category: string;
  dueDate?: string;
  createdAt: string;
}

export default function DashboardPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all"); // Status Filter
  const [categoryFilter, setCategoryFilter] = useState("all"); // Category Filter

  // UseCallback prevents unnecessary re-renders of this function
  const fetchTasks = useCallback(async () => {
    try {
      const res = await fetch(`/api/tasks?t=${Date.now()}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
          "Cache-Control": "no-cache",
        },
        cache: "no-store",
      });

      const data = await res.json();
      if (Array.isArray(data)) {
        setTasks(data);
      }
    } catch (error) {
      console.error("Failed to fetch tasks:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Performance Fix: Prevent double-fetching in React 18/19
  useEffect(() => {
    let isMounted = true;
    if (isMounted) {
      fetchTasks();
    }
    return () => {
      isMounted = false;
    };
  }, [fetchTasks]);

  // Combined Filtering Logic
  const filteredTasks = tasks.filter((task) => {
    const matchesStatus =
      filter === "all"
        ? true
        : filter === "active"
        ? task.status !== "done"
        : task.status === "done";

    const matchesCategory =
      categoryFilter === "all" ? true : task.category === categoryFilter;

    return matchesStatus && matchesCategory;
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
      <div className="flex h-[60vh] flex-col items-center justify-center gap-4">
        <Loader2 className="h-8 w-8 animate-spin text-zinc-400" />
        <p className="text-zinc-500 text-sm font-medium">Syncing your workspace...</p>
      </div>
    );

  return (
    <div className="space-y-8 max-w-5xl mx-auto animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
            Workspace
          </h1>
          <p className="text-zinc-500 text-sm mt-1">
            Manage and track your tasks efficiently.
          </p>
        </div>

        {/* Category Filter Dropdown */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Filter:</span>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-35 h-9 border-zinc-200 bg-white shadow-sm">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="Personal">Personal</SelectItem>
              <SelectItem value="Work">Work</SelectItem>
              <SelectItem value="Shopping">Shopping</SelectItem>
              <SelectItem value="Health">Health</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Stats Cards */}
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
                className="relative h-10 bg-transparent rounded-none border-b-2 border-transparent data-[state=active]:border-zinc-900 data-[state=active]:bg-transparent data-[state=active]:shadow-none text-zinc-500 data-[state=active]:text-zinc-900 font-medium px-2 transition-all"
              >
                All Tasks
              </TabsTrigger>
              <TabsTrigger
                value="active"
                className="relative h-10 bg-transparent rounded-none border-b-2 border-transparent data-[state=active]:border-zinc-900 data-[state=active]:bg-transparent data-[state=active]:shadow-none text-zinc-500 data-[state=active]:text-zinc-900 font-medium px-2 transition-all"
              >
                Active
              </TabsTrigger>
              <TabsTrigger
                value="completed"
                className="relative h-10 bg-transparent rounded-none border-b-2 border-transparent data-[state=active]:border-zinc-900 data-[state=active]:bg-transparent data-[state=active]:shadow-none text-zinc-500 data-[state=active]:text-zinc-900 font-medium px-2 transition-all"
              >
                Completed
              </TabsTrigger>
            </TabsList>
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest tabular-nums">
              {filteredTasks.length}{" "}
              {filteredTasks.length === 1 ? "Result" : "Results"}
            </span>
          </div>
        </Tabs>

        <div className="grid gap-2">
          {filteredTasks.length > 0 ? (
            filteredTasks.map((task) => (
              <TaskCard key={task._id} task={task} onUpdate={fetchTasks} />
            ))
          ) : (
            <div className="text-center py-24 border-2 border-dashed border-zinc-200 rounded-3xl bg-zinc-50/20">
              <CheckCircle2 className="mx-auto h-12 w-12 text-zinc-200" />
              <p className="mt-4 text-zinc-500 font-semibold">No tasks match your filters</p>
              <p className="text-zinc-400 text-xs mt-1">Try changing your category or status view.</p>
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
    <Card className={`shadow-none border transition-all hover:shadow-sm ${colors[color]}`}>
      <CardHeader className="flex flex-row items-center justify-between pb-2 space-y-0">
        <CardTitle className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
          {title}
        </CardTitle>
        {icon}
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold text-zinc-900 tracking-tight">{value}</div>
      </CardContent>
    </Card>
  );
}