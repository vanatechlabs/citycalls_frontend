// What a service is, worked out from its address and name, so it keeps its own
// questions, FAQs and booking form when its address changes in Admin → Navbar
// List (e.g. /services/ac-repair-in-delhi-ncr). First match wins.
const KINDS = [
  ["ac", /\bac\b|air[ -]?condition/i],
  ["washing-machine", /washing[ -]?machine/i],
  ["television", /television|\btv\b/i],
  ["microwave", /microwave|\boven\b/i],
  ["geyser", /geyser|water[ -]?heater/i],
  ["chimney", /chimney/i],
  ["ro", /\bro\b|water[ -]?purifier/i],
  ["refrigerator", /refrigerator|fridge/i],
  ["termite", /termite/i],
  ["cockroach", /cockroach/i],
  ["mosquito", /mosquito/i],
  ["bed-bug", /bed[ -]?bug/i],
  ["pest", /\bpest\b/i],
  ["mattress", /mattress/i],
  ["carpet", /carpet/i],
  ["sofa-dry", /sofa.*\bdry\b|\bdry\b.*sofa/i],
  ["sofa", /sofa/i],
  ["kitchen", /kitchen/i],
  ["bathroom", /bathroom|washroom|toilet/i],
  ["home-cleaning", /(home|house|deep)[ -]?clean/i],
] as const;

export type ServiceKind = (typeof KINDS)[number][0];

// null: a service with no questions of its own yet.
export function serviceKind(slug: string, name = ""): ServiceKind | null {
  return KINDS.find(([, words]) => words.test(`${slug} ${name}`))?.[0] ?? null;
}
