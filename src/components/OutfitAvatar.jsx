import { lazy, Suspense, useMemo, useState } from "react";
import OutfitAvatar2D from "./OutfitAvatar2D";

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch {
    return false;
  }
}

const OutfitAvatar3D = lazy(() => import("./OutfitAvatar3D"));

// Avatar dell'outfit: 3D ruotabile (predefinito) oppure illustrazione 2D.
export default function OutfitAvatar({ aside = null, ...props }) {
  const webgl = useMemo(() => hasWebGL(), []);
  const [mode, setMode] = useState(webgl ? "3d" : "2d");
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Avatar outfit</h4>
        {webgl && (
          <div className="flex rounded-full bg-gray-100 p-1" role="group" aria-label="Tipo di avatar">
            {[["3d", "3D"], ["2d", "2D"]].map(([k, label]) => (
              <button
                key={k}
                type="button"
                aria-pressed={mode === k}
                onClick={() => setMode(k)}
                className={`min-h-[32px] px-4 rounded-full text-xs font-bold transition-colors ${mode === k ? "bg-gray-900 text-white" : "text-gray-500"}`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </div>
      {mode === "2d" && webgl ? (
        // 2D: lo stesso omino del 3D, fermo, visto davanti e dietro; anteprima dei colori sotto
        <div>
          <Suspense fallback={<div className="h-[340px] rounded-xl bg-gray-100 animate-pulse" />}>
            <div className="grid grid-cols-2 gap-2">
              {[["front", "Davanti"], ["back", "Dietro"]].map(([v, label]) => (
                <figure key={v} className="m-0">
                  <OutfitAvatar3D {...props} view={v} height={340} />
                  <figcaption className="mt-1 text-center text-[11px] font-semibold text-gray-400 uppercase tracking-wider">{label}</figcaption>
                </figure>
              ))}
            </div>
          </Suspense>
          {aside && <div className="mt-4 pt-4 border-t border-gray-100 [&_.space-y-2\.5]:grid [&_.space-y-2\.5]:grid-cols-2 [&_.space-y-2\.5]:gap-x-4 [&_.space-y-2\.5]:space-y-0 [&_.space-y-2\.5]:gap-y-2.5">{aside}</div>}
        </div>
      ) : (
        /* Avatar a sinistra, anteprima dei colori accanto */
        <div className="flex gap-3 items-start">
          <div className="flex-1 min-w-0">
            {mode === "3d" ? (
              <Suspense fallback={<div className="h-[440px] rounded-xl bg-gray-100 animate-pulse" />}>
                <OutfitAvatar3D {...props} />
              </Suspense>
            ) : (
              <OutfitAvatar2D {...props} bare />
            )}
          </div>
          {aside && <div className="w-[38%] max-w-[220px] flex-shrink-0 pt-2">{aside}</div>}
        </div>
      )}
    </div>
  );
}
