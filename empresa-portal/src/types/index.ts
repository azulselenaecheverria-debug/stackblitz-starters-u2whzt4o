export type Role = "admin" | "empleado";

export interface Department {
  id: string;
  name: string;
  description: string | null;
  created_at: string;
}

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: Role;
  department_id: string | null;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  departments?: Department;
}

export interface Course {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  department_id: string | null;
  is_mandatory: boolean;
  is_published: boolean;
  created_by: string;
  created_at: string;
  departments?: Department;
  course_modules?: CourseModule[];
}

export interface CourseModule {
  id: string;
  course_id: string;
  title: string;
  content_type: "video" | "pdf" | "text" | "link";
  content_url: string | null;
  content_text: string | null;
  duration_minutes: number | null;
  order_index: number;
}

export interface UserCourseProgress {
  id: string;
  user_id: string;
  course_id: string;
  module_id: string;
  completed: boolean;
  completed_at: string | null;
}

export interface Policy {
  id: string;
  title: string;
  description: string | null;
  file_url: string;
  file_name: string;
  category: "politica" | "procedimiento" | "instructivo" | "formulario";
  department_id: string | null;
  version: string;
  requires_acknowledgment: boolean;
  is_published: boolean;
  created_at: string;
  departments?: Department;
}

export interface PolicyAcknowledgment {
  id: string;
  policy_id: string;
  user_id: string;
  acknowledged_at: string;
}

export interface QualityDoc {
  id: string;
  title: string;
  description: string | null;
  file_url: string | null;
  file_name: string | null;
  doc_type: "norma" | "manual" | "registro" | "checklist" | "auditoria" | "otro";
  department_id: string | null;
  version: string;
  is_published: boolean;
  created_at: string;
  departments?: Department;
}

export type ClaimStatus = "pendiente" | "en_proceso" | "resuelto" | "cerrado";
export type ClaimPriority = "baja" | "media" | "alta" | "urgente";

export interface Claim {
  id: string;
  ticket_number: string;
  claimant_name: string;
  claimant_email: string | null;
  claimant_phone: string | null;
  category: "producto" | "servicio" | "atencion" | "seguridad" | "otro";
  description: string;
  status: ClaimStatus;
  priority: ClaimPriority;
  assigned_to: string | null;
  resolution_notes: string | null;
  resolved_at: string | null;
  created_at: string;
  profiles?: Profile;
}

export interface ClaimUpdate {
  id: string;
  claim_id: string;
  updated_by: string;
  note: string;
  status_changed_to: string | null;
  created_at: string;
  profiles?: Profile;
}
