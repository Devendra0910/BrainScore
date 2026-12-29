import rawLibrary from "./toyLibrary.json";
import type { ToyDefinition } from "./types";

/** The full 121-object library (11 categories x 11 objects), typed. */
export const TOY_LIBRARY: ToyDefinition[] = rawLibrary as ToyDefinition[];

export const TOY_BY_ID: Record<string, ToyDefinition> = TOY_LIBRARY.reduce(
  (acc, toy) => {
    acc[toy.id] = toy;
    return acc;
  },
  {} as Record<string, ToyDefinition>,
);

export function getToy(id: string): ToyDefinition {
  const toy = TOY_BY_ID[id];
  if (!toy) {
    throw new Error(`Unknown toy id: ${id}`);
  }
  return toy;
}
