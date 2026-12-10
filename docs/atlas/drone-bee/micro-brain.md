# Drone bee — a small brain of its own

Object: the **drone bee**. Every drone bee carries its own micro-brain: it senses, decides and acts in flight
without a link to anyone. The DNA base is shared memory it reaches in the hive; the micro-brain is
the self it carries. Organs: **brain**, **nerves**, **senses**.

## 1. Living analogue

A bee flies, finds food, avoids obstacles and comes home on a brain smaller than a grain of rice.
- Counts of neurons in a honeybee brain range from about 613,000 to 960,000, by the studies tabulated in https://en.wikipedia.org/wiki/List_of_animals_by_number_of_neurons.
- For comparison, the female fruit-fly brain has 139,255 neurons, by the complete wiring map of it (https://en.wikipedia.org/wiki/List_of_animals_by_number_of_neurons).
- When its wings were damaged, a honeybee changed how it flew at once: no further improvement came over successive trips or the following 2 days (Dukas & Dukas 2011, https://psych.mcmaster.ca/dukas/Dukas%20&%20Dukas%202011.pdf).

What the bee teaches: a small brain is enough for a whole life — flight, work, danger, return — if it knows what
it is for. It decides on board; nothing is asked of a colony in mid-air.

**Where the analogy stops.** A bee's brain grows with the bee and learns all its life; a drone's micro-brain is
a chip with a fixed network, and what it learns must be written in (see the DNA base card). A bee's goals were set by evolution;
the drone bee's goals are written by us, and we say so.

## 2. Human work replaced

Today a person flies the drone or watches it, and people make the mistakes.
- In 200 annotated small-drone occurrence reports from NASA ASRS and the NTSB, judgment and decision-making errors appeared in 77.5% (https://www.mdpi.com/2504-446X/9/10/704).
- Performance and skill-based errors appeared in 61.5% of the same reports (https://www.mdpi.com/2504-446X/9/10/704).
- Ineffective supervision appeared in 63.0% (https://www.mdpi.com/2504-446X/9/10/704).

What the micro-brain replaces: the remote pilot's moment-to-moment decisions — slow down, go round, land now —
and the human error in them. The person keeps the purpose; the drone keeps the flying.

## 3. Property of the new object

Gene → cell → persona:
- **Gene** (brain): its ladder of goals, in order — hold in the air → do the work → spare itself → give its experience to the base.
- **Cell**: the micro-brain reads its senses many times a second and chooses one action on the ladder.
- **Persona**: a drone bee that knows what it wants and in what order — it will give up a job to stay in the air, and give up its own life only to bring its experience home.

## 4. What exists today

1. **A whole navigation brain on a 27-gram drone.** PULP-Dronet runs a deep network on board a 27 g CrazyFlie 2.0 nano-quadrotor, predicting the steering angle and the probability of collision; all processing takes 64 mW on average (Palossi et al., https://arxiv.org/abs/1805.01831).
2. It meets a 6 frames-per-second real-time limit and reaches 18 frames per second (https://arxiv.org/abs/1805.01831).
3. The chip is GAP8: an octa-core cluster of RISC-V cores plus a single-core fabric controller (https://arxiv.org/abs/1805.01831, https://arxiv.org/abs/2601.07476).
4. **Seeing people from the air, on board.** Pose estimation on a 27 g Crazyflie 2.1 reaches up to 135 frames per second within 86 mW (https://arxiv.org/abs/2103.10873).
5. **The board itself.** The AI-deck carries a QVGA camera, the GAP8 and off-chip memory of 8 MB (HyperDRAM) and 64 MB (Flash) (NanoCockpit, https://arxiv.org/abs/2601.07476).

What this gives the drone bee: a brain that is real, small and cheap in power — tens of milliwatts. What does not
exist yet is a brain that holds goals and its own body's state, and chooses between them.

## 5. What we invent

- The ladder of goals and the rule that a lower step always gives way to a higher one [INVENTED].
- The micro-brain also reads the body: its wear account, its wounds, its reserves [INVENTED].
- A drone bee decides by itself to stop work and go to the hive for food or healing [INVENTED].
- What it learned in its life is written into the DNA base at the hive, and a new drone's micro-brain starts from that base, not from zero [INVENTED: see the DNA base card].

## 6. Challenge to inventors

- A micro-brain that holds both flight and the body's state within 100 mW, on a drone under 50 g [OPEN].
- A way to write new goals or new skills into a flying drone's network without retraining it from scratch [OPEN].
- A test that shows a drone chose its own goal correctly — for example, abandoning a task to land before its battery limit — in at least 95% of cases [INVENTED: target].
