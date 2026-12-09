# Graph of an urban territory · v0.1

A local conceptual prototype: `urban-graph.html`. The link is added to the navigation and to the first screen of
the platform. Nothing is published and nothing is written to Supabase.

## The picture

Six composite vertices stand for the capabilities of a territory. Their `members` point into one shared registry
of objects: a tree or a pump is not copied when it takes part in several capabilities. `relations` holds directed,
typed links between objects; `capabilityRelations` holds the dependencies between functions. Belonging to a place
and taking part in a function are two different things.

The boundary of the model includes the external network and repair. The real internal graph of a single house is
not implemented yet: the building elements that are sketched in are labelled as the next level down. The composite
indicator is for now a set of criteria, with no arbitrary overall score.

## Scenarios and data

12 hectares, 8 buildings, 1,200 residents and an 80 m³ tank are assumed starting figures. There are no
measurements, no geo-referencing and no claims about any real territory. Scenario states are set by hand in
`states`; this is not a solver over a causal graph. Objects a scenario does not touch are shown as design
assumptions, not as verified sound.

Rain illustrates how drainage, routes and repair hang together; a loss of power shows the pump and the lighting
depending on it; heat shows soil and trees taking part in several functions at once. Trustworthy quantities will
need physical models and data.

The JSON export carries the full structure, every scenario rule, the chosen scenario, the empty observations and
the history. It is a portable sketch of the picture for Cloud DNA, not a connection to cloud storage.

## What comes next

1. Choose a real territory and set its boundaries, objects and sources of fact.
2. Open one building into a graph of its own, with the same permanent identifiers.
3. Give the dependencies AND/OR, conditions, delays and units.
4. Bring in observations separately from design parameters and scenario hypotheses.
5. Check quantitative scenarios against calibrated models.

Related research context: https://tcode.net.technion.ac.il/research/sustainable-urban-landscapes-computer-aided-sustainability-evaluation-for-landscape-design/ .
The scheme presented here was developed for the Living Things discussion; it reproduces neither data nor software
code from the Technion.
