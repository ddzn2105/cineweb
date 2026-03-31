import type { FormEvent } from "react";
import { useState, useEffect } from "react";
import { cinemasService } from "../../services/cine.service";
import type { ICinema } from "../../models/cine.model";
import { cinemaSchema } from "../../models/cine.model";

export function CinemaPages() {
  // Estados para a listagem
  const [cinemas, setCinemas] = useState<ICinema[]>([]);
  const [loading, setLoading] = useState(true);

  // Estados para o formulário
  const [nome, setNome] = useState("");
  const [endereco, setEndereco] = useState("");

  // Estado para guardar os erros do Zod
  const [erros, setErros] = useState<Record<string, string>>({});

  // Busca os cinemas ao carregar a página
  useEffect(() => {
    carregarCinemas();
  }, []);

  async function carregarCinemas() {
    try {
      const dados = await cinemasService.findAll();
      setCinemas(dados);
    } catch (error) {
      console.error("Erro ao buscar cinemas:", error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault(); // Evita que a página recarregue
    setErros({}); // Limpa os erros anteriores

    // 1. Monta o objeto com os dados do form
    const novoCinema = { nome, endereco };

    // 2. Valida usando o Zod
    const validacao = cinemaSchema.safeParse(novoCinema);

    if (!validacao.success) {
      // Se falhar, extrai os erros e joga no estado para o Bootstrap mostrar de vermelho
      const errosFormatados: Record<string, string> = {};
      validacao.error.issues.forEach((issue) => {
        errosFormatados[String(issue.path[0])] = issue.message;
      });
      setErros(errosFormatados);
      return; // Para a execução aqui, não chama o backend
    }

    // 3. Se passou no Zod, envia pro backend!
    try {
      const cinemaCriado = await cinemasService.create(validacao.data);
      setCinemas([...cinemas, cinemaCriado]); // Adiciona na lista da tela

      // Limpa o formulário
      setNome("");
      setEndereco("");
      alert("Cinema cadastrado com sucesso!");
    } catch (error: any) {
      alert(error.message || "Erro ao salvar o cinema.");
    }
  }

  return (
    <div className="container mt-4">
      <h2 className="mb-4">Gestão de Cinemas</h2>

      {/* Formulário de Cadastro */}
      <div className="card mb-5">
        <div className="card-header bg-primary text-white">
          <h5 className="mb-0">Adicionar Novo Cinema</h5>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="row">
              <div className="col-md-6 mb-3">
                <label className="form-label">Nome do Cinema</label>
                <input
                  type="text"
                  // O Bootstrap usa a classe 'is-invalid' para deixar a borda vermelha
                  className={`form-control ${erros.nome ? "is-invalid" : ""}`}
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Ex: CineWeb Plaza"
                />
                {/* Mensagem de erro em vermelho abaixo do input */}
                {erros.nome && (
                  <div className="invalid-feedback">{erros.nome}</div>
                )}
              </div>

              <div className="col-md-6 mb-3">
                <label className="form-label">Endereço</label>
                <input
                  type="text"
                  className={`form-control ${erros.endereco ? "is-invalid" : ""}`}
                  value={endereco}
                  onChange={(e) => setEndereco(e.target.value)}
                  placeholder="Ex: Av. Principal, 1000 - Centro"
                />
                {erros.endereco && (
                  <div className="invalid-feedback">{erros.endereco}</div>
                )}
              </div>
            </div>

            <button type="submit" className="btn btn-success">
              <i className="bi bi-save me-2"></i> Salvar Cinema
            </button>
          </form>
        </div>
      </div>

      {/* Listagem de Cinemas Cadastrados */}
      <h4>Cinemas Cadastrados</h4>
      {loading ? (
        <p>Carregando cinemas...</p>
      ) : cinemas.length === 0 ? (
        <div className="alert alert-info">Nenhum cinema cadastrado ainda.</div>
      ) : (
        <div className="row">
          {cinemas.map((cinema) => (
            <div key={cinema.id} className="col-md-4 mb-3">
              <div className="card h-100 shadow-sm">
                <div className="card-body">
                  <h5 className="card-title text-primary">{cinema.nome}</h5>
                  <p className="card-text text-muted">
                    <i className="bi bi-geo-alt-fill me-2"></i>
                    {cinema.endereco}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
