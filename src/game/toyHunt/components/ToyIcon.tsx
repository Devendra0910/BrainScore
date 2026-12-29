import { getToy } from "../toyLibrary";
import { assetPath } from "../../../assetPath";

export function ToyIcon({
  toyId,
  className,
}: {
  toyId: string;
  className?: string;
}) {
  const toy = getToy(toyId);
  return <img src={assetPath(toy.asset)} alt="" className={className} draggable={false} />;
}
