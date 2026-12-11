import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.tsx";
import { CartProvider } from "./context/CartContext";

// Recarregar encerra a sessão; rotas protegidas exibem o aviso de login.
const navegacao = performance.getEntriesByType("navigation")[0] as
  | PerformanceNavigationTiming
  | undefined;

if (navegacao?.type === "reload") {
  sessionStorage.removeItem("token");
}

// O token vale apenas enquanto o app permanece aberto na mesma navegação.
// Acessos diretos pela barra de endereço e recarregamentos exigem novo login.

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <CartProvider>
        <App />
      </CartProvider>
    </BrowserRouter>
  </StrictMode>,
);

