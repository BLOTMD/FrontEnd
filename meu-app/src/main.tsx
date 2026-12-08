import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import App from "./App.tsx";
import { CartProvider } from "./context/CartContext";

// O token vale apenas enquanto o app permanece aberto na mesma navegação.
// Acessos diretos pela barra de endereço e recarregamentos exigem novo login.
sessionStorage.removeItem("token");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <CartProvider>
        <App />
      </CartProvider>
    </BrowserRouter>
  </StrictMode>,
);
