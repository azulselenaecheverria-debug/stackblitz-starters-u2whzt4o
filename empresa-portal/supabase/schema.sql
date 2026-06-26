-- =====================================================
-- PORTAL EMPRESARIAL - Schema Supabase
-- =====================================================

-- Habilitar extensiones
create extension if not exists "uuid-ossp";

-- =====================================================
-- DEPARTAMENTOS
-- =====================================================
create table departments (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  description text,
  created_at timestamptz default now()
);

-- =====================================================
-- PERFILES DE USUARIO (extiende auth.users de Supabase)
-- =====================================================
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  role text not null check (role in ('admin', 'empleado')),
  department_id uuid references departments(id),
  avatar_url text,
  is_active boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Trigger para crear perfil automáticamente al registrarse
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, full_name, email, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''), new.email, 'empleado');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- =====================================================
-- CURSOS
-- =====================================================
create table courses (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text,
  thumbnail_url text,
  department_id uuid references departments(id), -- null = para todos
  is_mandatory boolean default false,
  is_published boolean default false,
  created_by uuid references profiles(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table course_modules (
  id uuid primary key default uuid_generate_v4(),
  course_id uuid references courses(id) on delete cascade,
  title text not null,
  content_type text not null check (content_type in ('video', 'pdf', 'text', 'link')),
  content_url text,
  content_text text,
  duration_minutes int,
  order_index int not null default 0,
  created_at timestamptz default now()
);

create table user_course_progress (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references profiles(id) on delete cascade,
  course_id uuid references courses(id) on delete cascade,
  module_id uuid references course_modules(id),
  completed boolean default false,
  completed_at timestamptz,
  unique(user_id, course_id, module_id)
);

-- =====================================================
-- POLÍTICAS
-- =====================================================
create table policies (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text,
  file_url text not null,
  file_name text not null,
  category text not null check (category in ('politica', 'procedimiento', 'instructivo', 'formulario')),
  department_id uuid references departments(id), -- null = para todos
  version text default '1.0',
  requires_acknowledgment boolean default true,
  is_published boolean default false,
  created_by uuid references profiles(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table policy_acknowledgments (
  id uuid primary key default uuid_generate_v4(),
  policy_id uuid references policies(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  acknowledged_at timestamptz default now(),
  unique(policy_id, user_id)
);

-- =====================================================
-- CALIDAD
-- =====================================================
create table quality_docs (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text,
  file_url text,
  file_name text,
  doc_type text not null check (doc_type in ('norma', 'manual', 'registro', 'checklist', 'auditoria', 'otro')),
  department_id uuid references departments(id),
  version text default '1.0',
  is_published boolean default false,
  created_by uuid references profiles(id),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- =====================================================
-- RECLAMOS
-- =====================================================
create table claims (
  id uuid primary key default uuid_generate_v4(),
  ticket_number text unique not null,
  claimant_name text not null,
  claimant_email text,
  claimant_phone text,
  category text not null check (category in ('producto', 'servicio', 'atencion', 'seguridad', 'otro')),
  description text not null,
  status text not null default 'pendiente' check (status in ('pendiente', 'en_proceso', 'resuelto', 'cerrado')),
  priority text not null default 'media' check (priority in ('baja', 'media', 'alta', 'urgente')),
  assigned_to uuid references profiles(id),
  resolution_notes text,
  resolved_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table claim_updates (
  id uuid primary key default uuid_generate_v4(),
  claim_id uuid references claims(id) on delete cascade,
  updated_by uuid references profiles(id),
  note text not null,
  status_changed_to text,
  created_at timestamptz default now()
);

-- Función para generar número de ticket automático
create or replace function generate_ticket_number()
returns trigger as $$
declare
  year_str text := to_char(now(), 'YYYY');
  seq_num int;
begin
  select count(*) + 1 into seq_num from claims
  where extract(year from created_at) = extract(year from now());
  new.ticket_number := 'REC-' || year_str || '-' || lpad(seq_num::text, 4, '0');
  return new;
end;
$$ language plpgsql;

create trigger set_ticket_number
  before insert on claims
  for each row execute procedure generate_ticket_number();

-- =====================================================
-- ROW LEVEL SECURITY (RLS)
-- =====================================================
alter table profiles enable row level security;
alter table departments enable row level security;
alter table courses enable row level security;
alter table course_modules enable row level security;
alter table user_course_progress enable row level security;
alter table policies enable row level security;
alter table policy_acknowledgments enable row level security;
alter table quality_docs enable row level security;
alter table claims enable row level security;
alter table claim_updates enable row level security;

-- Función helper para obtener el rol del usuario
create or replace function get_user_role()
returns text as $$
  select role from profiles where id = auth.uid();
$$ language sql security definer;

create or replace function get_user_department()
returns uuid as $$
  select department_id from profiles where id = auth.uid();
$$ language sql security definer;

-- Policies: Profiles
create policy "Usuarios ven su propio perfil" on profiles
  for select using (id = auth.uid());
create policy "Admin ve todos los perfiles" on profiles
  for select using (get_user_role() = 'admin');
create policy "Admin modifica perfiles" on profiles
  for all using (get_user_role() = 'admin');
create policy "Usuario actualiza su perfil" on profiles
  for update using (id = auth.uid());

-- Policies: Departments (todos pueden ver)
create policy "Todos ven departamentos" on departments
  for select using (auth.role() = 'authenticated');
create policy "Admin gestiona departamentos" on departments
  for all using (get_user_role() = 'admin');

-- Policies: Courses
create policy "Empleados ven cursos publicados de su dep o globales" on courses
  for select using (
    is_published = true and (
      department_id is null or
      department_id = get_user_department() or
      get_user_role() = 'admin'
    )
  );
create policy "Admin gestiona cursos" on courses
  for all using (get_user_role() = 'admin');

-- Policies: Course Modules
create policy "Ver módulos de cursos accesibles" on course_modules
  for select using (
    exists (
      select 1 from courses c
      where c.id = course_id and c.is_published = true and (
        c.department_id is null or
        c.department_id = get_user_department() or
        get_user_role() = 'admin'
      )
    )
  );
create policy "Admin gestiona módulos" on course_modules
  for all using (get_user_role() = 'admin');

-- Policies: Progress
create policy "Usuarios ven su propio progreso" on user_course_progress
  for select using (user_id = auth.uid());
create policy "Usuarios registran su progreso" on user_course_progress
  for insert with check (user_id = auth.uid());
create policy "Usuarios actualizan su progreso" on user_course_progress
  for update using (user_id = auth.uid());
create policy "Admin ve todo el progreso" on user_course_progress
  for select using (get_user_role() = 'admin');

-- Policies: Policies
create policy "Ver politicas publicadas accesibles" on policies
  for select using (
    is_published = true and (
      department_id is null or
      department_id = get_user_department() or
      get_user_role() = 'admin'
    )
  );
create policy "Admin gestiona politicas" on policies
  for all using (get_user_role() = 'admin');

-- Policies: Acknowledgments
create policy "Usuarios ven sus firmas" on policy_acknowledgments
  for select using (user_id = auth.uid());
create policy "Usuarios firman politicas" on policy_acknowledgments
  for insert with check (user_id = auth.uid());
create policy "Admin ve todas las firmas" on policy_acknowledgments
  for select using (get_user_role() = 'admin');

-- Policies: Quality docs
create policy "Ver docs calidad publicados" on quality_docs
  for select using (
    is_published = true and (
      department_id is null or
      department_id = get_user_department() or
      get_user_role() = 'admin'
    )
  );
create policy "Admin gestiona calidad" on quality_docs
  for all using (get_user_role() = 'admin');

-- Policies: Claims (público puede insertar, auth puede ver los suyos)
create policy "Cualquiera puede crear reclamo" on claims
  for insert with check (true);
create policy "Admin ve todos los reclamos" on claims
  for select using (get_user_role() = 'admin');
create policy "Admin modifica reclamos" on claims
  for update using (get_user_role() = 'admin');
create policy "Asignado ve sus reclamos" on claims
  for select using (assigned_to = auth.uid());

-- Policies: Claim updates
create policy "Admin gestiona actualizaciones" on claim_updates
  for all using (get_user_role() = 'admin');
create policy "Asignado agrega actualizaciones" on claim_updates
  for insert with check (updated_by = auth.uid());

-- =====================================================
-- DATOS INICIALES
-- =====================================================
insert into departments (name, description) values
  ('Recursos Humanos', 'Gestión del personal'),
  ('Producción', 'Área de producción y operaciones'),
  ('Administración', 'Área administrativa y contable'),
  ('Ventas', 'Área comercial y ventas'),
  ('Calidad', 'Control y gestión de calidad'),
  ('Sistemas', 'Tecnología e informática');
