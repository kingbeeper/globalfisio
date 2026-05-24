import { prisma } from "@/lib/prisma";
import TaskForm from "@/components/admin/TaskForm";
import TaskList, { type TaskListItem } from "@/components/admin/TaskList";

type SearchParams = Promise<{ filter?: string }>;

export default async function TasksPage({ searchParams }: { searchParams: SearchParams }) {
    const sp = await searchParams;
    const filter = sp.filter ?? "pending";

    const where =
        filter === "completed" ? { completed: true } :
        filter === "all"       ? {} :
                                  { completed: false };

    const tasks = await prisma.task.findMany({
        where,
        orderBy: [{ completed: "asc" }, { dueDate: "asc" }, { createdAt: "desc" }],
    });

    const items: TaskListItem[] = tasks.map(t => ({
        id: t.id,
        title: t.title,
        description: t.description,
        dueDate: t.dueDate ? t.dueDate.toISOString() : null,
        completed: t.completed,
        patientEmail: t.patientEmail,
    }));

    const filters = [
        { value: "pending", label: "Pendientes" },
        { value: "completed", label: "Completadas" },
        { value: "all", label: "Todas" },
    ];

    return (
        <div className="grid gap-6 max-w-3xl">
            <header>
                <h1 className="headline text-base md:text-lg uppercase text-night-900">Tareas y recordatorios</h1>
                <p className="text-ink-500 text-sm">Seguimiento de pacientes y notas internas del equipo.</p>
            </header>

            <TaskForm />

            <div className="flex gap-2 text-sm">
                {filters.map(f => (
                    <a
                        key={f.value}
                        href={`/admin/tareas?filter=${f.value}`}
                        className={[
                            "px-3 py-1.5 rounded-full font-medium transition",
                            filter === f.value
                                ? "bg-night-900 text-white"
                                : "bg-white border border-gray-200 text-ink-500 hover:border-night-900",
                        ].join(" ")}
                    >
                        {f.label}
                    </a>
                ))}
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 p-4">
                <TaskList tasks={items} />
            </div>
        </div>
    );
}
