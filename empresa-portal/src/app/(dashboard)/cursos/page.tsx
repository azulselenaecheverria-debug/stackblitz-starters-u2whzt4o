import { createClient } from "@/lib/supabase/server";
import { BookOpen, Clock, Users, Lock } from "lucide-react";
import Link from "next/link";
import type { Course } from "@/types";

export default async function CursosPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, department_id")
    .eq("id", user!.id)
    .single();

  let query = supabase
    .from("courses")
    .select("*, departments(name), course_modules(id)")
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  if (profile?.role !== "admin" && profile?.department_id) {
    query = query.or(`department_id.is.null,department_id.eq.${profile.department_id}`);
  }

  const { data: courses } = await query;

  // Progreso del usuario
  const { data: progress } = await supabase
    .from("user_course_progress")
    .select("course_id, completed")
    .eq("user_id", user!.id)
    .eq("completed", true);

  const completedByModule = new Set(progress?.map((p) => p.course_id));

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Cursos</h1>
          <p className="text-gray-500 mt-1 text-sm">
            {courses?.length ?? 0} cursos disponibles para vos
          </p>
        </div>
      </div>

      {!courses?.length ? (
        <div className="text-center py-20 text-gray-400">
          <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p>No hay cursos disponibles por el momento</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {courses.map((course: Course & { course_modules: { id: string }[] }) => {
            const totalModules = course.course_modules?.length ?? 0;
            const completedModules = progress?.filter(
              (p) => p.course_id === course.id && p.completed
            ).length ?? 0;
            const percent = totalModules > 0
              ? Math.round((completedModules / totalModules) * 100)
              : 0;

            return (
              <Link
                key={course.id}
                href={`/cursos/${course.id}`}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
              >
                {/* Thumbnail */}
                <div className="h-36 bg-gradient-to-br from-brand-600 to-brand-800 flex items-center justify-center">
                  {course.thumbnail_url ? (
                    <img src={course.thumbnail_url} alt={course.title} className="w-full h-full object-cover" />
                  ) : (
                    <BookOpen className="w-10 h-10 text-white opacity-60" />
                  )}
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <h3 className="font-semibold text-gray-900 line-clamp-2">
                      {course.title}
                    </h3>
                    {course.is_mandatory && (
                      <span className="shrink-0 text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">
                        Obligatorio
                      </span>
                    )}
                  </div>

                  {course.description && (
                    <p className="text-sm text-gray-500 line-clamp-2 mb-4">
                      {course.description}
                    </p>
                  )}

                  <div className="flex items-center gap-3 text-xs text-gray-400 mb-4">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {totalModules} módulos
                    </span>
                    {course.departments && (
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {course.departments.name}
                      </span>
                    )}
                    {!course.departments && (
                      <span className="text-green-600">Para todos</span>
                    )}
                  </div>

                  {/* Barra de progreso */}
                  <div>
                    <div className="flex justify-between text-xs text-gray-500 mb-1">
                      <span>Progreso</span>
                      <span>{percent}%</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-500 rounded-full transition-all"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
