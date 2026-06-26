import { createClient } from "@/lib/supabase/server";
import { Shield, Download } from "lucide-react";
import { CATEGORY_LABELS, formatDate } from "@/lib/utils";
import type { QualityDoc } from "@/types";

const DOC_TYPE_COLORS: Record<string, string> = {
  norma: "bg-blue-50 text-blue-700",
  manual: "bg-purple-50 text-purple-700",
  registro: "bg-green-50 text-green-700",
  checklist: "bg-yellow-50 text-yellow-700",
  auditoria: "bg-red-50 text-red-700",
  otro: "bg-gray-50 text-gray-700",
};

export default async function CalidadPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, department_id")
    .eq("id", user!.id)
    .single();

  let query = supabase
    .from("quality_docs")
    .select("*, departments(name)")
    .eq("is_published", true)
    .order("doc_type")
    .order("created_at", { ascending: false });

  if (profile?.role !== "admin" && profile?.department_id) {
    query = query.or(`department_id.is.null,department_id.eq.${profile.department_id}`);
  }

  const { data: docs } = await query;

  // Agrupar por tipo
  const grouped: Record<string, QualityDoc[]> = {};
  docs?.forEach((doc: QualityDoc) => {
    if (!grouped[doc.doc_type]) grouped[doc.doc_type] = [];
    grouped[doc.doc_type].push(doc);
  });

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Calidad</h1>
        <p className="text-gray-500 mt-1 text-sm">
          Documentos, normas y registros del sistema de calidad
        </p>
      </div>

      {!docs?.length ? (
        <div className="text-center py-20 text-gray-400">
          <Shield className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p>No hay documentos de calidad publicados</p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([type, items]) => (
            <div key={type}>
              <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                {CATEGORY_LABELS[type] ?? type}
              </h2>
              <div className="space-y-2">
                {items.map((doc) => (
                  <div
                    key={doc.id}
                    className="bg-white rounded-xl border border-gray-200 p-4 flex items-center gap-4"
                  >
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${DOC_TYPE_COLORS[doc.doc_type]}`}>
                      {CATEGORY_LABELS[doc.doc_type]}
                    </span>

                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{doc.title}</p>
                      <div className="flex items-center gap-3 text-xs text-gray-400 mt-0.5">
                        <span>v{doc.version}</span>
                        <span>{formatDate(doc.created_at)}</span>
                        {doc.departments && (
                          <span className="text-blue-500">{doc.departments.name}</span>
                        )}
                      </div>
                    </div>

                    {doc.file_url && (
                      <a
                        href={doc.file_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-brand-600 px-3 py-1.5 border border-gray-200 rounded-lg hover:border-brand-300 transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Descargar
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
