import type { JewelryComponent } from "~/types";
import { handleAssetError } from "~/lib/assetFallback";

interface ConstructorCanvasProps {
  title: string;
  layers: JewelryComponent[];
  textOptions: JewelryComponent[];
}

function canvasLayerZ(component: JewelryComponent): number {
  if (component.jewelryType === "ring" || component.jewelryType === "earrings") {
    if (component.slot === "stone") return 100;
    return Math.min(Math.max(Number(component.layerZ) || 1, 1), 99);
  }

  return Number(component.layerZ) || 0;
}

export default function ConstructorCanvas({ title, layers, textOptions }: ConstructorCanvasProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-brand-plum bg-brand-purple/40 p-8">
      <div className="relative isolate aspect-square w-full max-w-[480px]">
        {layers.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center rounded-3xl border-2 border-dashed border-brand-mauve/70 p-8 text-center text-xl text-brand-mauve">
            Эскиз «{title}»
            <br />
            выберите компоненты справа
          </div>
        )}

        {layers.map((component) => (
          <img
            key={component.id}
            src={component.image}
            alt={component.name}
            loading="lazy"
            decoding="async"
            onError={(event) => handleAssetError(event, component.image)}
            className="absolute inset-0 h-full w-full object-contain"
            style={{ zIndex: canvasLayerZ(component) }}
          />
        ))}
      </div>

      {textOptions.length > 0 && (
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {textOptions.map((option) => (
            <span
              key={option.id}
              className="rounded-full border border-brand-plum px-4 py-1 text-base text-brand-mauve"
            >
              {option.name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
