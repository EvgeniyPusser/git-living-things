# Index object — self-healing soft robotic hand, Vrije Universiteit Brussel (VUB), Belgium

> **Кратко (для Жени):** четвёртый чужой объект по рамке, первый робот. Мягкая рука из пяти пневматических пальцев,
> целиком из полимера, который сам сшивается обратно (связи Дильса — Альдера). Два поколения:
> 2017 — заживает при нагреве всей детали до 80–90 °C; 2020 — при комнатной температуре, без нагрева.
> Числа из статьи 2020 г.: разрез 12 мм поперёк пальца держит воздух через 30 секунд, вдоль — через 2 часа,
> в тонкой стенке — через 16 часов, палец, разрезанный пополам, работает как новый через 7 дней.
> Материал возвращает 50% прочности за сутки, 97% за 14 суток. Чего нет: датчиков (у авторов это «будущая работа»),
> проверки вне чистой лаборатории, данных о годах работы. Движение записано в новый девятый орган рамки «движение» (решение Жени 2026-12-08).

**Collected from open publications. The authors have not checked this description.**
No logos. Our own ideas are kept in a separate section and marked as ours.
It is removed at the first request of the owner. It becomes a passport only when the owner accepts it.

Sources, cited below by letter:
- [R] S. Terryn, E. Roels, J. Brancart, G. Van Assche, B. Vanderborght, "Room Temperature Self-Healing in Soft Pneumatic Robotics: Autonomous Self-Healing in a Diels-Alder Polymer Network", IEEE Robotics & Automation Magazine, 2020, https://doi.org/10.1109/MRA.2020.3024275 ; accepted manuscript read in full: https://biblio.vub.ac.be/vubirfiles/55871354/Soft_robotic_actuator_that_can_heals_on_room_temperature_revised_1.pdf
- [S] S. Terryn, J. Brancart, D. Lefeber, G. Van Assche, B. Vanderborght, "Self-healing soft pneumatic robots", Science Robotics, 2017, https://doi.org/10.1126/scirobotics.aan4268 (abstract only)
- [N] VUB news, "VUB scientist develops self-healing robots", 2020: https://www.vub.be/en/news/vub-scientist-develops-self-healing-robots (read through a summary, not verbatim)
- [C] CORDIS, project SHERO, grant 828818: https://cordis.europa.eu/project/id/828818/reporting

## 1. Level and links

- **Level:** object (a robotic hand).
- **Consists of:** five bending soft pneumatic actuators, the fingers (parts); each made entirely of the Diels-Alder polymer DPBM-FT5000-r0.5 (material) ([R]).
- **Is part of (aimed at, not done):** social soft robots that show emotions with hand gestures ([R]) → a robot (object) → a fleet of robots (network).
- **Earlier generation ([S], [N]):** a gripper, a hand and an artificial muscle that heal when heated.
- **Could go into our atlas:** our atlas has no robot yet [OPEN].

## 2. Status

- **Status:** Index.
- **Who is involved:** VUB Brussels (robotics group of Bram Vanderborght, polymer group of Guy Van Assche) ([R], [S]).
- **Project:** SHERO (Self-HEaling soft RObotics), H2020 FET, 1 June 2019 – 30 November 2022, EU contribution €2.95 million, coordinator VUB ([C]). Partners named by VUB: University of Cambridge, ESPCI Paris, Empa, SupraPolix ([N]).
- CORDIS mentions "a first spin-off" of SHERO without naming a company ([C]).
- **Possible owners of a passport:** VUB (the SHERO team). Not contacted.

## 3. What is known

- **Heat generation ([S], [R]):** damage heals after heating the whole actuator to 80–90 °C; after cooling, the material needs up to 24 h to recover its actuator properties ([R]). VUB news: at 80 °C "after forty minutes the fracture is closed", full recovery after about one night ([N]).
- **Room-temperature generation ([R]):** the same chemistry with a looser network heals at 25 °C without any stimulus.
- **The finger:** bending soft pneumatic actuator; bottom sheet 3.5 mm thick, because the soft material would otherwise sag under its own weight ([R]).
- **The hand:** five such fingers, controlled separately; feedforward control without sensors ([R]).
- **Damage tested on the hand:** clean scalpel cuts through the membranes, in four places ([R]).

Not found in open sources [OPEN]: use outside the lab; behaviour with dirty cuts; repeated healing on the hand itself; final SHERO results with sensors.

## 4. Genes (new address: organ / kind / number)

No old addresses: written in the new scheme from the start. Level measured: material (strips 5.5 mm wide, 2–2.5 mm thick), part (one finger), object (the hand).

