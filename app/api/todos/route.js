import { prisma } from "@/lib/prisma";

// GET: Fetch all todos
export async function GET() {
  try {
    const todos = await prisma.todo.findMany({
      orderBy: { createdAt: "desc" },
    });

    return Response.json(todos);
  } catch (error) {
    return Response.json(
      { error: "Failed to fetch todos" },
      { status: 500 }
    );
  }
}

// POST: Create a todo
export async function POST(request) {
  try {
    const { title } = await request.json();

    if (!title || !title.trim()) {
      return Response.json(
        { error: "Title is required" },
        { status: 400 }
      );
    }

    const todo = await prisma.todo.create({
      data: { title: title.trim() },
    });

    return Response.json(todo, { status: 201 });
  } catch (error) {
    return Response.json(
      { error: "Failed to create todo" },
      { status: 500 }
    );
  }
}
// PATCH: Update todo completion status
export async function PATCH(request) {
  try {
    const { id, completed } = await request.json();

    const todo = await prisma.todo.update({
      where: { id: Number(id) },
      data: { completed },
    });

    return Response.json(todo);
  } catch (error) {
    return Response.json(
      { error: "Failed to update todo" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a todo
export async function DELETE(request) {
  try {
    const { id } = await request.json();

    await prisma.todo.delete({
      where: { id: Number(id) },
    });

    return Response.json({ message: "Todo deleted" });
  } catch (error) {
    return Response.json(
      { error: "Failed to delete todo" },
      { status: 500 }
    );
  }
}