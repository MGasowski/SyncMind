-- Run this in Supabase SQL Editor to seed inspection templates
INSERT INTO inspection_templates (name, description, category, checklist_items) VALUES
('Building Safety', 'General building safety inspection', 'building', '[
  {"id":"bs-01","label":"Structural integrity of walls and ceilings","category":"Structure","description":"Check for cracks, water damage, or bowing"},
  {"id":"bs-02","label":"Handrails secure on all stairways","category":"Structure","description":"Test stability, check mounting"},
  {"id":"bs-03","label":"Emergency exits clearly marked and unobstructed","category":"Egress","description":"Verify signage and clear path"},
  {"id":"bs-04","label":"Floor surfaces in good condition","category":"Structure","description":"Check for trip hazards, loose tiles"},
  {"id":"bs-05","label":"Adequate lighting in common areas","category":"Electrical","description":"Test all fixtures, check emergency lighting"},
  {"id":"bs-06","label":"HVAC system operational","category":"Mechanical","description":"Verify heating and cooling function"}
]'),
('Fire Safety', 'Fire safety compliance inspection', 'fire', '[
  {"id":"fs-01","label":"Fire extinguishers present and charged","category":"Equipment","description":"Check pressure gauge, inspection tag date"},
  {"id":"fs-02","label":"Smoke detectors installed and functional","category":"Detection","description":"Test button, check battery date"},
  {"id":"fs-03","label":"Sprinkler system operational","category":"Suppression","description":"Visual inspection of heads, no obstructions"},
  {"id":"fs-04","label":"Fire alarm pull stations accessible","category":"Alarm","description":"Verify unobstructed, clearly marked"},
  {"id":"fs-05","label":"Emergency evacuation plan posted","category":"Egress","description":"Current plan visible on each floor"},
  {"id":"fs-06","label":"Fire doors close and latch properly","category":"Egress","description":"Test self-closing mechanism"}
]'),
('Electrical Safety', 'Electrical systems safety inspection', 'electrical', '[
  {"id":"es-01","label":"Electrical panels accessible and labeled","category":"Distribution","description":"36-inch clearance, circuit directory current"},
  {"id":"es-02","label":"No exposed wiring or junction boxes","category":"Wiring","description":"All connections in enclosed boxes with covers"},
  {"id":"es-03","label":"GFCI outlets in wet areas","category":"Protection","description":"Test reset function in kitchens, bathrooms"},
  {"id":"es-04","label":"Extension cords not used as permanent wiring","category":"Wiring","description":"Check for daisy-chaining or running through walls"},
  {"id":"es-05","label":"Outlet and switch covers intact","category":"Safety","description":"No missing or broken faceplates"},
  {"id":"es-06","label":"Grounding verified on all circuits","category":"Protection","description":"Use tester on representative outlets"}
]');
