-- !! NOT READY TO RUN. One fact is missing: the year.
-- Our own rule (life-log.js) requires a year in every date: "2015-06-26" or "../2015". The entries
-- below are written as "..-06-26", which is not a valid date in our format, and running this would
-- put entries into lt_log that the page cannot sort or show. The year of construction is not stated
-- anywhere in the dataset. One clue sits in the file listing of the subcontractor models —
-- "BALKONHEKKEN 23-9-2015.IFC" — which would make weeks 26 to 30 fall in late June and July 2015,
-- and 26 June 2015 was indeed a Friday. That is an inference from a file name, not a source, so it
-- is not written in as fact. Settle the year first, then fix every "happened" below and run.
--
-- The fifth Index object, and the first real house: Schependomlaan, Nijmegen.
-- Everything here is taken from docs/index/schependomlaan.md: the same facts, the same sources,
-- nothing new. Open questions ([OPEN]) are not events and stay out of the log.
--
-- Why this one is different from the other four. Its data is published under Creative Commons
-- Attribution 4.0, so we may lawfully republish and build on it, which the other four do not allow.
-- The licence asks for attribution, and the passport gives it in the description, the author field
-- and the links. Do not remove those lines: they are the condition of use.
--
-- Before running:
--   1) the Index account is registered on the portal and its email is in lt_admins;
--   2) migration 20261208150000_life_log.sql has been run.
-- Put the Index account email on the line below, then run in Supabase -> SQL Editor.
-- Running it twice adds nothing (a passport with the same title is skipped, whoever owns it).
-- Publishing sends the usual publication letter: 1 letter.
do $seed$
declare
  index_email constant text := 'CHANGE-ME@living-things.org';
  account uuid;
  passport_id uuid;
  entry jsonb;
  object constant jsonb := $object$
{
  "passport": {
    "title": "Housing block, Schependomlaan, Nijmegen",
    "description": "A residential building in Nijmegen, built by Hendriks Bouw en Ontwikkeling, modelled in Archicad by ROOT bv. It is in this registry not for a self-healing property — it has none — but because it is the one real house whose whole record is open: the design model down to the millimetre, the construction planned week by week, drone surveys of the site turned into point clouds for weeks 26 to 30, and a published comparison of what was planned against what was actually built.\n\nRead out of the published design model: 3192 parts over 13 storey levels, of 23 materials; 2683 m2 of floor slabs and 987 m2 of external wall by the model's own computed areas; the commonest wall is a 100 mm sand-lime inner leaf. No sensors of its own are described.\n\nThe data was collected in the master's project of Stijn van Schaijk at the Information Systems in the Built Environment group of TU Eindhoven, with TNO and RAAMAC (University of Illinois), and is published under Creative Commons Attribution 4.0.\n\nCollected from open publications. The authors have not checked this description.",
    "author": "Hendriks Bouw en Ontwikkeling (builder); ROOT bv (model); dataset by S. van Schaijk, TU Eindhoven, with TNO and RAAMAC",
    "organization": "Hendriks Bouw en Ontwikkeling, ROOT bv, TU Eindhoven",
    "domains": ["buildings"],
    "details": {},
    "type": "hardware",
    "level": "whole",
    "stage": "operation",
    "claims": [{
      "property": "diagnosis",
      "evidence": "operation",
      "mechanism": "Nothing in the building senses itself. What exists is a record made from outside: the site was filmed by drone through construction, point clouds were built from those films by structure from motion, and they were compared against the model planned for the same week.",
      "effect": "The difference between the house as drawn and the house as actually built, measured week by week rather than assumed.",
      "limits": "Five weeks only (26 to 30), construction stage only, from the outside. Nothing after handover. The building itself carries no sensors.",
      "feedback": "None in the building. The measuring was done by researchers, and it stopped when the study did.",
      "proof": "Point clouds for weeks 26-30 and the sheet comparison_all weeks.xlsx, both published in the dataset.",
      "role": "The reference object for the step from gene to object: the only house we have where the drawing and the built result can both be measured."
    }],
    "links": [
      { "title": "Dataset Schependomlaan (CC BY 4.0): models, planning, point clouds, comparison", "url": "https://github.com/openBIMstandards/Archive-DataSetSchependomlaan" },
      { "title": "Information Systems in the Built Environment, TU Eindhoven", "url": "https://www.isbe.tue.nl/" },
      { "title": "Hendriks Bouw en Ontwikkeling, the builder", "url": "http://www.hendriksbouwenontwikkeling.nl/" },
      { "title": "ROOT bv, who made the model", "url": "http://www.root-bv.nl/" },
      { "title": "RAAMAC, University of Illinois, who made the point clouds and the comparison", "url": "http://raamac.cee.illinois.edu/" },
      { "title": "Creative Commons Attribution 4.0, the licence of the data", "url": "https://creativecommons.org/licenses/by/4.0/" }
    ]
  },
  "log": [
    { "happened": "..", "kind": "milestone", "what": "Drawn in 2D, then translated into a BIM model by ROOT bv for the builder, and used as the reference with the subcontractors.", "measurement": "", "measured_by": "ROOT bv", "source": "https://github.com/openBIMstandards/Archive-DataSetSchependomlaan" },
    { "happened": "..", "kind": "test", "what": "Quality check of the design model with Solibri Model Checker; the findings are published as BCF issues.", "measurement": "", "measured_by": "ROOT bv", "source": "https://github.com/openBIMstandards/Archive-DataSetSchependomlaan" },
    { "happened": "..-06-26", "kind": "inspection", "what": "Week 26: model planned for this date; the site filmed by drone and turned into a point cloud.", "measurement": "", "measured_by": "RAAMAC", "source": "https://github.com/openBIMstandards/Archive-DataSetSchependomlaan" },
    { "happened": "..-07-03", "kind": "inspection", "what": "Week 27: planned model and point cloud of the site.", "measurement": "", "measured_by": "RAAMAC", "source": "https://github.com/openBIMstandards/Archive-DataSetSchependomlaan" },
    { "happened": "..-07-10", "kind": "inspection", "what": "Week 28: planned model and point cloud of the site.", "measurement": "", "measured_by": "RAAMAC", "source": "https://github.com/openBIMstandards/Archive-DataSetSchependomlaan" },
    { "happened": "..-07-17", "kind": "inspection", "what": "Week 29: planned model and point cloud of the site.", "measurement": "", "measured_by": "RAAMAC", "source": "https://github.com/openBIMstandards/Archive-DataSetSchependomlaan" },
    { "happened": "..-07-24", "kind": "inspection", "what": "Week 30: planned model and point cloud of the site; the last week surveyed.", "measurement": "", "measured_by": "RAAMAC", "source": "https://github.com/openBIMstandards/Archive-DataSetSchependomlaan" },
    { "happened": "..-09-11", "kind": "milestone", "what": "Week 37: model planned for this date. No survey of the site this week.", "measurement": "", "measured_by": "", "source": "https://github.com/openBIMstandards/Archive-DataSetSchependomlaan" },
    { "happened": "..", "kind": "test", "what": "The point clouds compared against the models planned for the same weeks, by an algorithm at RAAMAC.", "measurement": "published as comparison_all weeks.xlsx", "measured_by": "RAAMAC", "source": "https://github.com/openBIMstandards/Archive-DataSetSchependomlaan" },
    { "happened": "..", "kind": "publication", "what": "The whole dataset published under Creative Commons Attribution 4.0 by TU Eindhoven: models, planning, point clouds, comparison and event logs.", "measurement": "", "measured_by": "TU Eindhoven", "source": "https://github.com/openBIMstandards/Archive-DataSetSchependomlaan" },
    { "happened": "2026-12-10", "kind": "test", "what": "Living Things read the published design model with its own parser: 3192 parts over 13 storey levels, 23 materials, 4.5 per cent of the products not read and counted by name.", "measurement": "3192 parts; 2683 m2 of slabs; 987 m2 of external wall", "measured_by": "Living Things", "source": "https://github.com/openBIMstandards/Archive-DataSetSchependomlaan" }
  ]
}
$object$;
begin
  select id into account from auth.users where lower(email) = lower(index_email);
  if account is null then raise exception 'Index account % not found: register it on the portal first', index_email; end if;
  if not exists (select 1 from public.lt_admins where email = lower(index_email)) then
    raise exception 'Index account % is not in lt_admins', index_email;
  end if;
  if exists (select 1 from public.lt_passports where data->>'title' = object->'passport'->>'title') then
    raise notice 'Already there, nothing done.';
    return;
  end if;
  insert into public.lt_passports (owner, status, visibility, indexed, data)
  values (account, 'published', 'public', true, object->'passport')
  returning id into passport_id;
  insert into public.lt_versions (passport, version, status, visibility, updated, data)
  values (passport_id, 1, 'published', 'public', now(), object->'passport');
  for entry in select value from jsonb_array_elements(object->'log') loop
    insert into public.lt_log (passport, happened, kind, what, measurement, measured_by, source, author, author_name)
    values (passport_id, entry->>'happened', entry->>'kind', entry->>'what', entry->>'measurement', entry->>'measured_by',
      entry->>'source', account, 'Living Things');
  end loop;
end
$seed$;
