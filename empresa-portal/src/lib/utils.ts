import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(date));
}

export function formatDateTime(date: string) {
  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export const CLAIM_STATUS_LABELS: Record<string, string> = {
  pendiente: "Pendiente",
  en_proceso: "En proceso",
  resuelto: "Resuelto",
  cerrado: "Cerrado",
};

export const CLAIM_STATUS_COLORS: Record<string, string> = {
  pendiente: "bg-yellow-100 text-yellow-800",
  en_proceso: "bg-blue-100 text-blue-800",
  resuelto: "bg-green-100 text-green-800",
  cerrado: "bg-gray-100 text-gray-800",
};

export const CLAIM_PRIORITY_COLORS: Record<string, string> = {
  baja: "bg-gray-100 text-gray-700",
  media: "bg-blue-100 text-blue-700",
  alta: "bg-orange-100 text-orange-700",
  urgente: "bg-red-100 text-red-700",
};

export const CATEGORY_LABELS: Record<string, string> = {
  politica: "Política",
  procedimiento: "Procedimiento",
  instructivo: "Instructivo",
  formulario: "Formulario",
  norma: "Norma",
  manual: "Manual",
  registro: "Registro",
  checklist: "Checklist",
  auditoria: "Auditoría",
  otro: "Otro",
  producto: "Producto",
  servicio: "Servicio",
  atencion: "Atención al cliente",
  seguridad: "Seguridad",
};
