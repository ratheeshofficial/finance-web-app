import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// import './index.css';
import { Provider } from "./components/ui/Provider.tsx";
import { Suspense } from "react";
import FinanceWebApp from "./FinanceWebApp.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider defaultTheme="light">
      <Suspense fallback={<div>Loading...</div>}>
        <FinanceWebApp />
      </Suspense>
    </Provider>
  </StrictMode>,
);
