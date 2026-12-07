import React from "react";
import { createRoot } from "react-dom/client";
import BistroSite from "../../../packages/template/src/designs/bistro/BistroSite.jsx";
import config from "../business.config.json";
createRoot(document.getElementById("root")).render(
  <BistroSite config={config} page="reserve" />,
);
