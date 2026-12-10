import "./App.css";
import { Link, Navigate, Outlet, Route, Routes } from "react-router-dom";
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
import EditProduct from "./pages/public/saveproducts/EditProduct";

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

function usuarioAdmin(): boolean {
  const token = sessionStorage.getItem("token");
  if (!token) return false;

  try {
    const payload = token.split(".")[1];
    if (!payload) return false;
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const dados = JSON.parse(atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="))) as Record<string, unknown>;
    if (dados.tipo === 1) return true;
    if (typeof dados.tipo !== "string") return false;

    const tipo = dados.tipo.trim().toLowerCase();
    return tipo === "admin" || tipo === "administrator" || tipo === "administrador" || tipo === "role_admin";
  } catch {
    return false;
  }
}

function RotaAdmin() {
  return usuarioAdmin() ? <Outlet /> : <Navigate to="/loja" replace />;
}

function App() {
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
        <Route element={<RotaAdmin />}>
          <Route path="/saveProdutos" element={<FazerCadastroDeProduto />} />
          <Route path="/removerProduto" element={<RemoveProduct />} />
          <Route path="/editarProduto" element={<EditProduct />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
