# Index object — self-healing porous asphalt, motorway A58 near Vlissingen (Netherlands)

> **Кратко (для Жени):** второй чужой объект по рамке. Участок 400 м автострады A58, уложен 11 декабря 2010 г.:
> пористый асфальт со стальной ватой (4%), который лечат индукционным нагревом до 85 °C. Первый прогрев на дороге —
> 25 июня 2014 г. Данных о нём гораздо больше, чем о стене Basilisk: диссертация Лю (TU Delft, 2012) с кернами
> с самого участка. Главное число для заживления: керн, потерявший 76% жёсткости, после прогрева прожил ещё
> на 44,8% дольше исходного. Чего нет: состояния дороги после 2014 г. и данных первого прогрева.
> Геном A58 у нас уже есть (около 200 генов, living-things-genome/roads/a58); здесь 14 главных переведены на
> новые адреса, старые номера сохранены.

**Collected from open publications. The authors have not checked this description.**
No logos. Our own ideas and our simulation are kept in a separate section and marked as ours.
It is removed at the first request of the owner. It becomes a passport only when the owner accepts it.

Main source, cited below as [L]: Q. Liu, Induction Healing of Porous Asphalt Concrete, PhD thesis, TU Delft, 2012 (https://resolver.tudelft.nl/uuid:dea292f3-15ee-490a-a59c-5365df63bc16).

## 1. Level and links

- **Level:** object (a road section).
- **Consists of:** wearing course of porous asphalt PA 0/16 with steel wool (part), dense asphalt below, unbound base (parts); steel wool and bitumen (materials).
- **Is part of:** motorway A58 → the Dutch road network (level: network).
- **Could go into our atlas:** there is no road in our atlas yet. By organ it compares directly with wall F-01: both are bodies that can heal a crack, and neither has its own nervous system that decides when [INVENTED: our comparison].

## 2. Status

- **Status:** Index.
- **Who is involved:** contractor Heijmans-Breijn, client and funder Rijkswaterstaat, research TU Delft ([L], chapter 7.3; https://resolver.tudelft.nl/uuid:dea292f3-15ee-490a-a59c-5365df63bc16).
- **Possible owners of a passport:** Rijkswaterstaat, Heijmans, TU Delft (Erik Schlangen's group). Not contacted about this description.

## 3. What is known

- **The section:** 400 m on the A58 near Vlissingen, laid on 11 December 2010 at about 8 °C ([L], chapter 7.3; https://resolver.tudelft.nl/uuid:dea292f3-15ee-490a-a59c-5365df63bc16).
- **The mix:** porous asphalt PA 0/16, bitumen 5.2%, steel wool type 00 at 4% of the bitumen volume ([L], table 7.2; https://resolver.tudelft.nl/uuid:dea292f3-15ee-490a-a59c-5365df63bc16).
- The lab optimum was 8%, but above 4% the wool formed balls in the plant, so 4% went on the road ([L], chapter 7.1; https://resolver.tudelft.nl/uuid:dea292f3-15ee-490a-a59c-5365df63bc16).
- **Ordinary porous asphalt** ends its life by ravelling: stones come loose (https://www.rijkswaterstaat.nl/wegen/wegbeheer/aanleg-wegen/zoab).
- **First heating on the road:** 25 June 2014 (https://www.verkeerskunde.nl/2014/06/26/primeur-self-healing-asfalt-in-vlissingen/).

Not found in open sources [OPEN]: the condition of the section after 2014; measurements from the field heating; whether the section is still in place.

## 4. Genes (new address: organ / kind / number)

Old address = the gene number in our A58 genome (`living-things-genome/roads/a58/genes_db.py`). Level measured: section, field cores (taken from the section), or lab (beams and samples made in the lab).

| Address | Old | Gene | Value | Level measured | Source |
|---|---|---|---|---|---|
| Body and skeleton / body / 1 | 4.11 | Steel wool in the wearing course | 4% of bitumen volume | section | [L] table 7.2 |
| Body and skeleton / body / 2 | 4F.1–4F.2 | Ravelling test (Cantabro), mass loss: plain → with steel, fresh | 34.7% → 23.6% | field cores | [L] ch. 7.4.2 |
| Body and skeleton / limit / 1 | 4.12 | More than 4% steel forms balls in the plant | 4% | plant | [L] ch. 7.1 |
| Body and skeleton / failure / 1 | 12.1 | End of life of porous asphalt is ravelling | — | network | RWS page ZOAB |
| Body and skeleton / behaviour / 1 | 13.1 | 240 h at 85 °C in the lab ages bitumen like about 5 years on the road | 5 years | lab | [L] ch. 7.4.2 |
| Healing / behaviour / 1 | 11H.1 | Best healing temperature | 85 °C | lab | [L] ch. 6.5.3 |
| Healing / behaviour / 2 | 11H.4 | Stiffness down to 85%: recovers by itself in 4 h, no heating needed | 85% | field cores | [L] ch. 7.4.8 |
| Healing / behaviour / 3 | 11H.5 | Stiffness down to 54%: heating restores it fully | 54% | field cores | [L] ch. 7.4.8 |
| Healing / limit / 1 | 11H.6 | Stiffness down to 24%: heating restores it only partly ("too late") | 24% | field cores | [L] ch. 7.4.8 |
| Healing / behaviour / 4 | 11H.10 | A core loaded to 24% stiffness lived 44.8% longer than its original fatigue life after heating | +44.8% | field cores | [L] ch. 7.4.9 |
| Healing / behaviour / 5 | 11H.15 | Four cycles of load, heating and rest: fatigue life 2.9 times longer | ×2.9 | lab | [L] ch. 6.5.6 |
| Healing / limit / 2 | 11C.6 | Healing goes on only in the first hour after heating, while the surface is warm | 1 h | model of the section | [L] ch. 7.5.3 |
| Healing / limit / 3 | 11.6 | Heating one spot from 20 to 85 °C takes 190 s with the 2012 machine: "not very practical" | 190 s | field cores | [L] ch. 7.4.1 |
| Senses / body / 1 | 10.1 | Permanent crack sensors on the section | none described | section | [L] ch. 7 |

The full source for every [L] line is https://resolver.tudelft.nl/uuid:dea292f3-15ee-490a-a59c-5365df63bc16. RWS page ZOAB: https://www.rijkswaterstaat.nl/wegen/wegbeheer/aanleg-wegen/zoab.

**Blindness (what was not measured or not published):** traffic load per lane; inspections after 2013; salt and frost by year; how much a lab "damage" means in ravelling on the road; the condition of the section today.

## 5. Life log

| Date | Event | What exactly | Measurement | Who measured | Source |
|---|---|---|---|---|---|
| 2010-12-11 | laying | 400 m of porous asphalt with 4% steel wool | air about 8 °C | Heijmans-Breijn | [L] ch. 7.3, https://resolver.tudelft.nl/uuid:dea292f3-15ee-490a-a59c-5365df63bc16 |
| 2010–2012 | inspection | after two cold winters experts found no damage, not even small cracks | no damage | experts, not named | [L] ch. 7.3, https://resolver.tudelft.nl/uuid:dea292f3-15ee-490a-a59c-5365df63bc16 |
| 2011–2012 | cores | cores from the section tested for ravelling, strength, fatigue and healing | see genes | TU Delft | [L] ch. 7.4, https://resolver.tudelft.nl/uuid:dea292f3-15ee-490a-a59c-5365df63bc16 |
| 2013 | paper | "how is it performing?" after three winters | — | TU Delft | https://repository.tudelft.nl/file/File_432e86f1-fdee-4f17-b0e5-c099964b44a1 |
| 2014-06-25 | healing | first induction heating on the road | not published | Heijmans | https://www.verkeerskunde.nl/2014/06/26/primeur-self-healing-asfalt-in-vlissingen/ |
| 2016 | paper | conference paper on extending service life by induction heating; we could not read its text | [OPEN] | — | https://www.h-a-d.hr/pubfile.php?id=1069 |
| [OPEN] | today | condition of the section | [OPEN] | — | — |

## 6. Healing measure

| Field | Value |
|---|---|
| Damage | micro-cracks in the mortar between stones, measured as loss of stiffness |
| Size | heals fully at 54% stiffness left; only partly at 24% (field cores) |
| Trigger | induction heating to 85 °C; below about 15% loss it heals by itself in 4 h |
| Conditions | rest before heating; healing only in the first hour; a calm, warm day is best |
| Time | 190 s per spot with the 2012 machine; a newer device heats at 2.5 °C/s, about 26 s ([L] ch. 7.4.1) |
| Repeats | 4 cycles in the lab, life ×2.9; reheating does not lower healing ([L] summary) |
| Recovery | +44.8% of original fatigue life from 24% stiffness (field core) |
| Proof | field cores and lab; field heating in 2014 without published numbers |

## 7. Our ideas about this object (Living Things, not the authors)

- **Our simulation exists:** `living-things-genome/roads/a58` runs several fates of the section, from "never heat" to "heat by calendar" to "heat when sensors say so". Its speeds and thresholds are partly chosen by us, because the sources do not give them. It is our model, not the authors' result [INVENTED].
- **What the road lacks is a nervous system:** it can heal, but a person decides by calendar when to heat. Crack sensors, a record and the decision "heat now" are exactly what Living Things proposes [INVENTED: our reading].
- **The healing zones are a ready rule for that decision:** do not heat above 85% stiffness, heat around 54%, and below 24% it is too late [INVENTED: our rule built from [L] ch. 7.4.8].
- Questions we would ask the owners [OPEN]: what happened after the 2014 heating; whether the section is still there; whether they would want a life passport.

Note: the sources come from our earlier study of A58 (living-things-genome/roads/a58/STUDY_A58.md) and search results, and have not yet been checked by the reviewer.
