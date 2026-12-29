import { FaceImage } from "../faces/FaceImage";
import { SceneIcon } from "./icons";
import type { ExpectationRealityScenario, TwoPerspectiveScenario } from "./scenarioLibrary";

/** Scenario illustrations always show the target character's face at a
 * neutral expression — the scene sets context, it never reveals the answer. */

export function TwoPerspectiveIllustration({
  scenario,
  leftCharacterId,
  rightCharacterId,
  targetSide,
}: {
  scenario: TwoPerspectiveScenario;
  leftCharacterId: string;
  rightCharacterId: string;
  targetSide: "left" | "right";
}) {
  const leftIcon = targetSide === "left" ? scenario.targetIcon : scenario.otherIcon;
  const rightIcon = targetSide === "right" ? scenario.targetIcon : scenario.otherIcon;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center justify-center gap-6">
        <div className="flex flex-col items-center gap-1">
          <div className="w-20 h-20">
            <FaceImage
              characterId={leftCharacterId}
              emotion="neutral"
              intensity="moderate"
              highlighted={targetSide === "left"}
              className="w-full h-full"
            />
          </div>
          <SceneIcon icon={leftIcon} />
        </div>
        <div className="flex flex-col items-center gap-1">
          <div className="w-20 h-20">
            <FaceImage
              characterId={rightCharacterId}
              emotion="neutral"
              intensity="moderate"
              highlighted={targetSide === "right"}
              className="w-full h-full"
            />
          </div>
          <SceneIcon icon={rightIcon} />
        </div>
      </div>
      <p className="text-xs sm:text-sm text-stone-500 text-center max-w-sm">{scenario.eventText}</p>
    </div>
  );
}

export function ExpectationRealityIllustration({
  scenario,
  characterId,
}: {
  scenario: ExpectationRealityScenario;
  characterId: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="flex items-center justify-center gap-3">
        <div className="flex flex-col items-center gap-1">
          <SceneIcon icon={scenario.expectationIcon} />
          <span className="text-[10px] font-semibold uppercase tracking-wide text-stone-400">Hoped for</span>
        </div>
        <span className="text-2xl text-stone-400">→</span>
        <div className="flex flex-col items-center gap-1">
          <SceneIcon icon={scenario.realityIcon} />
          <span className="text-[10px] font-semibold uppercase tracking-wide text-stone-400">What happened</span>
        </div>
        <div className="w-16 h-16 ml-1">
          <FaceImage characterId={characterId} emotion="neutral" intensity="moderate" highlighted className="w-full h-full" />
        </div>
      </div>
      <p className="text-xs sm:text-sm text-stone-500 text-center max-w-sm">{scenario.eventText}</p>
    </div>
  );
}
