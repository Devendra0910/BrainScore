import { levelConfigFor, type LevelConfig } from "../config";
import { deriveHeadOrientation } from "../gaze";
import { angleBetween, computeRingPositions, type Point } from "../placement";
import { createSeededRandom, sampleUnique, type RandomFn } from "../random";
import { TOY_LIBRARY } from "../toyLibrary";
import type { BearPose, BowTieColor, GeneratedQuestion, SocialCueType, ToyPlacement } from "../types";

/** Shared scene geometry, in a 0-1000 viewBox. Every generator and the
 * gameplay screen must agree on this so computed angles line up with what's
 * actually rendered. */
export const SCENE_CENTER: Point = { x: 500, y: 500 };
export const SCENE_RADIUS_X = 380;
export const SCENE_RADIUS_Y = 360;
export const SINGLE_BEAR_POSITION: Point = { ...SCENE_CENTER };
export const TWO_BEAR_POSITIONS: Point[] = [
  { x: 360, y: 520 },
  { x: 640, y: 520 },
];
export const TWO_BEAR_SIZE = 0.75;

export function questionId(level: number, seed: number): string {
  return `tl-l${level}-${seed}`;
}

/** The single place that turns "a bear at some position, looking at some
 * target point" into a fully-specified pose. Centralising this means every
 * generator derives the correct answer the same way — the alternative
 * (each generator re-deriving gaze/head angles itself) is exactly the kind
 * of duplication that caused subtle off-by-one bugs in Pattern Planet. */
export function buildBearPose(
  characterId: string,
  bearPos: Point,
  target: Point,
  cfg: Pick<LevelConfig, "usesHeadTurn" | "usesPointing" | "gazeStrengthFraction">,
  bowTieColor: BowTieColor = "orange",
  size = 1,
): BearPose {
  const gazeAngleDeg = angleBetween(bearPos, target);
  const headOrientation = cfg.usesHeadTurn ? deriveHeadOrientation(gazeAngleDeg) : { yaw: 0, pitch: 0 };
  const armPointingDeg = cfg.usesPointing ? gazeAngleDeg : null;
  return {
    characterId,
    x: bearPos.x,
    y: bearPos.y,
    size,
    headYaw: headOrientation.yaw,
    headPitch: headOrientation.pitch,
    pupilDirectionDeg: gazeAngleDeg,
    pupilDisplacement: cfg.gazeStrengthFraction,
    armPointingDeg,
    bowTieColor,
  };
}

export function placeToys(level: number, rng: RandomFn): ToyPlacement[] {
  const cfg = levelConfigFor(level);
  const selectedToys = sampleUnique(TOY_LIBRARY, cfg.numberOfToys, rng);
  const ringPositions = computeRingPositions(
    SCENE_CENTER,
    SCENE_RADIUS_X,
    SCENE_RADIUS_Y,
    cfg.numberOfToys,
    cfg.startAngleDeg,
  );
  return selectedToys.map((toy, i) => ({
    toyId: toy.id,
    name: toy.name,
    asset: toy.asset,
    angleDeg: ringPositions[i].angleDeg,
    x: ringPositions[i].x,
    y: ringPositions[i].y,
  }));
}

/** Builds every level-1-through-8 question: one bear, one social cue, one
 * unambiguous target toy. Levels 9/10 (two characters) have their own
 * generators since their logic genuinely differs, not just their parameters. */
export function buildSingleCueQuestion(
  level: number,
  seed: number,
  cueType: SocialCueType,
  instructionText: string,
): GeneratedQuestion {
  const rng = createSeededRandom(seed);
  const cfg = levelConfigFor(level);
  const toys = placeToys(level, rng);
  const targetIndex = Math.floor(rng() * toys.length);
  const target = toys[targetIndex];

  const bear = buildBearPose("teddy", SINGLE_BEAR_POSITION, target, cfg);

  return {
    id: questionId(level, seed),
    level,
    type: cueType,
    seed,
    toys,
    targetToyId: target.toyId,
    bears: [bear],
    specifiedCharacterId: null,
    instructionText,
    explanation: `Teddy is looking at the ${target.name.toLowerCase()}.`,
  };
}
