import { HashRouter as Router, Route, Routes, Navigate, Link } from "react-router-dom";
import { Toaster } from "sonner";
import { useDarkTheme } from "@/lib/theme";
import Layout from "./Layout.jsx";
import Home from "./pages/Home";
import Favorites from "./pages/Favorites";
import Wardrobe from "./pages/Wardrobe";
import Suggest from "./pages/Suggest";
import Account from "./pages/Account";

function PageNotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-6 text-center">
      <p className="text-6xl font-light text-gray-300 mb-2">404</p>
      <h1 className="text-xl font-bold text-gray-900 mb-2">Pagina non trovata</h1>
      <p className="text-sm text-gray-500 mb-6">La pagina che cerchi non esiste.</p>
      <Link to="/Home" className="rounded-full bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white">
        Torna alla Home
      </Link>
    </div>
  );
}

const wrap = (name, el) => <Layout currentPageName={name}>{el}</Layout>;

export default function App() {
  const dark = useDarkTheme();
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/Home" replace />} />
        <Route path="/Home" element={wrap("Home", <Home />)} />
        <Route path="/Favorites" element={wrap("Favorites", <Favorites />)} />
        <Route path="/Wardrobe" element={wrap("Wardrobe", <Wardrobe />)} />
        <Route path="/Suggest" element={wrap("Suggest", <Suggest />)} />
        <Route path="/Account" element={wrap("Account", <Account />)} />
        <Route path="*" element={wrap("", <PageNotFound />)} />
      </Routes>
      <Toaster position="top-center" richColors closeButton theme={dark ? "dark" : "light"} />
    </Router>
  );
}
