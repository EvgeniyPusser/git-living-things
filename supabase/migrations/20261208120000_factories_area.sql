-- New catalog area "factories" (taxonomy.js domains.factories).
-- lt_save_passport checks the list of areas; add 'factories' to that list in the live function.
-- Safe to run twice: does nothing if 'factories' is already there.
do $migration$
declare
  definition text;
begin
  select pg_get_functiondef('public.lt_save_passport(jsonb)'::regprocedure) into definition;
  if position('''factories''' in definition) = 0 then
    if position('''robotics'',''other''' in definition) = 0 then
      raise exception 'lt_save_passport: area list not found, nothing changed';
    end if;
    execute replace(definition, '''robotics'',''other''', '''robotics'',''factories'',''other''');
  end if;
end
$migration$;
