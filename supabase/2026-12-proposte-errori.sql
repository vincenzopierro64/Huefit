-- HueFit: proposte degli utenti, errori anonimi dell'app, eliminazione dell'account.
-- Si può eseguire più volte senza problemi.

-- 1) Proposte ("Hai un'idea per migliorare HueFit?"): chiunque può inviarle, nessuno le può leggere dall'app
create table if not exists public.feedback (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  text text not null check (char_length(text) between 5 and 2000),
  email text check (email is null or char_length(email) <= 200),
  version text check (char_length(version) <= 20),
  lang text check (char_length(lang) <= 5),
  platform text check (char_length(platform) <= 10),
  user_id uuid
);
alter table public.feedback enable row level security;
drop policy if exists "invio proposte" on public.feedback;
create policy "invio proposte" on public.feedback for insert to anon, authenticated
  with check (user_id is null or user_id = auth.uid());
grant insert on public.feedback to anon, authenticated;

-- 2) Errori dell'app, anonimi: solo messaggio tecnico, versione, lingua, tipo di app
create table if not exists public.app_errors (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  message text not null check (char_length(message) <= 500),
  stack text check (char_length(stack) <= 2000),
  page text check (char_length(page) <= 100),
  version text check (char_length(version) <= 20),
  lang text check (char_length(lang) <= 5),
  platform text check (char_length(platform) <= 10)
);
alter table public.app_errors enable row level security;
drop policy if exists "invio errori" on public.app_errors;
create policy "invio errori" on public.app_errors for insert to anon, authenticated with check (true);
grant insert on public.app_errors to anon, authenticated;

-- 3) Eliminazione dell'account dall'app (pulsante "Elimina account e dati online")
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'non autenticato'; end if;
  delete from public.user_data where user_id = auth.uid();
  update public.feedback set user_id = null, email = null where user_id = auth.uid();
  delete from auth.users where id = auth.uid();
end;
$$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
