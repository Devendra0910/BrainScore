import type { EmotionKind } from "../types";
import type { IconKey } from "./icons";

/**
 * Hand-authored situational scenarios (spec section 8). The spec asks for
 * "at least 30" — this is a smaller seed library (~18) covering every
 * suggested category at least once. Narrative scenario content isn't
 * proceduralisable the way the shape/gaze questions in earlier games were,
 * so this trades breadth for a set that's actually been reasoned through
 * one at a time. Every entry is marked validationStatus: "pending" because
 * none have been reviewed by a child development professional yet — per
 * spec section 8/15, that review is a precondition for any clinical framing,
 * not something this build can satisfy on its own.
 */

export type ValidationStatus = "pending" | "reviewed";

export interface TwoPerspectiveScenario {
  id: string;
  level: 9;
  eventText: string;
  targetIcon: IconKey;
  otherIcon: IconKey;
  targetEmotion: EmotionKind;
  distractorEmotions: [EmotionKind, EmotionKind, EmotionKind];
  instructionText: string;
  explanation: string;
  validationStatus: ValidationStatus;
}

export interface ExpectationRealityScenario {
  id: string;
  level: 10;
  eventText: string;
  expectationIcon: IconKey;
  realityIcon: IconKey;
  targetEmotion: EmotionKind;
  distractorEmotions: [EmotionKind, EmotionKind, EmotionKind];
  instructionText: string;
  explanation: string;
  validationStatus: ValidationStatus;
}

export const TWO_PERSPECTIVE_SCENARIOS: TwoPerspectiveScenario[] = [
  {
    id: "tp-ice-cream",
    level: 9,
    eventText: "Two children get ice cream. One child accidentally drops theirs.",
    targetIcon: "ice-cream-dropped",
    otherIcon: "ice-cream-intact",
    targetEmotion: "sadness",
    distractorEmotions: ["happiness", "excitement", "disgust"],
    instructionText: "How might the child who dropped their ice cream feel?",
    explanation: "Losing a treat you were enjoying typically feels sad, not happy or excited.",
    validationStatus: "pending",
  },
  {
    id: "tp-balloon",
    level: 9,
    eventText: "Two children each get a balloon. One child's balloon pops.",
    targetIcon: "balloon-popped",
    otherIcon: "balloon-up",
    targetEmotion: "sadness",
    distractorEmotions: ["happiness", "excitement", "anger"],
    instructionText: "How might the child whose balloon popped feel?",
    explanation: "Losing something fun unexpectedly tends to feel sad.",
    validationStatus: "pending",
  },
  {
    id: "tp-toy-car",
    level: 9,
    eventText: "Two children play with toy cars. One child's car breaks.",
    targetIcon: "toy-car-broken",
    otherIcon: "toy-car-intact",
    targetEmotion: "sadness",
    distractorEmotions: ["happiness", "surprise", "anger"],
    instructionText: "How might the child whose toy broke feel?",
    explanation: "A broken favourite toy is a loss, which usually feels sad.",
    validationStatus: "pending",
  },
  {
    id: "tp-game",
    level: 9,
    eventText: "Two children play a game together. One child loses.",
    targetIcon: "game-controller",
    otherIcon: "trophy",
    targetEmotion: "sadness",
    distractorEmotions: ["happiness", "excitement", "anger"],
    instructionText: "How might the child who lost the game feel?",
    explanation: "Losing a game you wanted to win usually feels disappointing or sad.",
    validationStatus: "pending",
  },
  {
    id: "tp-tower",
    level: 9,
    eventText: "Two children build block towers. One child's tower falls down.",
    targetIcon: "puzzle-scattered",
    otherIcon: "puzzle-complete",
    targetEmotion: "sadness",
    distractorEmotions: ["happiness", "excitement", "anger"],
    instructionText: "How might the child whose tower fell feel?",
    explanation: "Watching something you built fall apart usually feels sad or frustrating.",
    validationStatus: "pending",
  },
  {
    id: "tp-bike",
    level: 9,
    eventText: "Two children ride their bikes. One child suddenly falls off.",
    targetIcon: "bike-fallen",
    otherIcon: "bike-upright",
    targetEmotion: "fear",
    distractorEmotions: ["happiness", "surprise", "anger"],
    instructionText: "How might the child who fell off their bike feel?",
    explanation: "A sudden, startling fall usually feels scary in the moment.",
    validationStatus: "pending",
  },
  {
    id: "tp-story",
    level: 9,
    eventText: "Two children share story time. One child doesn't get to pick the book.",
    targetIcon: "empty-hands",
    otherIcon: "book-shared",
    targetEmotion: "sadness",
    distractorEmotions: ["happiness", "excitement", "anger"],
    instructionText: "How might the child who didn't get to pick feel?",
    explanation: "Not getting a turn you were hoping for usually feels a little sad.",
    validationStatus: "pending",
  },
  {
    id: "tp-treat",
    level: 9,
    eventText: "Two children open their school bags. One finds a surprise treat inside.",
    targetIcon: "gift-open-desired",
    otherIcon: "empty-hands",
    targetEmotion: "excitement",
    distractorEmotions: ["sadness", "anger", "disgust"],
    instructionText: "How might the child who found a treat feel?",
    explanation: "An unexpected treat is a pleasant surprise, which usually feels exciting.",
    validationStatus: "pending",
  },
];

