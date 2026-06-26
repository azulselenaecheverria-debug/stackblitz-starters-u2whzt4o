import { createClient } from "@/lib/supabase/server";
import { CLAIM_STATUS_LABELS, CLAIM_STATUS_COLORS, CLAIM_PRIORITY_COLORS, formatDateTime } from "@/lib/utils";
import type { Claim } from "@/types";
import ClaimActions from "./ClaimActions";

export default async function AdminReclamosPage() {
  const supabase = await createClient();

  const { data: claims } = await supabase
    .from("claims")
    .select("*, profiles(full_name, email)")
    .order("created_at", { ascending: false });

  const { data: employees } = await supabase
    .from("profiles")
    .select("id, full_name")
    .eq("is_active", true)
    .order("full_name");

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Gestión de Reclamos</h1>
      <p className="text-gray-500 text-sm mb-8">{claims?.length ?? 0} reclamos en total</p>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-5 py-3 font-medium text-gray-500">Ticket</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500">Reclamante</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500">Categoría</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500">Estado</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500">Prioridad</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500">Asignado</th>
                <th className="text-left px-5 py-3 font-medium text-gray-500">Fecha</th>
                <th className="px-5 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {claims?.map((claim: Claim) => (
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
                  <td className="px-5 py-3.5 text-xs text-gray-500">
                    {claim.profiles?.full_name ?? "Sin asignar"}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-gray-400">
                    {formatDateTime(claim.created_at)}
                  </td>
                  <td className="px-5 py-3.5">
                    <ClaimActions claim={claim} employees={employees ?? []} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
