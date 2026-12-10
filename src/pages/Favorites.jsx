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

const OCCASION_LABELS = {
  formale: "Formale",
  semiformale: "Semiformale",
  casual: "Casual",
};

const OCCASION_ICONS = {
  formale: "🎩",
  semiformale: "👔",
  casual: "👕",
};

const loadFavoritesFromStorage = loadFavs;

function OutfitCard({ outfit, onDelete }) {
  const [deleting, setDeleting] = useState(false);

  const isFemale = outfit.gender === "donna";
  const isDress = !!outfit.dress;
  const bottomLabel = isFemale && outfit.bottom === "gonna" ? "Gonna" : "Pantalone";

  const items = [
    { label: isDress ? "Vestito" : "Top", value: outfit.top_color, emoji: isDress ? "👗" : "👕" },
  ];
  if (!isDress) items.push({ label: bottomLabel, value: outfit.pants_color, emoji: outfit.bottom === "gonna" ? "👗" : "👖" });
  items.push({ label: "Scarpe", value: outfit.shoes_color, emoji: pieceIcon("shoes") });
  if (isFemale) {
    if (outfit.collant_color) items.push({ label: "Collant", value: outfit.collant_color, emoji: "🧦" });
    if (outfit.borsa_color) items.push({ label: "Borsa", value: outfit.borsa_color, emoji: "👜" });
    if (outfit.gioielli_color) items.push({ label: "Gioielli", value: outfit.gioielli_color, emoji: "💍" });
  } else {
    items.push({ label: "Calzini", value: outfit.socks_color, emoji: "🧦" });
  }
  items.push({ label: "Cintura", value: outfit.belt_color, emoji: pieceIcon("belt") });
  items.push({ label: "Giacca", value: outfit.jacket_color, emoji: pieceIcon("jacket") });
  if (outfit.hat_color) items.push({ label: "Cappello", value: outfit.hat_color, emoji: pieceIcon("hat") });
  if (outfit.tie_color) items.push({ label: "Cravatta", value: outfit.tie_color, emoji: pieceIcon("tie") });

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
        <div className="flex items-center gap-2">
          <span className="text-lg">{OCCASION_ICONS[outfit.occasion] || "👔"}</span>
          <span className="font-bold text-gray-800 text-sm">
            {OCCASION_LABELS[outfit.occasion] || outfit.occasion}
          </span>
          {outfit.time_slot && (
            <span className="text-xs text-gray-400">· {{ giorno: "Diurno", sera: "Serale", misto: "Versatile" }[outfit.time_slot] || ""}</span>
          )}
        </div>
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
      <div className="p-5 grid grid-cols-2 sm:grid-cols-3 gap-3">
        {items.map((item) => (
          <div key={item.label} className="flex items-center gap-2">
            <span className="text-sm inline-flex">{item.emoji}</span>
            <div className="min-w-0">
              <p className="text-[10px] text-gray-400 uppercase tracking-wider">{item.label}</p>
              <p className="text-xs font-semibold text-gray-700 truncate">{item.value}</p>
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
      className="min-h-screen bg-[#FAFAF9]"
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
      <div className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
        <div className="max-w-2xl mx-auto px-4 py-8 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 rounded-full px-4 py-1.5 text-xs font-medium mb-4 backdrop-blur-sm">
            <Heart className="w-3.5 h-3.5" />
            I tuoi outfit salvati
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight mb-2">
            Preferiti
          </h1>
          <p className="text-gray-400 text-sm">
            Tutti gli outfit che hai salvato per ispirazione
          </p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-8 pb-40">
        <BottomBar />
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