| Address | Gene | Value | Level measured | Source | Proof |
|---|---|---|---|---|---|
| Body and skeleton / body / 1 | Soft material: stiffness (Young's modulus) | 0.12 MPa | material | [R] | experiment |
| Body and skeleton / body / 2 | Breaks at strain / stress | 245% / 0.1 MPa | material | [R] | experiment |
| Movement / behaviour / 1 | Finger bends when its air chambers are pressurised; the bend depends on which way gravity pulls | — | part | [R] | experiment |
| Movement / behaviour / 2 | Five fingers driven one by one, open-loop (feedforward), no sensors | 5 fingers | object | [R] | experiment |
| Healing / behaviour / 1 | Cut pressed together within seconds holds again (instant adhesion) | 3 s pressing | material | [R] | experiment |
| Healing / behaviour / 2 | Strength back at 25 °C after 1, 3, 7, 14 days | 50%, 62%, 91%, 97% | material | [R] | experiment |
| Healing / behaviour / 3 | 12 mm cut across the bottom sheet: airtight again | 30 s | part | [R] | experiment |
| Healing / behaviour / 4 | Same cut along the finger | 2 h | part | [R] | experiment |
| Healing / behaviour / 5 | Cut in the thin top membrane | 16 h | part | [R] | experiment |
| Healing / behaviour / 6 | Finger cut completely in two: bending curve as before damage | 7 days | part | [R] | experiment |
| Healing / limit / 1 | Cut faces must be rejoined soon: reactive groups left after 1 h, 12 h, 24 h | 84%, 23%, 10% | material | [R] | model |
| Healing / limit / 2 | Second and third healing of the same strip recover less than the first | lower, numbers in a figure | material | [R] | experiment |
| Healing / failure / 1 | Surfaces touching for weeks or months may grow together and change or break the finger | — | part | [R] | authors' expectation, not tested |
| Healing / behaviour / 7 | Heat generation: heal at 80–90 °C, then up to 24 h to recover properties | 80–90 °C | part | [R], [S] | experiment |
| Senses / body / 1 | Sensors in the finger | none; "future work" | part | [R] | — |

**Blindness:** dirt in the cut (only clean blades, clean lab); fatigue over many cycles of use; months of work; temperature below 25 °C ("slightly longer", no numbers); repeated healing of the hand itself.

## 5. Life log

| Date | Event | What exactly | Measurement | Who measured | Source |
|---|---|---|---|---|---|
| 2017 | publication | heat-healing soft gripper, hand and muscle | — | VUB | [S] |
| 2019-06-01 | project start | SHERO begins, €2.95 million EU | — | — | [C] |
| [OPEN] – 2020 | tests | room-temperature hand: four kinds of cut healed | 30 s, 2 h, 16 h, 7 days | VUB | [R] |
| 2020 | publication | room-temperature healing paper | — | VUB | [R] |
| 2022-11-30 | project end | SHERO closed; periodic report, not final results | — | — | [C] |
| [OPEN] | today | where the hand is, whether it has worked since | — | — | — |

## 6. Healing measure

| Field | Value |
|---|---|
| Damage | cut through the membrane; complete cut of a finger |
| Size | 12 mm cuts; a whole finger cut in two (part) |
| Trigger | none: contact of the cut faces at 25 °C (2020); heating to 80–90 °C (2017) |
| Conditions | clean blade, clean lab, faces rejoined at once by hand |
| Time | 30 s to 7 days, depending on where the cut is and how much it is stretched in use (part) |
| Repeats | three cycles on material strips, each recovers less ([R]); on the hand [OPEN] |
| Recovery | material 97% of strength in 14 days; finger: bending curve as before damage |
| Proof | lab, material and part |

## 7. Our ideas about this object (Living Things, not the authors)

- **Movement is its own organ.** For robots movement is the main function, so the frame now has a ninth organ "movement" (Jenia's decision, 2026-12-08). The finger bending and the five-finger control are written there.
- **The healing time depends on the place of the cut, 30 s to 16 h for the same 12 mm.** That is the same lesson as A58 (heal by zones of damage) and a strong argument for a life log: where it was damaged matters as much as how much [INVENTED: our reading].
- **It heals without senses, and the authors write that sensors are the next step.** The robot does not know it was cut. A passport with damage records is what it lacks [INVENTED: our reading].
- **Heat vs room temperature is a choice of control:** with heat the robot decides when to heal; at room temperature healing starts by itself but must happen at once ([R]). Our F-01 wall has the same choice [INVENTED: our comparison].
- Questions we would ask the owners [OPEN]: SHERO final results with sensors; repeated healing on the hand; dirty cuts; whether they would want a life passport.

Note: [R] read in full from the accepted manuscript; [N] only through a summary; [S] only the abstract. Not yet checked by the reviewer.
