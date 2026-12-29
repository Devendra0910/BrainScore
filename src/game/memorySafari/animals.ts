import type { AnimalDefinition, AnimalId } from "./types";

/**
 * The full 30-animal collection. Order here is irrelevant — selection and
 * grid placement are always randomised independently per attempt.
 */
export const ANIMAL_COLLECTION: AnimalDefinition[] = [
  { id: "elephant", name: "Elephant", spokenName: "Elephant" },
  { id: "lion", name: "Lion", spokenName: "Lion" },
  { id: "giraffe", name: "Giraffe", spokenName: "Giraffe" },
  { id: "zebra", name: "Zebra", spokenName: "Zebra" },
  { id: "panda", name: "Panda", spokenName: "Panda" },
  { id: "penguin", name: "Penguin", spokenName: "Penguin" },
  { id: "owl", name: "Owl", spokenName: "Owl" },
  { id: "fox", name: "Fox", spokenName: "Fox" },
  { id: "rabbit", name: "Rabbit", spokenName: "Rabbit" },
  { id: "turtle", name: "Turtle", spokenName: "Turtle" },
  { id: "octopus", name: "Octopus", spokenName: "Octopus" },
  { id: "flamingo", name: "Flamingo", spokenName: "Flamingo" },
  { id: "koala", name: "Koala", spokenName: "Koala" },
  { id: "hedgehog", name: "Hedgehog", spokenName: "Hedgehog" },
  { id: "dolphin", name: "Dolphin", spokenName: "Dolphin" },
  { id: "frog", name: "Frog", spokenName: "Frog" },
  { id: "monkey", name: "Monkey", spokenName: "Monkey" },
  { id: "peacock", name: "Peacock", spokenName: "Peacock" },
  { id: "sloth", name: "Sloth", spokenName: "Sloth" },
  { id: "whale", name: "Whale", spokenName: "Whale" },
  { id: "tiger", name: "Tiger", spokenName: "Tiger" },
  { id: "bear", name: "Bear", spokenName: "Bear" },
  { id: "cow", name: "Cow", spokenName: "Cow" },
  { id: "pig", name: "Pig", spokenName: "Pig" },
  { id: "dog", name: "Dog", spokenName: "Dog" },
  { id: "cat", name: "Cat", spokenName: "Cat" },
  { id: "horse", name: "Horse", spokenName: "Horse" },
  { id: "sheep", name: "Sheep", spokenName: "Sheep" },
  { id: "crocodile", name: "Crocodile", spokenName: "Crocodile" },
  { id: "squirrel", name: "Squirrel", spokenName: "Squirrel" },
];

export const ANIMAL_BY_ID: Record<AnimalId, AnimalDefinition> =
  ANIMAL_COLLECTION.reduce(
    (acc, animal) => {
      acc[animal.id] = animal;
      return acc;
    },
    {} as Record<AnimalId, AnimalDefinition>,
  );

export function getAnimal(id: AnimalId): AnimalDefinition {
  const animal = ANIMAL_BY_ID[id];
  if (!animal) {
    throw new Error(`Unknown animal id: ${id}`);
  }
  return animal;
}
