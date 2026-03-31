import { Route, Routes } from "react-router-dom";
import { HomePages } from "../pages/HomePages";
import { SobrePages } from "../pages/SobrePages";
import { UsuarioPages } from "../pages/UsuarioPages";
import { FilmePages } from "../pages/FilmePages";
import { SalaPages } from "../pages/SalaPages";
import { SessaoPages } from "../pages/SessaoPages";
import { LanchePages } from "../pages/LanchePages"; // Nova Importação
import { PedidoPages } from "../pages/PedidoPages"; // Nova Importação
import { CinemaPages } from "../pages/CinemaPages";
export const AppRouter = () => {
  return (
    <Routes>
      <Route path="/" element={<HomePages />} />
      <Route path="/sobre" element={<SobrePages />} />
      <Route path="/usuario" element={<UsuarioPages />} />

      {/* Rotas do CineWeb */}
      <Route path="/filmes" element={<FilmePages />} />
      <Route path="/salas" element={<SalaPages />} />
      <Route path="/sessoes" element={<SessaoPages />} />
      <Route path="/lanches" element={<LanchePages />} />
      <Route path="/vendas" element={<PedidoPages />} />
      <Route path="/cinemas" element={<CinemaPages />} />
    </Routes>
  );
};
