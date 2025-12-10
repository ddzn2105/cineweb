import { Link } from "react-router-dom";

export const Nav = () => {
    return (
        <div className="d-flex justify-content-center align-items-center bg-dark p-3 mb-3 text-white shadow">
            <ul className="nav nav-pills">
                <li className="nav-item">
                    <Link className="nav-link text-white" to="/">
                        <i className="bi bi-house-door me-2"></i>Home
                    </Link>
                </li>
                <li className="nav-item">
                    <Link className="nav-link text-white" to="/filmes">
                        <i className="bi bi-film me-2"></i>Filmes
                    </Link>
                </li>
                <li className="nav-item">
                    <Link className="nav-link text-white" to="/salas">
                        <i className="bi bi-door-open me-2"></i>Salas
                    </Link>
                </li>
                <li className="nav-item">
                    <Link className="nav-link text-white" to="/sessoes">
                        <i className="bi bi-calendar-event me-2"></i>Sessões
                    </Link>
                </li>
                <li className="nav-item">
                    <Link className="nav-link text-white" to="/lanches">
                        <i className="bi bi-cup-straw me-2"></i>Lanches
                    </Link>
                </li>
                <li className="nav-item">
                    <Link className="nav-link text-white" to="/vendas">
                        <i className="bi bi-cart me-2"></i>Vendas
                    </Link>
                </li>
            </ul>
        </div>
    );
}