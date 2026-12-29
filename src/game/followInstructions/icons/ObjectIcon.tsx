import { AnimalIcon } from "../../memorySafari/icons/AnimalIcon";
import type { AnimalId } from "../../memorySafari/types";
import { ToyIcon } from "../../toyHunt/components/ToyIcon";
import { TOY_REF_BY_ID } from "../objectLibrary";
import { BallIcon } from "./BallIcon";
import { CarIcon } from "./CarIcon";
import { FruitIcon } from "./FruitIcon";
import { ShapeIcon } from "./ShapeIcon";
import type { GameObject } from "../types";

/** Dispatches a GameObject to the right icon renderer — reusing Q1's animal
 * illustrations and a fixed-appearance subset of Q2's toy illustrations
 * (spec section 7 and section 19: "reuse existing BrainScore components and
 * asset libraries"), and new icons for the categories no prior game covers. */
export function ObjectIcon({ object, className }: { object: GameObject; className?: string }) {
  switch (object.kind) {
    case "animal":
      return <AnimalIcon id={object.refId as AnimalId} className={className} />;
    case "toy":
      return <ToyIcon toyId={TOY_REF_BY_ID[object.refId].toyId} className={className} />;
    case "fruit":
      return <FruitIcon fruitId={object.refId} className={className} />;
    case "shape":
      return (
        <ShapeIcon
          shape={object.shape ?? "circle"}
          colour={object.colour ?? "red"}
          size={object.size ?? "large"}
          className={className}
        />
      );
    case "ball":
      return <BallIcon colour={object.colour ?? "red"} size={object.size ?? "large"} className={className} />;
    case "car":
      return <CarIcon colour={object.colour ?? "red"} size={object.size ?? "large"} className={className} />;
  }
}