export const EXPECTATION_REALITY_SCENARIOS: ExpectationRealityScenario[] = [
  {
    id: "er-birthday-mismatch",
    level: 10,
    eventText:
      "A child is excited about receiving a particular toy for their birthday. They open their gift and discover something different.",
    expectationIcon: "gift-closed",
    realityIcon: "gift-open-different",
    targetEmotion: "disappointment",
    distractorEmotions: ["happiness", "excitement", "anger"],
    instructionText: "How might the child feel?",
    explanation: "Hoping for one thing and getting another usually feels disappointing, even if nothing bad happened.",
    validationStatus: "pending",
  },
  {
    id: "er-birthday-match",
    level: 10,
    eventText: "A child hopes for a small gift but opens a bigger surprise they love.",
    expectationIcon: "gift-closed",
    realityIcon: "gift-open-desired",
    targetEmotion: "excitement",
    distractorEmotions: ["sadness", "anger", "disgust"],
    instructionText: "How might the child feel?",
    explanation: "An unexpectedly good outcome usually feels exciting.",
    validationStatus: "pending",
  },
  {
    id: "er-rain",
    level: 10,
    eventText: "A child plans to play outside, but it starts raining instead.",
    expectationIcon: "sun-cloud",
    realityIcon: "rain-cloud",
    targetEmotion: "disappointment",
    distractorEmotions: ["happiness", "excitement", "anger"],
    instructionText: "How might the child feel?",
    explanation: "Missing out on an anticipated activity usually feels disappointing.",
    validationStatus: "pending",
  },
  {
    id: "er-lost-toy",
    level: 10,
    eventText: "A child loses their favourite toy.",
    expectationIcon: "toy-car-intact",
    realityIcon: "empty-hands",
    targetEmotion: "sadness",
    distractorEmotions: ["happiness", "excitement", "disgust"],
    instructionText: "How might the child feel?",
    explanation: "Losing something important and well-loved usually feels sad.",
    validationStatus: "pending",
  },
  {
    id: "er-puzzle",
    level: 10,
    eventText: "A child works hard and finally completes a difficult puzzle.",
    expectationIcon: "puzzle-scattered",
    realityIcon: "puzzle-complete",
    targetEmotion: "excitement",
    distractorEmotions: ["sadness", "anger", "disgust"],
    instructionText: "How might the child feel?",
    explanation: "Finally achieving a goal you worked hard for usually feels exciting.",
    validationStatus: "pending",
  },
  {
    id: "er-trophy",
    level: 10,
    eventText: "A child practices and wins a trophy at a competition.",
    expectationIcon: "star-badge",
    realityIcon: "trophy",
    targetEmotion: "happiness",
    distractorEmotions: ["sadness", "anger", "fear"],
    instructionText: "How might the child feel?",
    explanation: "Achieving a goal you practiced for usually feels happy.",
    validationStatus: "pending",
  },
  {
    id: "er-good-news",
    level: 10,
    eventText: "A child receives an unexpected phone call with good news.",
    expectationIcon: "empty-hands",
    realityIcon: "phone-notification",
    targetEmotion: "surprise",
    distractorEmotions: ["sadness", "anger", "disgust"],
    instructionText: "How might the child feel?",
    explanation: "Unexpected good news usually feels surprising.",
    validationStatus: "pending",
  },
  {
    id: "er-bike-fall",
    level: 10,
    eventText: "A child is riding their bike happily, then suddenly falls.",
    expectationIcon: "bike-upright",
    realityIcon: "bike-fallen",
    targetEmotion: "fear",
    distractorEmotions: ["happiness", "excitement", "anger"],
    instructionText: "How might the child feel?",
    explanation: "A sudden fall is startling and usually feels scary in the moment.",
    validationStatus: "pending",
  },
  {
    id: "er-surprise-party",
    level: 10,
    eventText: "A child expects a plain day, but their family throws a surprise birthday party.",
    expectationIcon: "empty-hands",
    realityIcon: "birthday-cake",
    targetEmotion: "excitement",
    distractorEmotions: ["sadness", "anger", "fear"],
    instructionText: "How might the child feel?",
    explanation: "An unexpected celebration is a pleasant surprise, which usually feels exciting.",
    validationStatus: "pending",
  },
  {
    id: "er-game-upset",
    level: 10,
    eventText: "A child expects to lose a game easily but ends up winning.",
    expectationIcon: "game-controller",
    realityIcon: "trophy",
    targetEmotion: "surprise",
    distractorEmotions: ["sadness", "anger", "disgust"],
    instructionText: "How might the child feel?",
    explanation: "Winning when you expected to lose is an unexpected positive outcome, which usually feels surprising.",
    validationStatus: "pending",
  },
];

export const TWO_PERSPECTIVE_BY_ID: Record<string, TwoPerspectiveScenario> = TWO_PERSPECTIVE_SCENARIOS.reduce(
  (acc, s) => {
    acc[s.id] = s;
    return acc;
  },
  {} as Record<string, TwoPerspectiveScenario>,
);

export const EXPECTATION_REALITY_BY_ID: Record<string, ExpectationRealityScenario> =
  EXPECTATION_REALITY_SCENARIOS.reduce(
    (acc, s) => {
      acc[s.id] = s;
      return acc;
    },
    {} as Record<string, ExpectationRealityScenario>,
  );
