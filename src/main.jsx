import React from "react";
import ReactDOM from "react-dom/client";
import "@fontsource/inter/latin-400.css";
import "@fontsource/inter/latin-500.css";
import "@fontsource/inter/latin-600.css";
import "@fontsource/inter/latin-700.css";
import "@fontsource/inter/latin-800.css";
import "@fontsource/inter/latin-900.css";
import "@fontsource/nunito/latin-900.css";
import App from "@/App.jsx";
import "@/index.css";
import { registerPWA } from "@/pwa";
import { startCloud } from "@/lib/cloud";
import { startErrorReports } from "@/lib/report";

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
registerPWA();
startCloud();
startErrorReports();
