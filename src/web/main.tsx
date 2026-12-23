import "@fontsource/chango/latin-400.css";
import "@fontsource/grandstander/latin-600.css";
import "@fontsource/grandstander/latin-800.css";
import "./style.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { Game } from "./game.tsx";

const root = document.getElementById("root");
if (root === null) throw new Error("index.html has no #root");
createRoot(root).render(
  <StrictMode>
    <Game />
  </StrictMode>,
);
