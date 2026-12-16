import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./application.css";
import "./identity.css";
import "./onboarding.css";
import "./workspace.css";
import "./interface.css";
import "./product-integration.css";
const root = createRoot(document.getElementById("root")!);
if (import.meta.env.DEV && new URLSearchParams(location.search).get("review") === "product") {
  import("./ProductReview").then(({ ProductReview }) => {
    root.render(<StrictMode><ProductReview /></StrictMode>);
  });
} else {
  root.render(<StrictMode><App /></StrictMode>);
}

// SR
