---
title: Travel Planner
summary: An interactive trip planner that puts a day-by-day itinerary, mapped routes, and expenses in one place.
status: Earlier work
order: 4
accent: amber
technologies: [JavaScript, Supabase, Mapbox, Netlify Functions]
source: https://github.com/Oapatel2303/travel-planner
demo: https://opaz-travelplanner.netlify.app/
---

## Learning by planning a trip

Travel Planner was my first full front-end project. I wanted to learn how to keep a JavaScript interface in sync with its data. Itineraries made that problem tangible. If I moved a stop from one day to the next, the schedule and route both needed to make sense.

## Moving stops between days

I used SortableJS for drag-and-drop scheduling. The planner reads the new order back into the trip data, tracks spending, and plots stops with Mapbox. Supabase handles accounts and stored trips, including trips shared with collaborators.

## Previewing a route

For a street-level preview, the planner samples points along a route and uses Mapillary imagery where it’s available. A Canvas player presents the sequence. I used the ordered coordinates of stops as a cache key so a change to a trip’s notes doesn’t have to invalidate the route preview.

## Working with external services

Netlify Functions handle requests for features including AI-assisted itinerary analysis and flight status lookups. Those features depend on external services and their coverage. I’ve stopped active maintenance, so availability can vary even when the planner itself loads.
