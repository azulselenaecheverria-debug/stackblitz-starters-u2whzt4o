import { createClient } from "@/lib/supabase/server";
import { BookOpen, FileText, Shield, MessageSquareWarning } from "lucide-react";
import Link from "next/link";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("*, departments(*)")
    .eq("id", user!.id)
    .single();

  const [coursesRes, policiesRes, qualityRes, claimsRes] = await Promise.all([
    supabase.from("courses").select("id", { count: "exact", head: true }).eq("is_published", true),
    supabase.from("policies").select("id", { count: "exact", head: true }).eq("is_published", true),
    supabase.from("quality_docs").select("id", { count: "exact", head: true }).eq("is_published", true),
    supabase.from("claims").select("id", { count: "exact", head: true }).eq("status", "pendiente"),
  ]);

  const cards = [
    {
      title: "Cursos",
      count: coursesRes.count ?? 0,
      label: "disponibles",
      icon: BookOpen,
      href: "/cursos",
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Políticas",
      count: policiesRes.count ?? 0,
      label: "publicadas",
      icon: FileText,
      href: "/politicas",
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Calidad",
      count: qualityRes.count ?? 0,
      label: "documentos",
      icon: Shield,
      href: "/calidad",
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Reclamos",
      count: claimsRes.count ?? 0,
      label: "pendientes",
      icon: MessageSquareWarning,
      href: "/reclamos",
      color: "bg-orange-50 text-orange-600",
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Bienvenido, {profile?.full_name} 👋
        </h1>
        {profile?.departments && (
          <p className="text-gray-500 mt-1">
            {profile.departments.name} · {profile.role === "admin" ? "Administrador" : "Empleado"}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        {cards.map(({ title, count, label, icon: Icon, href, color }) => (
          <Link
            key={href}
            href={href}
            className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow"
          >
            <div className={`inline-flex p-3 rounded-lg ${color} mb-4`}>
              <Icon className="w-5 h-5" />
            </div>
            <p className="text-3xl font-bold text-gray-900">{count}</p>
            <p className="text-sm text-gray-500 mt-1">
              <span className="font-medium text-gray-700">{title}</span> {label}
            </p>
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Accesos rápidos</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Link
            href="/reclamos/nuevo"
            className="flex items-center gap-3 p-4 border border-dashed border-gray-300 rounded-lg hover:border-brand-500 hover:bg-brand-50 transition-colors text-sm font-medium text-gray-700"
          >
            <MessageSquareWarning className="w-4 h-4 text-orange-500" />
            Nuevo reclamo
          </Link>
          <Link
            href="/cursos"
            className="flex items-center gap-3 p-4 border border-dashed border-gray-300 rounded-lg hover:border-brand-500 hover:bg-brand-50 transition-colors text-sm font-medium text-gray-700"
          >
            <BookOpen className="w-4 h-4 text-blue-500" />
            Ver mis cursos
          </Link>
          <Link
            href="/politicas"
            className="flex items-center gap-3 p-4 border border-dashed border-gray-300 rounded-lg hover:border-brand-500 hover:bg-brand-50 transition-colors text-sm font-medium text-gray-700"
          >
            <FileText className="w-4 h-4 text-purple-500" />
            Políticas pendientes
          </Link>
        </div>
      </div>
    </div>
  );
}
