import { ALL_COLORS } from "@/components/colorEngine";
import { MultiDot } from "@/components/AccessoryResult";
import { itOf } from "@/i18n";
import { pieceIcon } from "@/components/StyleIcons";
import { useState, useEffect, useRef, useCallback } from "react";
import { Heart, Trash2, ArrowLeft, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import CenteredBlock from "@/components/CenteredBlock";
import BottomBar from "@/components/BottomBar";
import CloudBanner from "@/components/CloudBanner";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

import { loadFavorites as loadFavs, saveFavorites, FAV_EVT } from "@/lib/favorites";
import { Ico, icoNode } from "@/components/Ico";
import ShareOutfit from "@/components/ShareOutfit";
import { shoeStyleOf } from "@/engine/style";

const OCCASION_LABELS = { formale: "Formale", semiformale: "Business", casual: "Casual" };
const OCCASION_ICONS = { formale: "🎩", semiformale: "💼", casual: "👕" };
const TIME_LABELS = { giorno: "Giorno", sera: "Sera", misto: "Versatile" };

const loadFavoritesFromStorage = loadFavs;

// Preferiti salvati prima della 7.7: i colori erano testo ("Bianco + Nero", "Nessuna"). Li riconosco e li trasformo in codici.
function keysOf(text) {
  if (!text) return null;
  const out = String(text).split(" + ").map((part) => Object.keys(ALL_COLORS).find((k) => {
    const l = ALL_COLORS[k].label; return l === part || itOf(l) === part;
  })).filter(Boolean);
  return out.length ? out : null;
}
function colorsOf(o) {
  if (o.colors) return o.colors;
  const c = {};
  const set = (p, v) => { const k = keysOf(v); if (k) c[p] = k; };
  set("hat", o.hat_color); set("jacket", o.jacket_color); set(o.dress ? "dress" : "top", o.top_color); set("tie", o.tie_color);
  set("belt", o.belt_color); if (!o.dress) set("bottom", o.pants_color); set("socks", o.socks_color); set("collant", o.collant_color);
  set("shoes", o.shoes_color); set("bag", o.borsa_color); set("jewels", o.gioielli_color);
  return c;
}
const ORDER = ["dress", "top", "tie", "jacket", "belt", "bottom", "socks", "collant", "shoes", "hat", "bag", "jewels"];

function OutfitCard({ outfit, onDelete }) {
  const [deleting, setDeleting] = useState(false);
  const isFemale = outfit.gender === "donna";
  const colors = colorsOf(outfit);
  const LABEL = {
    hat: "Cappello", jacket: "Giacca", dress: "Vestito", tie: "Cravatta", belt: "Cintura",
    top: outfit.top_type === "tshirt" ? "Maglietta" : outfit.top_type === "shirt" ? "Camicia" : "Maglietta/Camicia",
    bottom: isFemale && outfit.bottom === "gonna" ? "Gonna" : "Pantalone",
    socks: "Calzini", collant: "Collant", shoes: "Scarpe", bag: "Borsa", jewels: "Gioielli",
  };
  const ICON = {
    hat: pieceIcon("hat"), jacket: pieceIcon("jacket"), dress: "👗", tie: pieceIcon("tie"), belt: pieceIcon("belt"),
    top: outfit.top_type === "tshirt" ? "👕" : outfit.top_type === "shirt" ? "👔" : pieceIcon("top"),
    bottom: isFemale && outfit.bottom === "gonna" ? "skirt" : "👖", socks: "🧦", collant: "🧦", shoes: pieceIcon("shoes"), bag: "👜", jewels: "💍",
  };
  // solo i capi presenti, dalla testa ai piedi
  const items = ORDER.filter((p) => colors[p]?.length).map((p) => ({ key: p, label: LABEL[p], emoji: ICON[p], keys: colors[p] }));

  // Nei preferiti sono salvati i colori, non maniche e vestibilità: l'avatar usa le più comuni
  const shareData = () => {
    const c = (p, i) => colors[p]?.[i] || null, k = (name, p) => ({ [`${name}_color`]: c(p, 0), [`${name}_color2`]: c(p, 1), [`${name}_color3`]: c(p, 2) });
    const shoeType = outfit.occasion === "casual" ? "sneakers" : isFemale ? "decollete" : "stringate";
    return {
      title: [OCCASION_LABELS[outfit.occasion], TIME_LABELS[outfit.time_slot]].filter(Boolean).join(" · "),
      pieces: items.map((x) => ({ label: x.label, colors: x.keys })),
      avatar: { gender: outfit.gender, isDressMode: !!outfit.dress,
        outfit: { ...k("top", outfit.dress ? "dress" : "top"), ...k("pants", "bottom"), ...k("shoes", "shoes"), ...k("socks", "socks"), ...k("belt", "belt"), ...k("jacket", "jacket"),
          ...k("hat", "hat"), ...k("tie", "tie"), collant_color: c("collant", 0), borsa_color: c("bag", 0), gioielli_color: c("jewels", 0) },
        options: { topType: outfit.top_type || "shirt", topSleeves: outfit.top_type === "tshirt" ? "short" : "long", jacketOpen: true, hatStyle: "fedora", pantsLength: "long",
          shoeType, ...shoeStyleOf(shoeType), heelOpen: "closed", bottomType: outfit.bottom === "gonna" ? "gonna" : "pants", topFit: "regolare", bottomFit: "regolare", jacketFit: "regolare" } },
    };
  };

  function handleDelete() {
    setDeleting(true);
    try {
      const existing = loadFavoritesFromStorage();
      const next = existing.filter((o) => o.id !== outfit.id);
      saveFavorites(next);
      toast.success("Outfit rimosso dai preferiti");
      onDelete(outfit.id);
    } catch {
      toast.error("Errore durante la rimozione. Riprova.");
      setDeleting(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
    >
      <div className="px-5 py-3 border-b border-gray-50 flex items-center justify-between">
        <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-lg inline-flex"><Ico e={OCCASION_ICONS[outfit.occasion] || "👕"} /></span>
          <span className="font-bold text-gray-800 text-sm">
            {OCCASION_LABELS[outfit.occasion] || outfit.occasion}
          </span>
          {outfit.time_slot && (
            <span className="text-xs text-gray-400">· {TIME_LABELS[outfit.time_slot] || ""}</span>
          )}
        </div>
        {outfit.from === "wardrobe" && <p className="mt-0.5 text-xs text-gray-500"><Ico e="🪄" /> Dal tuo guardaroba</p>}
        </div>
        <div className="flex items-center">
        <ShareOutfit getData={shareData} className="h-11 w-11 rounded-md flex items-center justify-center text-gray-500 hover:text-sky-600 hover:bg-sky-50" />
        <Button
          variant="ghost"
          onClick={handleDelete}
          disabled={deleting}
          aria-label="Elimina outfit"
          className="h-11 w-11 text-gray-400 hover:text-red-500 hover:bg-red-50"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
        </div>
      </div>
      <div className="p-5 grid grid-cols-2 sm:grid-cols-3 gap-3">
        {items.map((item) => (
          <div key={item.key} className="flex items-center gap-2 min-w-0">
            <span className="text-base inline-flex shrink-0">{icoNode(item.emoji)}</span>
            <div className="min-w-0">
              <p className="text-[10px] text-gray-400 uppercase tracking-wider">{item.label}</p>
              <p className="flex items-center gap-1.5 text-xs font-semibold text-gray-700">
                <MultiDot colors={item.keys} className="w-3.5 h-3.5" />
                <span className="min-w-0">{item.keys.map((c) => ALL_COLORS[c]?.label).join(" + ")}</span>
              </p>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

const PULL_THRESHOLD = 72;

export default function Favorites() {
  const [outfits, setOutfits] = useState([]);
  const [loading, setLoading] = useState(true);

  // Pull-to-refresh state
  const [pullY, setPullY] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const touchStartY = useRef(null);
  const scrollRef = useRef(null);

  const loadFavorites = useCallback(() => {
    setLoading(true);
    try {
      setOutfits(loadFavoritesFromStorage());
    } catch {
      toast.error("Impossibile caricare i preferiti.");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleTouchStart = useCallback((e) => {
    const el = scrollRef.current;
    if (el && el.scrollTop === 0) {
      touchStartY.current = e.touches[0].clientY;
    }
  }, []);

  const handleTouchMove = useCallback((e) => {
    if (touchStartY.current === null) return;
    const delta = e.touches[0].clientY - touchStartY.current;
    if (delta > 0) {
      e.preventDefault();
      setPullY(Math.min(delta * 0.45, PULL_THRESHOLD + 16));
    }
  }, []);

  const handleTouchEnd = useCallback(() => {
    if (pullY >= PULL_THRESHOLD && !refreshing) {
      setRefreshing(true);
      setPullY(0);
      loadFavorites();
      setRefreshing(false);
    } else {
      setPullY(0);
    }
    touchStartY.current = null;
  }, [pullY, refreshing, loadFavorites]);

  useEffect(() => {
    loadFavorites();
    const on = () => setOutfits(loadFavoritesFromStorage()); // aggiornati da un altro dispositivo
    window.addEventListener(FAV_EVT, on);
    return () => window.removeEventListener(FAV_EVT, on);
  }, [loadFavorites]);

  function handleDelete(id) {
    setOutfits((prev) => prev.filter((o) => o.id !== id));
  }

  if (!loading && outfits.length === 0) return (
    <CenteredBlock>
      <Sparkles className="w-12 h-12 text-gray-300 mx-auto" />
      <h1 className="text-xl font-bold text-gray-900">Nessun outfit salvato</h1>
      <p className="text-sm text-gray-500">Crea la tua prima combinazione di colori e salvala qui.</p>
      <Link to={createPageUrl("Home")} className="inline-flex min-h-[52px] items-center justify-center rounded-2xl bg-gray-900 px-8 font-semibold text-white">Crea un outfit</Link>
      <BottomBar />
    </CenteredBlock>
  );

  return (
    <div
      className="min-h-screen bg-page"
      ref={scrollRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Pull-to-refresh indicator */}
      <div
        className="flex items-center justify-center overflow-hidden transition-all duration-200"
        style={{ height: refreshing ? 48 : pullY > 0 ? pullY : 0 }}
      >
        <div className={cn(
          "w-7 h-7 rounded-full border-2 border-gray-300 border-t-gray-700 transition-opacity",
          (refreshing || pullY >= PULL_THRESHOLD) ? "animate-spin opacity-100" : "opacity-60"
        )} />
      </div>
      <div className="max-w-2xl mx-auto px-4 py-6 pb-40">
        <BottomBar />
        <div className="text-center mb-5">
          <h1 className="text-xl font-bold text-gray-900">I tuoi outfit preferiti</h1>
          <p className="text-sm text-gray-500 mt-1">Tutti gli outfit che hai salvato per ispirazione</p>
        </div>
        {!loading && outfits.length > 0 && <div className="mb-4"><CloudBanner what="I tuoi outfit preferiti" /></div>}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl border h-36 animate-pulse" />
            ))}
          </div>
        ) : outfits.length === 0 ? (
          <div className="text-center py-16">
            <Sparkles className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-700 mb-2">Nessun outfit salvato</h3>
            <p className="text-sm text-gray-500 mb-6">
              Crea la tua prima combinazione di colori e salvala qui!
            </p>
            <Link to={createPageUrl("Home")} className="inline-flex items-center justify-center bg-gray-900 hover:bg-gray-800 text-white rounded-full px-6 h-11 text-sm font-semibold">
              Crea Outfit
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {outfits.map((outfit) => (
              <OutfitCard key={outfit.id} outfit={outfit} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}