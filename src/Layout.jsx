import Logo from "@/components/Logo";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Home, Heart, ChevronLeft, Shirt } from "lucide-react";
import UpdateBanner from "@/components/UpdateBanner";
import { cn } from "@/lib/utils";

export default function Layout({ children, currentPageName }) {
    const navigate = useNavigate();
  const showBack = currentPageName === "Favorites" || currentPageName === "Wardrobe" || currentPageName === "Suggest" || !currentPageName;
  // Già in Home: il tocco su Home o sul logo chiede se ricominciare l'outfit in corso
  const homeTap = (e) => {
    if (currentPageName === "Home") { e.preventDefault(); window.dispatchEvent(new CustomEvent("outfit-reset")); }
  };

  const navItems = [
    { name: "Home", label: "Home", icon: Home },
    { name: "Wardrobe", label: "Guardaroba", icon: Shirt },
    { name: "Favorites", label: "Preferiti", icon: Heart },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAF9]">
      <style>{`
        * { font-family: 'Inter', system-ui, sans-serif; }
      `}</style>

      {/* Desktop top nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-100 hidden sm:block" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to={createPageUrl("Home")} onClick={homeTap} className="text-gray-900" aria-label="HueFit, home">
            <Logo size={24} />
          </Link>
          <div className="flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentPageName === item.name;
              return (
                <Link
                  key={item.name}
                  to={createPageUrl(item.name)}
                  onClick={item.name === "Home" ? homeTap : undefined}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all",
                    isActive
                      ? "bg-gray-900 text-white"
                      : "text-gray-500 hover:text-gray-900 hover:bg-gray-100"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Mobile top header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-lg border-b border-gray-100 sm:hidden flex items-center h-12 px-2" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        {showBack ? (
          <button
            onClick={() => navigate(createPageUrl("Home"))}
            className="flex items-center gap-1 px-2 min-h-[44px] rounded-full text-gray-600 hover:bg-gray-100 active:bg-gray-200 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
            <span className="text-sm font-medium">Indietro</span>
          </button>
        ) : (
          <div className="w-20" />
        )}
        <Link to={createPageUrl("Home")} onClick={homeTap} aria-label="HueFit, home" className="flex-1 flex justify-center">
          <Logo size={21} />
        </Link>
        <div className="w-20" />
      </header>

      {/* Desktop spacer */}
      <div className="hidden sm:block h-14" />
      {/* Mobile spacer */}
      <div className="sm:hidden h-12" />

      {/* Main content */}
      <main className="pb-20 sm:pb-0">
        {children}
      </main>
      <UpdateBanner raised={currentPageName === "Home"} />

      {/* Bottom nav bar for mobile */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-lg border-t border-gray-100 sm:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div className="flex items-center justify-around h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPageName === item.name;
            return (
              <Link
                key={item.name}
                to={createPageUrl(item.name)}
                onClick={item.name === "Home" ? homeTap : undefined}
                className={cn(
                  "flex flex-col items-center gap-0.5 px-4 py-1 rounded-lg transition-colors",
                  isActive ? "text-gray-900" : "text-gray-400"
                )}
              >
                <Icon className={cn("w-5 h-5", isActive && "fill-current")} />
                <span className="text-[10px] font-semibold">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}