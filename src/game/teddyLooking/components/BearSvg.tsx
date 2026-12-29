import { computePupilOffset } from "../gaze";
import type { BowTieColor } from "../types";

function toRadLocal(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** Local bear geometry, in the bear's own 0-220 x 0-240 coordinate space.
 * Every number here is a rendering constant, not a difficulty parameter —
 * difficulty lives entirely in the BearPose props (headYaw/Pitch, pupil
 * direction/displacement, arm angle) that this component turns into pixels. */
const HEAD_CENTER = { x: 110, y: 92 };
const HEAD_R = 56;
const EYE_OFFSET = { x: 22, y: -4 };
const EYE_SOCKET_RX = 15;
const EYE_SOCKET_RY = 12;
const PUPIL_R = 6;
const MAX_SAFE_DISPLACEMENT = 6; // keeps the pupil comfortably inside the socket
const EAR_OFFSET = { x: 40, y: -44 };
const EAR_R = 20;
const BODY_CENTER = { x: 110, y: 198 };
const BODY_RX = 76;
const BODY_RY = 58;
const LEFT_SHOULDER = { x: 52, y: 182 };
const RIGHT_SHOULDER = { x: 168, y: 182 };

const FUR = "#C68958";
const FUR_DARK = "#A9693D";
const FUR_LIGHT = "#E8C39E";
const INK = "#3B2A1E";

const BOW_TIE_FILL: Record<BowTieColor, string | null> = {
  orange: "#EA580C",
  blue: "#2563EB",
  none: null,
};

export interface BearSvgProps {
  characterId: string;
  headYaw: number;
  headPitch: number;
  pupilDirectionDeg: number;
  pupilDisplacement: number;
  armPointingDeg: number | null;
  bowTieColor: BowTieColor;
  highlighted?: boolean;
  className?: string;
}

export function BearSvg({
  characterId,
  headYaw,
  headPitch,
  pupilDirectionDeg,
  pupilDisplacement,
  armPointingDeg,
  bowTieColor,
  highlighted = false,
  className,
}: BearSvgProps) {
  const yaw = Math.max(-1, Math.min(1, headYaw));
  const pitch = Math.max(-1, Math.min(1, headPitch));

  // Illustrated perspective shift: features move within a head that never
  // itself rotates in the screen plane (a tilt would look like a head tilt,
  // not "looking left/right/up/down").
  const yawShiftX = yaw * 10;
  const pitchShiftY = -pitch * 8;
  const noseShiftX = yaw * 13;
  const noseShiftY = -pitch * 11;

  const eyeCenterLeft = { x: HEAD_CENTER.x - EYE_OFFSET.x + yawShiftX, y: HEAD_CENTER.y + EYE_OFFSET.y + pitchShiftY };
  const eyeCenterRight = { x: HEAD_CENTER.x + EYE_OFFSET.x + yawShiftX, y: HEAD_CENTER.y + EYE_OFFSET.y + pitchShiftY };

  const pupilLeft = computePupilOffset(eyeCenterLeft, pupilDirectionDeg, pupilDisplacement, MAX_SAFE_DISPLACEMENT);
  const pupilRight = computePupilOffset(eyeCenterRight, pupilDirectionDeg, pupilDisplacement, MAX_SAFE_DISPLACEMENT);

  const nearSide = yaw > 0 ? "right" : yaw < 0 ? "left" : "both";
  const rightEarScale = 1 + (nearSide === "right" ? 0.08 : nearSide === "left" ? -0.12 : 0) * Math.abs(yaw);
  const leftEarScale = 1 + (nearSide === "left" ? 0.08 : nearSide === "right" ? -0.12 : 0) * Math.abs(yaw);

  const pointsRight = armPointingDeg !== null && Math.cos(toRadLocal(armPointingDeg)) >= 0;
  const pointsLeft = armPointingDeg !== null && !pointsRight;

  const bowFill = BOW_TIE_FILL[bowTieColor];
  const clipIdLeft = `teddy-eye-clip-left-${characterId}`;
  const clipIdRight = `teddy-eye-clip-right-${characterId}`;

  return (
    <svg
      viewBox="0 0 220 240"
      className={className}
      role="img"
      aria-label={`Teddy bear ${characterId}, looking in one direction`}
    >
      <defs>
        <clipPath id={clipIdLeft}>
          <ellipse cx={eyeCenterLeft.x} cy={eyeCenterLeft.y} rx={EYE_SOCKET_RX} ry={EYE_SOCKET_RY} />
        </clipPath>
        <clipPath id={clipIdRight}>
          <ellipse cx={eyeCenterRight.x} cy={eyeCenterRight.y} rx={EYE_SOCKET_RX} ry={EYE_SOCKET_RY} />
        </clipPath>
      </defs>

      {highlighted && (
        <circle cx={HEAD_CENTER.x} cy={150} r={118} fill="none" stroke="#78716C" strokeWidth={4} strokeDasharray="10 8" />
      )}

      {/* Arms — when pointing, only the arm on the target's side extends; the
          other stays relaxed, matching how a person actually points. */}
      <g>
        <ArmShape
          pivot={LEFT_SHOULDER}
          mirrored
          pointingDeg={pointsLeft ? armPointingDeg : null}
        />
        <ArmShape
          pivot={RIGHT_SHOULDER}
          pointingDeg={pointsRight ? armPointingDeg : null}
        />
      </g>

      {/* Body */}
      <ellipse cx={BODY_CENTER.x} cy={BODY_CENTER.y} rx={BODY_RX} ry={BODY_RY} fill={FUR} stroke={FUR_DARK} strokeWidth={2} />
      <ellipse cx={BODY_CENTER.x} cy={BODY_CENTER.y + 14} rx={BODY_RX * 0.55} ry={BODY_RY * 0.62} fill={FUR_LIGHT} opacity={0.8} />

      {/* Bow tie */}
      {bowFill && (
        <g transform={`translate(${BODY_CENTER.x} ${BODY_CENTER.y - BODY_RY + 10})`}>
          <polygon points="-18,-10 -2,0 -18,10" fill={bowFill} />
          <polygon points="18,-10 2,0 18,10" fill={bowFill} />
          <circle cx={0} cy={0} r={6} fill={bowFill} />
        </g>
      )}

      {/* Ears */}
      <circle cx={HEAD_CENTER.x - EAR_OFFSET.x} cy={HEAD_CENTER.y + EAR_OFFSET.y} r={EAR_R * leftEarScale} fill={FUR} stroke={FUR_DARK} strokeWidth={2} />
      <circle cx={HEAD_CENTER.x - EAR_OFFSET.x} cy={HEAD_CENTER.y + EAR_OFFSET.y} r={EAR_R * leftEarScale * 0.5} fill={FUR_LIGHT} />
      <circle cx={HEAD_CENTER.x + EAR_OFFSET.x} cy={HEAD_CENTER.y + EAR_OFFSET.y} r={EAR_R * rightEarScale} fill={FUR} stroke={FUR_DARK} strokeWidth={2} />
      <circle cx={HEAD_CENTER.x + EAR_OFFSET.x} cy={HEAD_CENTER.y + EAR_OFFSET.y} r={EAR_R * rightEarScale * 0.5} fill={FUR_LIGHT} />

      {/* Head (never rotated — only internal features shift to suggest a turn) */}
      <circle cx={HEAD_CENTER.x} cy={HEAD_CENTER.y} r={HEAD_R} fill={FUR} stroke={FUR_DARK} strokeWidth={2} />
      <ellipse cx={HEAD_CENTER.x + noseShiftX * 0.3} cy={HEAD_CENTER.y + 22 + noseShiftY * 0.3} rx={34} ry={26} fill={FUR_LIGHT} />

      {/* Eye sockets */}
      <ellipse cx={eyeCenterLeft.x} cy={eyeCenterLeft.y} rx={EYE_SOCKET_RX} ry={EYE_SOCKET_RY} fill="#FFFFFF" stroke={FUR_DARK} strokeWidth={1.5} />
      <ellipse cx={eyeCenterRight.x} cy={eyeCenterRight.y} rx={EYE_SOCKET_RX} ry={EYE_SOCKET_RY} fill="#FFFFFF" stroke={FUR_DARK} strokeWidth={1.5} />

      {/* Pupils, clipped so they can never render outside the socket */}
      <g clipPath={`url(#${clipIdLeft})`}>
        <circle cx={pupilLeft.x} cy={pupilLeft.y} r={PUPIL_R} fill={INK} />
      </g>
      <g clipPath={`url(#${clipIdRight})`}>
        <circle cx={pupilRight.x} cy={pupilRight.y} r={PUPIL_R} fill={INK} />
      </g>

      {/* Nose */}
      <ellipse cx={HEAD_CENTER.x + noseShiftX} cy={HEAD_CENTER.y + 20 + noseShiftY} rx={9} ry={7} fill={INK} />

      {/* Mouth — simple, neutral, friendly; never varies with the answer */}
      <path
        d={`M ${HEAD_CENTER.x + noseShiftX - 14} ${HEAD_CENTER.y + 32 + noseShiftY} Q ${HEAD_CENTER.x + noseShiftX} ${HEAD_CENTER.y + 40 + noseShiftY} ${HEAD_CENTER.x + noseShiftX + 14} ${HEAD_CENTER.y + 32 + noseShiftY}`}
        fill="none"
        stroke={INK}
        strokeWidth={2.5}
        strokeLinecap="round"
      />
    </svg>
  );
}

function ArmShape({
  pivot,
  pointingDeg,
  mirrored = false,
}: {
  pivot: { x: number; y: number };
  pointingDeg: number | null;
  mirrored?: boolean;
}) {
  const restAngle = mirrored ? 115 : 65; // relaxed, down-by-the-side pose
  const angle = pointingDeg ?? restAngle;
  const length = pointingDeg !== null ? 86 : 52;
  return (
    <g transform={`rotate(${angle} ${pivot.x} ${pivot.y})`}>
      <rect
        x={pivot.x}
        y={pivot.y - 11}
        width={length}
        height={22}
        rx={11}
        fill={FUR}
        stroke={FUR_DARK}
        strokeWidth={2}
      />
    </g>
  );
}
