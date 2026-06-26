import { createClient } from "@/lib/supabase/server";
import { FileText, CheckCircle, Clock, Download } from "lucide-react";
import { CATEGORY_LABELS, formatDate } from "@/lib/utils";
import type { Policy } from "@/types";
import AcknowledgeButton from "./AcknowledgeButton";

export default async function PoliticasPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, department_id")
    .eq("id", user!.id)
    .single();

  let query = supabase
    .from("policies")
    .select("*, departments(name)")
    .eq("is_published", true)
    .order("created_at", { ascending: false });

  if (profile?.role !== "admin" && profile?.department_id) {
    query = query.or(`department_id.is.null,department_id.eq.${profile.department_id}`);
  }

  const { data: policies } = await query;

  const { data: acks } = await supabase
    .from("policy_acknowledgments")
    .select("policy_id")
    .eq("user_id", user!.id);

  const acknowledgedSet = new Set(acks?.map((a) => a.policy_id));
  const pending = policies?.filter(
    (p: Policy) => p.requires_acknowledgment && !acknowledgedSet.has(p.id)
  ).length ?? 0;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Políticas</h1>
          <p className="text-gray-500 mt-1 text-sm">
            {pending > 0
              ? `Tenés ${pending} política${pending > 1 ? "s" : ""} pendiente${pending > 1 ? "s" : ""} de firma`
              : "Todo al día 👍"}
          </p>
        </div>
      </div>

      {!policies?.length ? (
        <div className="text-center py-20 text-gray-400">
          <FileText className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p>No hay políticas publicadas</p>
        </div>
      ) : (
        <div className="space-y-3">
          {policies.map((policy: Policy) => {
            const acknowledged = acknowledgedSet.has(policy.id);
            return (
              <div
                key={policy.id}
                className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4"
              >
                <div className={`p-2.5 rounded-lg shrink-0 ${acknowledged ? "bg-green-50" : "bg-orange-50"}`}>
                  <FileText className={`w-5 h-5 ${acknowledged ? "text-green-600" : "text-orange-600"}`} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-medium text-gray-900">{policy.title}</h3>
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                      {CATEGORY_LABELS[policy.category]}
                    </span>
                    <span className="text-xs text-gray-400">v{policy.version}</span>
                    {policy.departments && (
                      <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">
                        {policy.departments.name}
                      </span>
                    )}
                  </div>
                  {policy.description && (
                    <p className="text-sm text-gray-500 mt-1 truncate">{policy.description}</p>
                  )}
                  <p className="text-xs text-gray-400 mt-1">
                    Publicada el {formatDate(policy.created_at)}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <a
                    href={policy.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-brand-600 px-3 py-1.5 border border-gray-200 rounded-lg hover:border-brand-300 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Ver
                  </a>

                  {policy.requires_acknowledgment && (
                    acknowledged ? (
                      <span className="inline-flex items-center gap-1.5 text-sm text-green-600 px-3 py-1.5 bg-green-50 rounded-lg">
                        <CheckCircle className="w-3.5 h-3.5" />
                        Firmado
                      </span>
                    ) : (
                      <AcknowledgeButton policyId={policy.id} userId={user!.id} />
                    )
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
