# Patterns of living objects — v1

First pass, 9 December 2026. Four objects from the Index and our own wall F-01.
Design: `docs/superpowers/specs/2026-12-09-patterns-list-design.md`

## Why this list exists

Three times we answered the question "what sections does a genome have" and three times we got sections of a
**device**: the nine sections of a building project, the seven sections of a germ, the nine organs of a body.
None of them says what the object **solves**. So the genes of a road (a mix with steel wool, heating to 85 °C)
cannot be compared with a wall of concrete: the wall has neither wool nor heating.

Here a section is a **task**. Under the task stand the solutions, one line per object, from any industry.
That is what makes them comparable.

Two models: Christopher Alexander, *A Pattern Language* (253 patterns, 1977), and Jamie Davies, Lydia Glykofrydis
and Alistair Younger, "A pattern language for synthetic morphogenesis" (82 rows built out of 63 papers,
Frontiers in Cell and Developmental Biology, 10.3389/fcell.2026.1953278).

## How a solution is written

Six fields, every one of them filled:

| Field | What goes in it |
|---|---|
| **skill** | what the object does, in one line |
| **threshold** | the number at which it happens; `[OPEN]` if it is not published |
| **who decides** | who or what starts the action: a lab, a contractor, a road service, water, the material itself |
| **proof** | experiment / in service / model / author's word / invented |
| **organ** | one of the nine organs, `docs/object-frame.md` §3 — the address of the solution |
| **source** | the passport field, or our file plus the publication |

**"Who decides" always holds a fact.** Today, in every one of these four objects, a person decides, and that is how
the industry works — not a defect of the object. The words "no", "cannot", "missing", "lacks" are not used in this
document. Where a publication does not say who decides, the field is `[OPEN]`.

`[OPEN]` — not in the publications. `[INVENTED]` — our own idea, nothing built and nothing measured.

**The table is honest in both directions.** In the four Index objects the solution is proved and a person decides.
In our F-01 the object decides for itself — and every line of it is invented. Neither column is the better one.

Objects: **VUB** — the soft robotic hand (Brussels), **BAS** — the Basilisk wall in Rijen,
**A58** — the self-healing asphalt road, **ESA** — the CompPair Cassandra panel.
**F-01** is our own facade panel for house H-01: nothing built, nothing measured, four cards of targets.
Full records: `docs/index/vub-soft-hand.md`, `basilisk-rijen.md`, `a58-road.md`, `comppair-cassandra.md`,
`docs/atlas/wall-f01/*.md`.

---

## 1. NOTICE THE DAMAGE

Four objects and F-01. Before anything heals, something has to find the damage and say where it is.

| Object | Skill | Threshold | Who decides | Proof | Organ | Source |
|---|---|---|---|---|---|---|
| ESA | Optical fibre sensors woven into the fibres locate the damage | number of sensors not published | the sensors locate it; who acts on them is `[OPEN]` | experiment | senses | index/comppair §3, §4 [E] |
| A58 | Cores drilled out of the section, plus inspection by specialists; no permanent sensors in the section are described | loss of stiffness, in % | the road service and TU Delft, from inspection | experiment (cores) + in service | senses | index/a58 §4 gene Senses/body/1, [L] ch. 7 |
| BAS | Inspection of the wall and testing of samples in the lab | numbers not published | the contractor (Heijmans), from inspection | author's word | senses | index/basilisk §5 |
| VUB | A person finds the damage: the hand is driven open-loop, and feedback is listed by the authors as future work | — | the lab, at inspection | experiment | senses | index/vub §4 Senses/body/1, [R] |
| **F-01** | A strain chip every 0.25 m² of panel finds an opening crack; wear chips measure surface thickness and gloss; humidity chips find a damp spot | crack within 1 h; damp spot within 6 h | the panel's own node, from its chips | invented | senses | atlas/wall-f01 self-healing §5, self-repainting §5, living-surface §5 `[INVENTED]` |

Not in the publications: for ESA, whether anything acts on the sensors automatically; for BAS, the inspection numbers.

## 2. CLOSE THE CRACK

Four objects and F-01. The same task, five different pieces of hardware.

