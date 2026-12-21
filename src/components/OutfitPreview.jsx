import { ALL_COLORS } from "./colorEngine";
import { cn } from "@/lib/utils";

function PreviewSwatch({ colorKey, colorKey2, colorKey3, label, compact }) {
  const color = ALL_COLORS[colorKey];
  const color2 = colorKey2 ? ALL_COLORS[colorKey2] : null;
  const color3 = color2 && colorKey3 ? ALL_COLORS[colorKey3] : null;
  const w = color3 ? ["60%", "30%", "10%"] : ["65%", "35%"];
  if (!color) return null;
  const isWhiteish = ["bianco", "avorio", "panna", "crema"].includes(colorKey);

  return (
    <div className={cn("flex items-center", compact ? "gap-2" : "gap-2.5")}>
      {color2 ? (
        <div className={cn(compact ? "w-5 h-5" : "w-7 h-7", "rounded-full overflow-hidden shadow-sm flex-shrink-0 border border-gray-100 flex")}>
          <div className="h-full" style={{ width: w[0], backgroundColor: color.hex }} />
          <div className="h-full" style={{ width: w[1], backgroundColor: color2.hex }} />
          {color3 && <div className="h-full" style={{ width: w[2], backgroundColor: color3.hex }} />}
        </div>
      ) : (
        <div
          className={cn(compact ? "w-5 h-5" : "w-7 h-7", "rounded-full shadow-sm flex-shrink-0", isWhiteish && "border border-gray-200")}
          style={{ backgroundColor: color.hex }}
        />
      )}
      <div className="min-w-0">
        <p className="text-[10px] text-gray-400 font-medium uppercase tracking-wider leading-tight">{label.replace("/", "/\u200b")}</p>
        <p className={cn(compact ? "text-xs leading-tight" : "text-sm truncate", "font-semibold text-gray-800")}>
          {color.label}
          {color2 && <span className="text-gray-500 font-normal"> + {color2.label}{color3 ? ` + ${color3.label}` : ""}</span>}
        </p>
      </div>
    </div>
  );
}

export default function OutfitPreview({ outfit, isDressMode = false, isFemale = false, bottomLabel = "Pantalone", topLabel = "Camicia", compact = false }) {
  const items = [
    { key: "jacket_color",  key2: "jacket_color2",  label: "Giacca/Giubbotto" },
    { key: "top_color",     key2: "top_color2",     label: isDressMode ? "Vestito" : topLabel },
    { key: "belt_color",    key2: "belt_color2",    label: "Cintura" },
  ];
  if (!isDressMode) {
    items.push({ key: "pants_color", key2: "pants_color2", label: bottomLabel });
  }
  if (isFemale) {
    items.push({ key: "collant_color", key2: "collant_color2", label: "Collant" });
  } else {
    items.push({ key: "socks_color", key2: "socks_color2", label: "Calzini" });
  }
  items.push({ key: "shoes_color", key2: "shoes_color2", label: "Scarpe" });
  if (isFemale) {
    items.push({ key: "borsa_color", key2: "borsa_color2", label: "Borsa" });
    items.push({ key: "gioielli_color", key2: "gioielli_color2", label: "Gioielli" });
  }
  items.push({ key: "hat_color", key2: "hat_color2", label: "Cappello" });
  if (!isFemale) {
    items.push({ key: "tie_color", key2: "tie_color2", label: "Cravatta" });
  }

  const list = items.map((item) =>
    outfit[item.key] ? (
      <PreviewSwatch key={item.key} colorKey={outfit[item.key]} colorKey2={outfit[item.key2]} colorKey3={outfit[item.key2?.replace("2", "3")]} label={item.label} compact={compact} />
    ) : null
  );
  if (compact) return (
    <div>
      <h4 className="text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-2.5">Anteprima outfit</h4>
      <div className="space-y-2.5">{list}</div>
    </div>
  );
  return (
    <div className="bg-gradient-to-br from-gray-50 to-white rounded-2xl border border-gray-100 p-5 shadow-sm">
      <h4 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Anteprima Outfit</h4>
      <div className="space-y-3">
        {items.map((item) =>
          outfit[item.key] ? (
            <PreviewSwatch key={item.key} colorKey={outfit[item.key]} colorKey2={outfit[item.key2]} colorKey3={outfit[item.key2?.replace("2", "3")]} label={item.label} />
          ) : null
        )}
      </div>
    </div>
  );
}