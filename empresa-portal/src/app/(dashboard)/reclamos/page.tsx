import { createClient } from "@/lib/supabase/server";
import { MessageSquareWarning, Plus } from "lucide-react";
import Link from "next/link";
import { CLAIM_STATUS_LABELS, CLAIM_STATUS_COLORS, CLAIM_PRIORITY_COLORS, formatDateTime } from "@/lib/utils";
import type { Claim } from "@/types";

export default async function ReclamosPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user!.id)
    .single();

  let query = supabase
    .from("claims")
    .select("*, profiles(full_name)")
    .order("created_at", { ascending: false });

  if (profile?.role !== "admin") {
    query = query.eq("assigned_to", user!.id);
  }

  const { data: claims } = await query;

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reclamos</h1>
          <p className="text-gray-500 mt-1 text-sm">
            {claims?.length ?? 0} reclamos en el sistema
          </p>
        </div>
        <Link
          href="/reclamos/nuevo"
          className="inline-flex items-center gap-2 bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nuevo reclamo
        </Link>
      </div>

      {!claims?.length ? (
        <div className="text-center py-20 text-gray-400">
          <MessageSquareWarning className="w-10 h-10 mx-auto mb-3 opacity-40" />
          <p>No hay reclamos registrados</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-5 py-3 font-medium text-gray-500">Ticket</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500">Reclamante</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500">Categoría</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500">Estado</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500">Prioridad</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500">Fecha</th>
                {profile?.role === "admin" && (
                  <th className="text-left px-5 py-3 font-medium text-gray-500">Asignado a</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {claims.map((claim: Claim) => (
                <tr key={claim.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-5 py-3.5">
                    <span className="font-mono text-xs font-semibold text-brand-700">
                      {claim.ticket_number}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-gray-800">{claim.claimant_name}</p>
                    {claim.claimant_email && (
                      <p className="text-xs text-gray-400">{claim.claimant_email}</p>
                    )}
                  </td>
                  <td className="px-5 py-3.5 capitalize text-gray-600">{claim.category}</td>
                  <td className="px-5 py-3.5">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${CLAIM_STATUS_COLORS[claim.status]}`}>
                      {CLAIM_STATUS_LABELS[claim.status]}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${CLAIM_PRIORITY_COLORS[claim.priority]}`}>
                      {claim.priority}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-gray-400">
                    {formatDateTime(claim.created_at)}
                  </td>
                  {profile?.role === "admin" && (
                    <td className="px-5 py-3.5 text-xs text-gray-500">
                      {claim.profiles?.full_name ?? "Sin asignar"}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
