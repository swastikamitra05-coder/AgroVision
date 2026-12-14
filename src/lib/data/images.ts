/**
 * Photography is served from Unsplash (free licence). Centralised here so it can
 * be swapped for self-hosted assets without touching components.
 */
const u = (id: string, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=75`;

export const IMG = {
  heroField: u("1625246333195-78d9c38ad449", 1600),
  leaf: u("1501004318641-b39e6451bec6", 900),
  basil: u("1508595165502-3e2652e5a405"),
  spinach: u("1576045057995-568f588f82fb"),
  sunsetField: u("1495107334309-fcf20504a5ab", 1600),
  greenField: u("1620200423727-8127f75d7f53"),
  rows: u("1560493676-04071c5f467b"),
  rows2: u("1563514227147-6d2ff665a6a0"),
  wheatSunset: u("1500382017468-9049fed747ef"),
  wheat: u("1499529112087-3cb3b73cec95"),
  paddy: u("1574943320219-553eb213f72d"),
  potato: u("1518977676601-b53f82aba655"),
  maize: u("1551754655-cd27e38d2076"),
  maizeRows: u("1625246333195-78d9c38ad449"),
  tomato: u("1592924357228-91a4daadcfea"),
  tomatoVine: u("1598512752271-33f913a5af13"),
  vegetables: u("1464226184884-fa280b87c399"),
  seedlings: u("1466692476868-aef1dfb1e735"),
  seedTray: u("1523348837708-15d4a09cfac2"),
  planting: u("1530836369250-ef72a3f5cda8"),
  sprayer: u("1581578017093-cd30fce4eeb7"),
  farmer: u("1589923188900-85dae523342b"),
  trowel: u("1416879595882-3373a0480b5b"),
  tractorAerial: u("1615811361523-6bd03d7748e7"),
  tractor: u("1558906307-1a1c52b5ac8a"),
  terraces: u("1592982537447-7440770cbfc9"),
  canopy: u("1599940824399-b87987ceb72a"),
  cabbage: u("1594282486552-05b4d80fbb9f"),
  carrots: u("1582515073490-39981397c445"),
  harvest: u("1471193945509-9ad0617afabf"),
} as const;
