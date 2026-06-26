"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { CheckCircle, Circle, ChevronLeft, ExternalLink } from "lucide-react";
import Link from "next/link";
import type { Course, CourseModule } from "@/types";

export default function CourseDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const supabase = createClient();

  const [course, setCourse] = useState<Course | null>(null);
  const [modules, setModules] = useState<CourseModule[]>([]);
  const [completedModules, setCompletedModules] = useState<Set<string>>(new Set());
  const [activeModule, setActiveModule] = useState<CourseModule | null>(null);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string>("");

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push("/login"); return; }
      setUserId(user.id);

      const { data: courseData } = await supabase
        .from("courses")
        .select("*, departments(*)")
        .eq("id", id)
        .single();

      if (!courseData) { router.push("/cursos"); return; }
      setCourse(courseData);

      const { data: mods } = await supabase
        .from("course_modules")
        .select("*")
        .eq("course_id", id)
        .order("order_index");

      setModules(mods ?? []);
      if (mods?.length) setActiveModule(mods[0]);

      const { data: progress } = await supabase
        .from("user_course_progress")
        .select("module_id")
        .eq("user_id", user.id)
        .eq("course_id", id)
        .eq("completed", true);

      setCompletedModules(new Set(progress?.map((p) => p.module_id)));
      setLoading(false);
    }
    load();
  }, [id]);

  async function markComplete(moduleId: string) {
    await supabase.from("user_course_progress").upsert({
      user_id: userId,
      course_id: id,
      module_id: moduleId,
      completed: true,
      completed_at: new Date().toISOString(),
    });
    setCompletedModules((prev) => new Set([...prev, moduleId]));
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!course) return null;

  const percent = modules.length > 0
    ? Math.round((completedModules.size / modules.length) * 100)
    : 0;

  return (
    <div>
      <Link href="/cursos" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <ChevronLeft className="w-4 h-4" />
        Volver a cursos
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Panel izquierdo — módulos */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="p-5 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">{course.title}</h2>
              {course.description && (
                <p className="text-sm text-gray-500 mt-1">{course.description}</p>
              )}
              <div className="mt-3">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Progreso general</span>
                  <span>{percent}%</span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand-500 rounded-full transition-all"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="divide-y divide-gray-100">
              {modules.map((mod, i) => {
                const done = completedModules.has(mod.id);
                const active = activeModule?.id === mod.id;
                return (
                  <button
                    key={mod.id}
                    onClick={() => setActiveModule(mod)}
                    className={`w-full flex items-center gap-3 px-5 py-3.5 text-left hover:bg-gray-50 transition-colors ${active ? "bg-blue-50" : ""}`}
                  >
                    {done
                      ? <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
                      : <Circle className="w-4 h-4 text-gray-300 shrink-0" />
                    }
                    <div className="min-w-0">
                      <p className={`text-sm font-medium truncate ${active ? "text-brand-700" : "text-gray-700"}`}>
                        {i + 1}. {mod.title}
                      </p>
                      <p className="text-xs text-gray-400 capitalize">{mod.content_type}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Panel derecho — contenido */}
        <div className="lg:col-span-2">
          {activeModule ? (
            <div className="bg-white rounded-xl border border-gray-200 p-6">
              <h3 className="font-semibold text-gray-900 text-lg mb-4">
                {activeModule.title}
              </h3>

              {activeModule.content_type === "text" && activeModule.content_text && (
                <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
                  {activeModule.content_text}
                </div>
              )}

              {activeModule.content_type === "video" && activeModule.content_url && (
                <div className="aspect-video bg-black rounded-lg overflow-hidden">
                  <iframe
                    src={activeModule.content_url}
                    className="w-full h-full"
                    allowFullScreen
                  />
                </div>
              )}

              {activeModule.content_type === "pdf" && activeModule.content_url && (
                <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
                  <iframe
                    src={activeModule.content_url}
                    className="w-full h-full"
                  />
                </div>
              )}

              {activeModule.content_type === "link" && activeModule.content_url && (
                <a
                  href={activeModule.content_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-brand-600 hover:underline"
                >
                  <ExternalLink className="w-4 h-4" />
                  Abrir recurso externo
                </a>
              )}

              <div className="mt-6 pt-6 border-t border-gray-100 flex justify-between items-center">
                <span className="text-sm text-gray-500">
                  {completedModules.has(activeModule.id)
                    ? "✅ Módulo completado"
                    : "Marcá como completado cuando termines"}
                </span>
                {!completedModules.has(activeModule.id) && (
                  <button
                    onClick={() => markComplete(activeModule.id)}
                    className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
                  >
                    Marcar como completado
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-gray-200 p-10 text-center text-gray-400">
              Seleccioná un módulo para comenzar
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