| Object | Skill | Threshold | Who decides | Proof | Organ | Source |
|---|---|---|---|---|---|---|
| VUB | Diels–Alder bonds re-form; cut faces pressed together hold again | 25 °C, pressed 3 s; holds air after 30 s (across), 2 h (along), 16 h (thin wall), 7 days (finger cut in half) | starts by itself on contact | experiment | immunity and healing | index/vub §4 Healing/behaviour/1–6 [R] |
| BAS | Bacteria wake up in water and close the crack with limestone | in the lab, cracks up to 0.46 mm in 100 days under water; in the wall itself `[OPEN]` | water | experiment (material); author's word for the wall | immunity and healing | index/basilisk §4 Healing/behaviour/1–2 |
| A58 | Induction heating melts the bitumen and the microcracks close | 85 °C is the best temperature | a person: the road service brings the machine | experiment (cores and lab) | immunity and healing | index/a58 §4 Healing/behaviour/1 [L] ch. 6.5.3 |
| ESA | Heat makes the healing resin flow into the damage | 100–140 °C in the panel; 100 °C for about 1 min on samples | `[OPEN]` | experiment | immunity and healing | index/comppair §4 Healing/behaviour/1–2 [E], [V] |
| **F-01** | Healing mineral is delivered to the crack through vessels in the drained cavity and seals it, then fills it | seal a crack up to 2 mm within 24 h, fill within 7 days | the panel itself, from the chip that found the crack | invented | immunity and healing | atlas/wall-f01 self-healing §5, §6 `[INVENTED]` |

## 3. BRING ENERGY TO THE DAMAGE

Four objects and F-01. Two of them need no energy at all, and that is the cheapest solution in the list.
F-01 answers this task with material rather than energy, which may mean the task is really "bring what the repair
needs to the damage".

| Object | Skill | Threshold | Who decides | Proof | Organ | Source |
|---|---|---|---|---|---|---|
| ESA | Aluminium grids printed inside the part heat the damaged place | 100–140 °C | `[OPEN]` | experiment | blood and metabolism | index/comppair §4 Blood and metabolism/body/1 [E] |
| A58 | Steel wool makes the layer conductive; an induction machine heats it from outside | 190 s per spot with the 2012 machine; the new device 2.5 °C/s, about 26 s | the road service | experiment | blood and metabolism | index/a58 §4, §6, [L] ch. 7.4.1 |
| VUB | 2017 generation: heat the whole part | 80–90 °C, then up to 24 h for the properties to return | a person | experiment | blood and metabolism | index/vub §3, §4 Healing/behaviour/7 [R], [S] |
| VUB, BAS | No energy needed: healing runs at 25 °C (VUB 2020) or on water (BAS) | 25 °C; water | the surroundings | experiment (VUB); experiment on the material (BAS) | blood and metabolism | index/vub §3 [R]; index/basilisk §6 |
| **F-01** | No heat is brought: what travels to the damage is material, not energy — healing mineral from the house substrate through supply and return vessels, worn material flushed back | about 0.2 kg of healing mineral per m² per year | the panel draws it; the substrate limits it | invented | blood and metabolism | atlas/wall-f01 self-healing §5 `[INVENTED]` |

## 4. DECIDE WHEN TO HEAL

Four objects and F-01. This is the task where the whole list is clearest: the rule can be known and a person still
decides. F-01 is the only line in this document where the object decides — and it is the only invented one.

| Object | Skill | Threshold | Who decides | Proof | Organ | Source |
|---|---|---|---|---|---|---|
| A58 | The thresholds on residual stiffness are known: at 85% it heals by itself in 4 h, at 54% heating restores it fully, at 24% it is already late | 85% / 54% / 24% | a person, by the calendar | experiment (cores) | brain | index/a58 §4 Healing/behaviour/2–3, Healing/limit/1 [L] ch. 7.4.8 |
| ESA | The sensors locate the damage; whether anything decides automatically is not described | — | `[OPEN]` | — | brain | index/comppair §4 note |
| VUB | Nothing has to decide: at 25 °C healing starts as soon as the cut faces touch | pressed 3 s | the material | experiment | brain | index/vub §4 Healing/behaviour/1 [R] |
| BAS | Nothing has to decide: water opens the crack and the same water wakes the bacteria | water | the surroundings | experiment (material) | brain | index/basilisk §6 |
| **F-01** | The panel decides for itself: the chip finds the crack, the node starts the repair, and if one spot fails 3 times in a year the wall reports to the house for capital repair instead of healing again | 3 failed repairs in one year | the panel's own node | invented | brain | atlas/wall-f01 self-healing §5 `[INVENTED]` |

