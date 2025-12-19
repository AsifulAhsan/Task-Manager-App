import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Task from "@/lib/models/Task";
import jwt from "jsonwebtoken";

async function getUserId(req: Request) {
  const token = req.headers.get("authorization")?.split(" ")[1];
  try {
    const decoded = jwt.verify(token!, process.env.JWT_SECRET!) as { userId: string };
    return decoded.userId;
  } catch { return null; }
}

// NOTE: params is now a Promise in Next.js 16
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const userId = await getUserId(req);
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    // FIX: Must await params here
    const { id } = await params;
    const updates = await req.json();

    const task = await Task.findOneAndUpdate(
      { _id: id, userId }, 
      { $set: updates }, // Use $set to be explicit
      { new: true }
    );

    if (!task) return NextResponse.json({ error: "Task not found" }, { status: 404 });

    return NextResponse.json(task);
  } catch (error) {
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDB();
    const userId = await getUserId(req);
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params; // FIX: Must await params here
    await Task.findOneAndDelete({ _id: id, userId });
    
    return NextResponse.json({ message: "Deleted" });
  } catch (error) {
    return NextResponse.json({ error: "Delete failed" }, { status: 500 });
  }
}