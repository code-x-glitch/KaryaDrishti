-- KaryaDrishti: keep direct staff applicants out of the Citizen role while awaiting approval.
begin;
create or replace function public.handle_new_auth_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(new.raw_app_meta_data->>'pending_staff_application', 'false') = 'true' then
    return new;
  end if;

  insert into public.profiles(id,full_name)
  values (new.id, coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'),''), split_part(coalesce(new.email,''),'@',1), 'New user'))
  on conflict (id) do nothing;
  return new;
end; $$;
commit;
