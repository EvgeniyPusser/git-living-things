-- First four Index objects with their life logs (spec 2026-12-08-life-log-design).
-- Everything here is taken from docs/index/*.md: the same facts, the same sources, nothing new.
-- Open questions ([OPEN]) from those files are not events and stay out of the log.
-- Before running:
--   1) the Index account is registered on the portal and its email is in lt_admins;
--   2) migration 20261208150000_life_log.sql has been run.
-- Put the Index account email on the line below, then run in Supabase → SQL Editor. Running it twice adds nothing,
-- also after a passport was handed over to its author (a passport with the same title is skipped, whoever owns it).
-- Each new published passport sends the usual publication letter (trigger lt_notify_published): 4 letters.
do $seed$
declare
  index_email constant text := 'CHANGE-ME@living-things.org';
  account uuid;
  passport_id uuid;
  item jsonb;
  entry jsonb;
  objects constant jsonb := $objects$
[
  {
    "key": "vub-soft-hand",
    "passport": {
      "title": "Self-healing soft robotic hand (VUB)",
      "description": "A soft robotic hand of five pneumatic fingers, made entirely of a Diels-Alder polymer that bonds itself back together. Two generations: 2017 heals after heating the whole part to 80–90 °C; 2020 heals at room temperature (25 °C) without any stimulus. In the 2020 tests a 12 mm cut across the bottom sheet was airtight again after 30 s, along the finger after 2 h, in the thin top membrane after 16 h; a finger cut in two worked as before after 7 days. No sensors; tested only in the lab.\n\nCollected from open publications. The authors have not checked this description.",
      "author": "S. Terryn, E. Roels, J. Brancart, G. Van Assche, B. Vanderborght (from their publications)",
      "organization": "Vrije Universiteit Brussel (VUB)",
      "domains": ["robotics"],
      "details": {},
      "type": "hardware",
      "level": "whole",
      "stage": "experiment",
      "claims": [{
        "property": "recovery",
        "evidence": "experiment",
        "mechanism": "Reversible Diels-Alder bonds in the polymer network: pressed-together cut faces bond again; the 2020 network does it at 25 °C.",
        "effect": "Airtightness and bending of the finger after cuts through the membranes or through the whole finger.",
        "limits": "Clean scalpel cuts in the lab; cut faces must be rejoined soon; second and third healing recover less than the first; no sensors.",
        "feedback": "None in the hand: control is feedforward, without sensors. Damage is found and judged by people.",
        "proof": "Terryn et al., IEEE Robotics & Automation Magazine 2020: 30 s, 2 h, 16 h, 7 days for four kinds of cut."
      }],
      "links": [
        { "title": "Terryn et al., Room temperature self-healing in soft pneumatic robotics, 2020", "url": "https://doi.org/10.1109/MRA.2020.3024275" },
        { "title": "Terryn et al., Self-healing soft pneumatic robots, Science Robotics 2017", "url": "https://doi.org/10.1126/scirobotics.aan4268" },
        { "title": "CORDIS, project SHERO", "url": "https://cordis.europa.eu/project/id/828818/reporting" }
      ]
    },
    "log": [
      { "happened": "2017", "kind": "publication", "what": "Heat-healing soft gripper, hand and muscle (Science Robotics).", "measurement": "", "measured_by": "VUB", "source": "https://doi.org/10.1126/scirobotics.aan4268" },
      { "happened": "2019-06-01", "kind": "milestone", "what": "Project SHERO begins, EU contribution €2.95 million, coordinator VUB.", "measurement": "", "measured_by": "", "source": "https://cordis.europa.eu/project/id/828818/reporting" },
      { "happened": "../2020", "kind": "test", "what": "Room-temperature hand: four kinds of cut healed.", "measurement": "30 s, 2 h, 16 h, 7 days", "measured_by": "VUB", "source": "https://doi.org/10.1109/MRA.2020.3024275" },
      { "happened": "2020", "kind": "publication", "what": "Room-temperature healing paper (IEEE Robotics & Automation Magazine).", "measurement": "", "measured_by": "VUB", "source": "https://doi.org/10.1109/MRA.2020.3024275" },
      { "happened": "2022-11-30", "kind": "milestone", "what": "SHERO closed; the public report is a periodic one, not final results.", "measurement": "", "measured_by": "", "source": "https://cordis.europa.eu/project/id/828818/reporting" }
    ]
  },
  {
    "key": "basilisk-rijen",
    "passport": {
      "title": "Self-healing concrete wall, Vijfeiken tunnel, Rijen",
      "description": "A real 25 m wall in the pump cellar under a ramp of the Vijfeiken railway tunnel in Rijen (Netherlands): concrete with the Basilisk healing agent (bacteria spores and nutrients, 6 kg per cubic metre) and 35% less horizontal reinforcement. After pouring, the cellar was kept under water for six weeks to activate the agent, then inspected; first results were called positive, without published numbers. The year of pouring and the crack widths in the wall are not published.\n\nCollected from open publications. The authors have not checked this description.",
      "author": "ProRail, Heijmans, Basilisk (from their publications)",
      "organization": "ProRail, Heijmans, Basilisk",
      "domains": ["infrastructure"],
      "details": {},
      "type": "hardware",
      "level": "component",
      "stage": "operation",
      "claims": [{
        "property": "recovery",
        "evidence": "author",
        "mechanism": "Bacteria spores and nutrients in the concrete; water entering a crack wakes the bacteria, which make limestone that closes the crack.",
        "effect": "Watertightness of the wall with less horizontal reinforcement.",
        "limits": "No crack widths, no numbers after the first inspection are published; lab numbers for the material are not about this wall.",
        "feedback": "Inspection of the wall and lab tests of samples by the contractor.",
        "role": "Wall of the pump cellar under an access ramp of the railway tunnel."
      }],
      "links": [
        { "title": "TU Delft: first railway project using Delft-developed self-healing concrete", "url": "https://tudelft.nl/en/innovation-impact/pioneering-tech/articles/first-railway-project-using-delft-developed-self-healing-concrete" },
        { "title": "MaterialDistrict: the first project using self-healing concrete in the Netherlands", "url": "https://materialdistrict.com/article/the-first-project-using-self-healing-concrete-in-the-netherlands/" }
      ]
    },
    "log": [
      { "happened": "../2024-07-19", "kind": "milestone", "what": "The wall with the Basilisk healing agent is poured. Exact date not published.", "measurement": "", "measured_by": "Heijmans", "source": "https://tudelft.nl/en/innovation-impact/pioneering-tech/articles/first-railway-project-using-delft-developed-self-healing-concrete" },
      { "happened": "../2026-12", "kind": "healing", "what": "The cellar is kept under water for six weeks to activate the healing agent. Date not published.", "measurement": "6 weeks under water", "measured_by": "Heijmans", "source": "https://tudelft.nl/en/innovation-impact/pioneering-tech/articles/first-railway-project-using-delft-developed-self-healing-concrete" },
      { "happened": "../2026-12", "kind": "inspection", "what": "The wall is inspected and samples are tested in the lab; the contractor is described as enthusiastic. Date not published.", "measurement": "no numbers published", "measured_by": "Heijmans, lab not named", "source": "https://tudelft.nl/en/innovation-impact/pioneering-tech/articles/first-railway-project-using-delft-developed-self-healing-concrete" },
      { "happened": "2024-07-19", "kind": "publication", "what": "MaterialDistrict article about the pilot.", "measurement": "", "measured_by": "", "source": "https://materialdistrict.com/article/the-first-project-using-self-healing-concrete-in-the-netherlands/" }
    ]
  },
  {
    "key": "a58-road",
    "passport": {
      "title": "Self-healing porous asphalt, motorway A58 near Vlissingen",
      "description": "A 400 m section of motorway A58 near Vlissingen (Netherlands), laid on 11 December 2010: porous asphalt PA 0/16 with steel wool at 4% of the bitumen volume, healed by induction heating. Cores from the section were tested at TU Delft. First induction heating on the road on 25 June 2014. The condition of the section after 2014 is not published.\n\nCollected from open publications. The authors have not checked this description.",
      "author": "Q. Liu, TU Delft; Heijmans-Breijn; Rijkswaterstaat (from their publications)",
      "organization": "Rijkswaterstaat, Heijmans, TU Delft",
      "domains": ["infrastructure"],
      "details": {},
      "type": "hardware",
      "level": "whole",
      "stage": "operation",
      "claims": [{
        "property": "recovery",
        "evidence": "experiment",
        "mechanism": "Steel wool in the wearing course (4% of the bitumen volume) is heated by induction; heating heals micro-cracks in the mortar between stones.",
        "effect": "Stiffness and fatigue life of the porous asphalt; against ravelling (stones coming loose).",
        "limits": "Heating is done from outside; 4% steel wool on the road instead of the lab optimum of 8%; at 24% stiffness heating restores it only partly; field heating results not published.",
        "feedback": "Inspections by experts and cores taken from the section and tested in the lab.",
        "proof": "Liu, PhD thesis TU Delft 2012, chapters 7.3–7.4: cores from the A58 section."
      }],
      "links": [
        { "title": "Q. Liu, Induction Healing of Porous Asphalt Concrete, PhD thesis, TU Delft, 2012", "url": "https://resolver.tudelft.nl/uuid:dea292f3-15ee-490a-a59c-5365df63bc16" },
        { "title": "Verkeerskunde: first self-healing asphalt heating in Vlissingen, 2014", "url": "https://www.verkeerskunde.nl/2014/06/26/primeur-self-healing-asfalt-in-vlissingen/" }
      ]
    },
    "log": [
      { "happened": "2010-12-11", "kind": "milestone", "what": "400 m of porous asphalt with 4% steel wool laid.", "measurement": "air about 8 °C", "measured_by": "Heijmans-Breijn", "source": "https://resolver.tudelft.nl/uuid:dea292f3-15ee-490a-a59c-5365df63bc16" },
      { "happened": "2010/2012", "kind": "inspection", "what": "After two cold winters experts found no damage, not even small cracks (thesis ch. 7.3).", "measurement": "no damage", "measured_by": "experts, not named", "source": "https://resolver.tudelft.nl/uuid:dea292f3-15ee-490a-a59c-5365df63bc16" },
      { "happened": "2011/2012", "kind": "test", "what": "Cores from the section tested for ravelling, strength, fatigue and healing (thesis ch. 7.4).", "measurement": "", "measured_by": "TU Delft", "source": "https://resolver.tudelft.nl/uuid:dea292f3-15ee-490a-a59c-5365df63bc16" },
      { "happened": "2013", "kind": "publication", "what": "Paper “how is it performing?” after three winters.", "measurement": "", "measured_by": "TU Delft", "source": "https://repository.tudelft.nl/file/File_432e86f1-fdee-4f17-b0e5-c099964b44a1" },
      { "happened": "2014-06-25", "kind": "healing", "what": "First induction heating on the road.", "measurement": "not published", "measured_by": "Heijmans", "source": "https://www.verkeerskunde.nl/2014/06/26/primeur-self-healing-asfalt-in-vlissingen/" },
      { "happened": "2016", "kind": "publication", "what": "Conference paper on extending service life by induction heating; we could not read its text.", "measurement": "", "measured_by": "", "source": "https://www.h-a-d.hr/pubfile.php?id=1069" }
    ]
  },
  {
    "key": "comppair-cassandra",
    "passport": {
      "title": "Self-healing composite panel with sensors and heaters (ESA Cassandra)",
      "description": "A demonstrator panel of the ESA project Cassandra (Composite Autonomous SenSing AnD RepAir): carbon-fibre composite with the CompPair HealTech healable resin, fibre-optic sensors in the fibres that locate damage, and 3D-printed aluminium grids that heat the damaged area to 100–140 °C so the resin flows into the damage. Samples from 2×10 to 40×40 cm, tested on the ground only. Recovered strength and thermal shock results are not published.\n\nCollected from open publications. The authors have not checked this description.",
      "author": "CompPair, CSEM, Com&Sens, ESA (from their publications)",
      "organization": "CompPair, CSEM, Com&Sens",
      "domains": ["aviation"],
      "details": {},
      "type": "hybrid",
      "level": "component",
      "stage": "experiment",
      "claims": [{
        "property": "recovery",
        "evidence": "experiment",
        "mechanism": "Fibre-optic sensors locate damage; built-in aluminium grids heat the area to 100–140 °C; the healable resin flows into the damage.",
        "effect": "Integrity of the composite after impact, scratch or delamination.",
        "limits": "Cannot heal fibres that are fully torn; ground tests only; recovered strength in numbers not published.",
        "feedback": "Its own fibre-optic sensor network finds the damage.",
        "proof": "ESA 2026: samples 2×10 to 40×40 cm; ESA video: three kinds of damage repaired at 100 °C in about one minute.",
        "role": "Panel aimed at a cryogenic fuel tank of a reusable launcher (not done)."
      }],
      "links": [
        { "title": "ESA: Self-repairing spacecraft could change future missions, 2026", "url": "https://www.esa.int/Enabling_Support/Space_Transportation/Future_space_transportation/Self-repairing_spacecraft_could_change_future_missions" },
        { "title": "ESA video: HealTech CS03 self-healing composite in action, 2026", "url": "https://www.esa.int/ESA_Multimedia/Videos/2026/06/HealTech_CS03_self-healing_composite_in_action" },
        { "title": "EPFL: Self-healing composites extend a product's lifespan, 2021", "url": "https://actu.epfl.ch/news/self-healing-composites-extend-a-product-s-lifes-4" }
      ]
    },
    "log": [
      { "happened": "2021-04-02", "kind": "publication", "what": "EPFL news: the material heals “up to 60 times” on one sample.", "measurement": "no protocol published", "measured_by": "not named", "source": "https://actu.epfl.ch/news/self-healing-composites-extend-a-product-s-lifes-4" },
      { "happened": "../2026-03", "kind": "test", "what": "Samples 2×10 to 40×40 cm: damage sensing, heating, self-repair, thermal shock.", "measurement": "no numbers published", "measured_by": "Cassandra partners", "source": "https://www.esa.int/Enabling_Support/Space_Transportation/Future_space_transportation/Self-repairing_spacecraft_could_change_future_missions" },
      { "happened": "2026-03-03", "kind": "publication", "what": "ESA announces Cassandra.", "measurement": "", "measured_by": "ESA", "source": "https://www.esa.int/Enabling_Support/Space_Transportation/Future_space_transportation/Self-repairing_spacecraft_could_change_future_missions" },
      { "happened": "2026-06-01", "kind": "test", "what": "Video: impact, scratch and delamination each repaired at 100 °C (separate ESA Discovery activity).", "measurement": "about 1 min", "measured_by": "CompPair", "source": "https://www.esa.int/ESA_Multimedia/Videos/2026/06/HealTech_CS03_self-healing_composite_in_action" }
    ]
  }
]
$objects$;
begin
  select id into account from auth.users where lower(email) = lower(index_email);
  if account is null then raise exception 'Index account % not found: register it on the portal first', index_email; end if;
  if not exists (select 1 from public.lt_admins where email = lower(index_email)) then
    raise exception 'Index account % is not in lt_admins', index_email;
  end if;
  for item in select value from jsonb_array_elements(objects) loop
    if exists (select 1 from public.lt_passports where data->>'title' = item->'passport'->>'title') then
      continue;
    end if;
    insert into public.lt_passports (owner, status, visibility, indexed, data)
    values (account, 'published', 'public', true, item->'passport')
    returning id into passport_id;
    insert into public.lt_versions (passport, version, status, visibility, updated, data)
    values (passport_id, 1, 'published', 'public', now(), item->'passport');
    for entry in select value from jsonb_array_elements(item->'log') loop
      insert into public.lt_log (passport, happened, kind, what, measurement, measured_by, source, author, author_name)
      values (passport_id, entry->>'happened', entry->>'kind', entry->>'what', entry->>'measurement', entry->>'measured_by',
        entry->>'source', account, 'Living Things');
    end loop;
  end loop;
end
$seed$;
