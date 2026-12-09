-- PROPUESTA: no aplicar sin revisión humana. Probar primero en el entorno de pruebas de Supabase.
-- Tabla de entidades aportantes por reporte del POD.
create table if not exists public.pod_aportantes (
  id bigint generated always as identity primary key,
  reporte_id bigint not null references public.pod_reportes(id) on delete cascade,
  nombre text not null check (char_length(nombre) between 2 and 160),
  tipo text not null check (tipo in ('gobernacion','aliado')),
  creado_en timestamptz not null default now(),
  unique (reporte_id, nombre)
);

alter table public.pod_aportantes enable row level security;

-- Lectura pública solo de los aportantes de reportes publicados.
create policy pod_aportantes_lectura_publica on public.pod_aportantes
  for select to anon, authenticated
  using (exists (select 1 from public.pod_reportes r where r.id = reporte_id and r.estado = 'publicado'));

-- Escritura solo por usuarios autenticados y solo sobre reportes en borrador.
-- Revisar: debe replicar exactamente las mismas condiciones de rol que usa hoy pod_evidencias.
create policy pod_aportantes_escritura_borrador on public.pod_aportantes
  for all to authenticated
  using (exists (select 1 from public.pod_reportes r where r.id = reporte_id and r.estado = 'borrador'))
  with check (exists (select 1 from public.pod_reportes r where r.id = reporte_id and r.estado = 'borrador'));
