/** The 8 toys used by Where Is Teddy Looking?, reused directly from Q2's Toy Hunt
 * asset library — chosen for maximally distinguishable silhouettes. */
export interface ToyDefinition {
  id: string;
  name: string;
  asset: string;
}

export const TOY_LIBRARY: ToyDefinition[] = [
  { id: "toy_100", name: "Balloon", asset: "/toys/toy_100.webp" },
  { id: "toy_001", name: "Red racing car", asset: "/toys/toy_001.webp" },
  { id: "toy_034", name: "Football", asset: "/toys/toy_034.webp" },
  { id: "toy_030", name: "Toy train", asset: "/toys/toy_030.webp" },
  { id: "toy_029", name: "Kite", asset: "/toys/toy_029.webp" },
  { id: "toy_057", name: "Guitar", asset: "/toys/toy_057.webp" },
  { id: "toy_056", name: "Drum", asset: "/toys/toy_056.webp" },
  { id: "toy_074", name: "Dice", asset: "/toys/toy_074.webp" },
];

export const TOY_BY_ID: Record<string, ToyDefinition> = TOY_LIBRARY.reduce(
  (acc, toy) => {
    acc[toy.id] = toy;
    return acc;
  },
  {} as Record<string, ToyDefinition>,
);
