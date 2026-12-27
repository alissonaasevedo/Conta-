-- Contaê! · banco de dados do casal (Supabase)
-- Rode tudo de uma vez no Supabase: SQL Editor > New query > cole > Run.
-- Antes, troque os dois e-mails no fim do arquivo.

-- Quem pode entrar e quem é quem no app (p1 = Alisson, p2 = esposa)
create table if not exists public.membros (
  email text primary key,
  quem  text not null check (quem in ('p1','p2'))
);

-- As contas, as contas fixas e os ajustes, guardados como documentos
create table if not exists public.docs (
  col            text not null check (col in ('contas','fixas','config')),
  id             text not null,
  data           jsonb not null,
  atualizado_em  timestamptz not null default now(),
  atualizado_por text default auth.email(),
  primary key (col, id)
);

create or replace function public.docs_carimbo() returns trigger
language plpgsql set search_path = public as $$
begin
  new.atualizado_em := now();
  new.atualizado_por := auth.email();
  return new;
end $$;
drop trigger if exists docs_carimbo on public.docs;
create trigger docs_carimbo before insert or update on public.docs
  for each row execute function public.docs_carimbo();

-- Devolve 'p1' ou 'p2' para quem está logado, ou nada se o e-mail não estiver liberado
create or replace function public.meu_papel() returns text
language sql stable security definer set search_path = public as $$
  select quem from public.membros where lower(email) = lower(auth.jwt() ->> 'email')
$$;
revoke all on function public.meu_papel() from public;
grant execute on function public.meu_papel() to authenticated;

-- O app (usuário logado) precisa poder ler e gravar; as regras abaixo limitam a vocês dois
grant select, insert, update, delete on table public.docs to authenticated;

-- Regras: só os e-mails da tabela membros leem e escrevem
alter table public.membros enable row level security;
alter table public.docs    enable row level security;

drop policy if exists casal_le     on public.docs;
drop policy if exists casal_cria   on public.docs;
drop policy if exists casal_muda   on public.docs;
drop policy if exists casal_apaga  on public.docs;
create policy casal_le    on public.docs for select to authenticated using (public.meu_papel() is not null);
create policy casal_cria  on public.docs for insert to authenticated with check (public.meu_papel() is not null);
create policy casal_muda  on public.docs for update to authenticated using (public.meu_papel() is not null) with check (public.meu_papel() is not null);
create policy casal_apaga on public.docs for delete to authenticated using (public.meu_papel() is not null);
-- (membros fica sem regra de leitura de propósito: ninguém lista os e-mails pelo app)

-- Atualização em tempo real entre os dois celulares
do $$ begin
  alter publication supabase_realtime add table public.docs;
exception when duplicate_object then null; end $$;

-- >>> TROQUE OS E-MAILS ABAIXO <<<
insert into public.membros (email, quem) values
  ('SEU-EMAIL@exemplo.com',     'p1'),
  ('EMAIL-DA-ESPOSA@exemplo.com','p2')
on conflict (email) do update set quem = excluded.quem;
