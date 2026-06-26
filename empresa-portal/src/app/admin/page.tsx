import { createClient } from "@/lib/supabase/server";
import { Users, BookOpen, FileText, MessageSquareWarning, Shield, Building2 } from "lucide-react";
import Link from "next/link";

export default async function AdminPage() {
  const supabase = await createClient();

  const [usersRes, coursesRes, policiesRes, claimsRes, qualityRes, depsRes] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("courses").select("id", { count: "exact", head: true }),
    supabase.from("policies").select("id", { count: "exact", head: true }),
    supabase.from("claims").select("id", { count: "exact", head: true }).eq("status", "pendiente"),
    supabase.from("quality_docs").select("id", { count: "exact", head: true }),
    supabase.from("departments").select("id", { count: "exact", head: true }),
  ]);

  const stats = [
    { label: "Usuarios", count: usersRes.count ?? 0, icon: Users, href: "/admin/usuarios", color: "text-blue-600 bg-blue-50" },
    { label: "Departamentos", count: depsRes.count ?? 0, icon: Building2, href: "/admin/departamentos", color: "text-indigo-600 bg-indigo-50" },
    { label: "Cursos", count: coursesRes.count ?? 0, icon: BookOpen, href: "/admin/cursos", color: "text-cyan-600 bg-cyan-50" },
    { label: "Políticas", count: policiesRes.count ?? 0, icon: FileText, href: "/admin/politicas", color: "text-purple-600 bg-purple-50" },
    { label: "Calidad", count: qualityRes.count ?? 0, icon: Shield, href: "/admin/calidad", color: "text-green-600 bg-green-50" },
    { label: "Reclamos pendientes", count: claimsRes.count ?? 0, icon: MessageSquareWarning, href: "/admin/reclamos", color: "text-orange-600 bg-orange-50" },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Panel de Administración</h1>
      <p className="text-gray-500 text-sm mb-8">Gestioná todos los módulos de la plataforma</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {stats.map(({ label, count, icon: Icon, href, color }) => (
          <Link
            key={href}
            href={href}
            className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow flex items-center gap-4"
          >
            <div className={`p-3 rounded-xl ${color}`}>
              <Icon className="w-6 h-6" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900">{count}</p>
              <p className="text-sm text-gray-500">{label}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
