import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import type { Profile } from "@/types";
import UserActions from "./UserActions";

export default async function AdminUsuariosPage() {
  const supabase = await createClient();

  const { data: users } = await supabase
    .from("profiles")
    .select("*, departments(name)")
    .order("full_name");

  const { data: departments } = await supabase
    .from("departments")
    .select("id, name")
    .order("name");

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Usuarios</h1>
      <p className="text-gray-500 text-sm mb-8">{users?.length ?? 0} usuarios registrados</p>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              <th className="text-left px-5 py-3 font-medium text-gray-500">Nombre</th>
              <th className="text-left px-5 py-3 font-medium text-gray-500">Email</th>
              <th className="text-left px-5 py-3 font-medium text-gray-500">Rol</th>
              <th className="text-left px-5 py-3 font-medium text-gray-500">Departamento</th>
              <th className="text-left px-5 py-3 font-medium text-gray-500">Estado</th>
              <th className="text-left px-5 py-3 font-medium text-gray-500">Alta</th>
              <th className="px-5 py-3" />
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users?.map((user: Profile) => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="px-5 py-3.5 font-medium text-gray-900">{user.full_name}</td>
                <td className="px-5 py-3.5 text-gray-600">{user.email}</td>
                <td className="px-5 py-3.5">
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full capitalize ${
                    user.role === "admin"
                      ? "bg-purple-100 text-purple-700"
                      : "bg-gray-100 text-gray-700"
                  }`}>
                    {user.role}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-gray-600">
                  {user.departments?.name ?? <span className="text-gray-300">—</span>}
                </td>
                <td className="px-5 py-3.5">
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${
                    user.is_active ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                  }`}>
                    {user.is_active ? "Activo" : "Inactivo"}
                  </span>
                </td>
                <td className="px-5 py-3.5 text-xs text-gray-400">{formatDate(user.created_at)}</td>
                <td className="px-5 py-3.5">
                  <UserActions user={user} departments={departments ?? []} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
