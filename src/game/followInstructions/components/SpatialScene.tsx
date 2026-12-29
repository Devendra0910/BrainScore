import { ObjectCard } from "./ObjectCard";
import { SpatialRefIcon } from "../icons/SpatialRefIcon";
import type { GameObject, SpatialRefName } from "../types";

type Zone = "top" | "bottom" | "inside" | "beside";

function zoneFor(relation: GameObject["spatial"]): Zone {
  switch (relation?.relation) {
    case "above":
    case "on":
      return "top";
    case "below":
    case "under":
      return "bottom";
    case "inside":
      return "inside";
    default:
      return "beside";
  }
}

/**
 * Renders level 5's scene: a reference object (table/box/etc.) with scene
 * objects laid out in fixed, unambiguous zones relative to it — above/on in
 * a row above, below/under in a row below, inside overlapping its icon, and
 * outside beside it (spec section 5: "ensure spatial relationships are
 * visually unambiguous").
 */
export function SpatialScene({
  referenceId,
  objects,
  objectPositions,
  selections,
  onSelect,
  selectionEnabled,
}: {
  referenceId: SpatialRefName;
  objects: GameObject[];
  objectPositions: string[];
  selections: string[];
  onSelect: (id: string) => void;
  selectionEnabled: boolean;
}) {
  const byId = new Map(objects.map((o) => [o.id, o]));
  const ordered = objectPositions.map((id) => byId.get(id)!);
  const zones: Record<Zone, GameObject[]> = { top: [], bottom: [], inside: [], beside: [] };
  for (const o of ordered) zones[zoneFor(o.spatial)].push(o);

  const renderCard = (o: GameObject) => {
    const order = selections.indexOf(o.id);
    return (
      <div key={o.id} className="w-16 h-16 sm:w-20 sm:h-20">
        <ObjectCard
          object={o}
          selectionOrder={order === -1 ? null : order + 1}
          onClick={() => onSelect(o.id)}
          disabled={!selectionEnabled}
        />
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center gap-3 w-full">
      <div className="flex items-center justify-center gap-4 min-h-[5rem]">{zones.top.map(renderCard)}</div>
      <div className="flex items-center justify-center gap-4">
        <div className="relative w-28 h-16 sm:w-36 sm:h-20">
          <SpatialRefIcon refId={referenceId} className="w-full h-full" />
          {zones.inside.length > 0 && (
            <div className="absolute inset-0 flex items-center justify-center gap-1">
              {zones.inside.map((o) => (
                <div key={o.id} className="w-10 h-10">
                  <ObjectCard
                    object={o}
                    selectionOrder={selections.indexOf(o.id) === -1 ? null : selections.indexOf(o.id) + 1}
                    onClick={() => onSelect(o.id)}
                    disabled={!selectionEnabled}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
        {zones.beside.map(renderCard)}
      </div>
      <div className="flex items-center justify-center gap-4 min-h-[5rem]">{zones.bottom.map(renderCard)}</div>
    </div>
  );
}