## 5. HEAL IN TIME

Four objects and F-01. The limit past which healing no longer helps. Every object has one, and all of them are numbers.

| Object | Skill | Threshold | Who decides | Proof | Organ | Source |
|---|---|---|---|---|---|---|
| A58 | Below 24% residual stiffness heating restores only part of it; healing runs only in the first hour after heating | 24%; 1 h | a person | experiment (cores) + model of the section | immunity and healing | index/a58 §4 Healing/limit/1–2 [L] ch. 7.4.8, 7.5.3 |
| VUB | The cut faces have to be joined soon: the share of active groups falls | 84% after 1 h, 23% after 12 h, 10% after 24 h | a person | model | immunity and healing | index/vub §4 Healing/limit/1 [R] |
| BAS | Unprotected bacteria live in concrete only 1–7 days, so they need a shell; in the lab cracks up to 0.46 mm close | 1–7 days; 0.46 mm | the maker of the mix | experiment | immunity and healing | index/basilisk §4 Healing/limit/1 |
| ESA | Fully broken fibres do not heal | — | — | author's word | immunity and healing | index/comppair §4 Healing/limit/1 [P] |
| **F-01** | The seal has to be closed before the next rain; past 24 h water is already inside the cavity | 24 h to seal; 2 mm crack width | the panel's own node | invented | immunity and healing | atlas/wall-f01 self-healing §5, §6 `[INVENTED]` |

## 6. HEAL MORE THAN ONCE

Three objects with an answer, one `[OPEN]`, plus F-01. A thing that heals once is a repair. A living object heals again.

| Object | Skill | Threshold | Who decides | Proof | Organ | Source |
|---|---|---|---|---|---|---|
| A58 | Four cycles of load — heating — rest: the fatigue life lasts 2.9 times longer, and repeated heating does not weaken the healing | ×2.9 over 4 cycles | a person | experiment (lab) | immunity and healing | index/a58 §4 Healing/behaviour/5, §6 [L] ch. 6.5.6 |
| VUB | The second and third healing of the same sample return less than the first | numbers only on the figure | the material | experiment | immunity and healing | index/vub §4 Healing/limit/2 [R] |
| ESA | One sample heals "up to 60 times" | up to 60; the company's word, the test not described | — | author's word | immunity and healing | index/comppair §4 Healing/behaviour/3 [P] |
| BAS | `[OPEN]` | `[OPEN]` | — | — | immunity and healing | index/basilisk §6 Repeats |
| **F-01** | Because the material is delivered and not stored inside, one spot can heal again and again; the limit is the substrate supply, not the wall | at least 50 times in 50 years | the panel's own node | invented | immunity and healing | atlas/wall-f01 self-healing §5, §6 `[INVENTED]` |

## 7. PROVE IT HEALED

Two objects with numbers, two `[OPEN]`, and F-01 open as well. The emptiest task in the list, ours included.

| Object | Skill | Threshold | Who decides | Proof | Organ | Source |
|---|---|---|---|---|---|---|
| A58 | Cores taken from the section were tested for ravelling, strength and fatigue: a core at 24% stiffness outlived its original life by 44.8%; mass loss 34.7% → 23.6% | +44.8%; 34.7 → 23.6% | TU Delft | experiment (cores) | memory and genes | index/a58 §4 Healing/behaviour/4, Body/body/2 [L] ch. 7.4.2, 7.4.9 |
| VUB | The strength of the material comes back: 50% in a day, 62% in 3, 91% in 7, 97% in 14; a finger that was cut bends as it did before | 50/62/91/97% | VUB | experiment | memory and genes | index/vub §4 Healing/behaviour/2, 6 [R] |
| ESA | "The same properties as new" — the company's word, no numbers | `[OPEN]` | — | author's word | memory and genes | index/comppair §6 Recovery [P] |
| BAS | How much strength and water-tightness come back is not published | `[OPEN]` | — | — | memory and genes | index/basilisk §4 Blindness |
| **F-01** | The target is 90% of strength back within 90 days. What measures the recovered strength in the wall itself is not written in our cards | 90% in 90 days; the measurement `[OPEN]` | `[OPEN]` on our side too | invented | memory and genes | atlas/wall-f01 self-healing §5 `[INVENTED]` |

