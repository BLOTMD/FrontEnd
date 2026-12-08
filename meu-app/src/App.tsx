import "./App.css";
import { Link, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import Login from "./pages/public/login/Login";
import Cadastro from "./pages/public/register/Cadastro";
import Home from "./pages/public/Home/Home";
import MainLayout from "./layout/mainLayout";
import Loja from "./loja/Loja";
import Comparacao from "./pages/sideBarAbas/Comparacao";
import Carrinho from "./pages/sideBarAbas/Carrinho";
import ProdutosLoja from "./pages/public/ProdutosLoja/ProdutosLoja";
import FazerCadastroDeProduto from "./pages/public/saveproducts/SaveProducts";
import RemoveProduct from "./pages/public/saveproducts/RemoveProduct";

function RotaProtegida() {
  if (!sessionStorage.getItem("token")) {
    return (
      <main style={{ maxWidth: 560, margin: "80px auto", padding: 24, textAlign: "center" }}>
        <h1>Faça login ou cadastre-se para acessar a loja</h1>
        <p>Você precisa entrar na sua conta ou criar um cadastro antes de acessar esta área.</p>
        <div style={{ display: "flex", justifyContent: "center", gap: 12 }}>
          <Link to="/login">Fazer login</Link>
          <Link to="/cadastro">Criar cadastro</Link>
        </div>
      </main>
    );
  }
  return <MainLayout />;
}

function App() {
  const navigate = useNavigate();

  useEffect(() => {
    const navigation = performance.getEntriesByType("navigation")[0] as
      | PerformanceNavigationTiming
      | undefined;

    if (navigation?.type === "reload" && window.location.pathname !== "/login") {
      navigate("/", { replace: true });
    }
  }, [navigate]);

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/cadastro" element={<Cadastro />} />

      <Route element={<RotaProtegida />}>
        <Route path="/loja" element={<Loja />} />
        <Route path="/comparacao" element={<Comparacao />} />
        <Route path="/carrinho" element={<Carrinho />} />
        <Route path="/produtos" element={<ProdutosLoja />} />
        <Route path="/saveProdutos" element={<FazerCadastroDeProduto />} />
        <Route path="/removerProduto" element={<RemoveProduct />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
