
import { prisma } from "@/lib/prisma";

// GET: Fetch all parent tasks and their subtasks
export async function GET() {
  try {
    const todos = await prisma.todo.findMany({
      where: {
        parentId: null,
      },
      include: {
        children: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return Response.json(todos);
  } catch (error) {
    console.error("GET TODOS ERROR:", error);

    return Response.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}

// POST: Create a new task or subtask
export async function POST(request) {
  try {
    const body = await request.json();
    const { title, parentId } = body;

    if (!title || !title.trim()) {
      return Response.json(
        { error: "Title is required" },
        { status: 400 }
      );
    }

    const todo = await prisma.todo.create({
      data: {
        title: title.trim(),
        parentId: parentId ? Number(parentId) : null,
      },
    });

    return Response.json(todo, { status: 201 });
  } catch (error) {
    console.error("POST TODOS ERROR:", error);

    return Response.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}

// PATCH: Update task completion
export async function PATCH(request) {
  try {
    const body = await request.json();
    const { id, completed } = body;

    const todo = await prisma.todo.update({
      where: {
        id: Number(id),
      },
      data: {
        completed,
      },
    });

    return Response.json(todo);
  } catch (error) {
    console.error("PATCH TODOS ERROR:", error);

    return Response.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}

// DELETE: Delete a task
export async function DELETE(request) {
  try {
    const body = await request.json();
    const { id } = body;

    await prisma.todo.delete({
      where: {
        id: Number(id),
      },
    });

    return Response.json({
      message: "Todo deleted successfully",
    });
  } catch (error) {
    console.error("DELETE TODOS ERROR:", error);

    return Response.json(
      { error: String(error) },
      { status: 500 }
    );
  }
}