## 8. MAKE WHAT CAN BE MANUFACTURED

Two objects and F-01. The lab optimum and the factory optimum are different numbers, and the object gets the
factory one. F-01 has never been in front of a plant at all.

| Object | Skill | Threshold | Who decides | Proof | Organ | Source |
|---|---|---|---|---|---|---|
| A58 | The lab optimum for steel wool is 8%, but above 4% the wool clumps in the plant, so 4% went into the road | 4% instead of 8% | the plant and the contractor | experiment (plant) | body and skeleton | index/a58 §3, §4 Body/limit/1 [L] ch. 7.1 |
| VUB | The bottom sheet of the finger is made 3.5 mm thick, or the soft material sags under its own weight | 3.5 mm | the lab | experiment | body and skeleton | index/vub §3 [R] |
| **F-01** | Nothing is manufactured yet. The targets are a panel costing no more than 1.5× an ordinary one and a cavity vessel network that survives 20,000 switches; no plant has been asked whether it can print one | 1.5× price; 20,000 switches | the plant — and no plant has been asked | invented | body and skeleton | atlas/wall-f01 self-healing §6, adaptive-properties §6 `[INVENTED]` |

---

## One object only — not a pattern yet

A task with a single object under it is a special case, not a pattern. These wait for a second object.

| Task | Object | Solution | Source |
|---|---|---|---|
| SAVE MATERIAL IF IT HEALS | BAS | 35% less horizontal reinforcement, because the cracks are meant to heal (the source claims nearly half in general; 35% in this wall) | index/basilisk §3, §4 Body/body/1 |
| SURVIVE THERMAL SHOCK | ESA | Thermal shock tests under cryogenic tank conditions were run; the numbers are not published `[OPEN]` | index/comppair §4 Body/behaviour/1 [E] |
| MOVE | VUB | The finger bends under air pressure; five fingers are driven one by one, open-loop | index/vub §4 Movement/behaviour/1–2 [R] |
| RENEW THE SURFACE | F-01 | The outer layer is regrown from behind at about 10 µm a year — what UV and rain take off — and the worn film is washed back to the substrate `[INVENTED]` | atlas/wall-f01 self-repainting §5 |
| HOLD THE AIR STEADY | F-01 | The wall buffers moisture at 3 g/(m²·%RH) and keeps a room inside 40–60% for 90% of the year, with pores that open and close `[INVENTED]` | atlas/wall-f01 living-surface §5 |
| CHANGE THE PROPERTY WHEN THE SEASON CHANGES | F-01 | Thermal resistance moves between 0.5 and 5 m²K/W within 2 h, like fur `[INVENTED]` | atlas/wall-f01 adaptive-properties §5 |
| STOP HEALING AND ASK FOR REPAIR | F-01 | After 3 failed repairs of one spot in a year the wall reports itself for capital repair `[INVENTED]` | atlas/wall-f01 self-healing §5 |

## What the first pass shows

- Eight tasks. Six of them hold all four Index objects, and F-01 stands in all eight. That is the answer to whether
  such a list holds together at all.
- Every solution is one piece of hardware with one skill and one threshold. None of the four objects has a second
  layer — nothing in them coordinates several parts toward a result. That is the state of the field, not a verdict
  on these four. F-01 is written with that second layer in it, and that is exactly the part nobody has built.
- "Who decides" is a fact in every row but the ESA panel's, where the publications are silent.
- Task 7, PROVE IT HEALED, is the emptiest: numbers only from A58 and VUB, and nothing on our side either — our
  cards say 90% of strength in 90 days but never say what measures it. That is where a test is worth paying for.
- Four tasks come in with F-01 and have no second object yet: renew the surface, hold the air steady, change the
  property with the season, stop healing and ask for repair. They are at the bottom of this page, waiting for one.
