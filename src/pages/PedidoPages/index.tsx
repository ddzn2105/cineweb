import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom"; // O gancho mágico do React Router
import type {
  ISessao,
  ILancheCombo,
  IIngresso,
  IFilme,
} from "../../models/cine.model";
import {
  sessoesService,
  lanchesService,
  pedidosService,
  filmesService,
} from "../../services/cine.service";
import { Button } from "../../components/Button";
import { Select } from "../../components/Select";
import { Input } from "../../components/Input";

export const PedidoPages = () => {
  // 1. CAPTURA A SESSÃO DA URL
  const [searchParams] = useSearchParams();
  const sessaoIdDaUrl = searchParams.get("sessaoId") || "";

  // Dados carregados do banco
  const [sessoes, setSessoes] = useState<ISessao[]>([]);
  const [filmes, setFilmes] = useState<IFilme[]>([]);
  const [lanchesDisponiveis, setLanchesDisponiveis] = useState<ILancheCombo[]>(
    [],
  );

  // Estado do Pedido Atual (Já inicia com a sessão da URL!)
  const [sessaoSelecionadaId, setSessaoSelecionadaId] =
    useState<string>(sessaoIdDaUrl);
  const [qtInteira, setQtInteira] = useState(0);
  const [qtMeia, setQtMeia] = useState(0);
  const [lanchesPedido, setLanchesPedido] = useState<ILancheCombo[]>([]);
  const [lancheSelecionadoId, setLancheSelecionadoId] = useState("");

  const VALOR_INTEIRA = 20.0;
  const VALOR_MEIA = 10.0;

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [sData, fData, lData] = await Promise.all([
        sessoesService.findAll(),
        filmesService.findAll(),
        lanchesService.findAll(),
      ]);
      setSessoes(sData);
      setFilmes(fData);
      setLanchesDisponiveis(lData);
    } catch (error) {
      console.error("Erro ao carregar dados do pedido:", error);
    }
  };

  const adicionarLanche = () => {
    const lanche = lanchesDisponiveis.find(
      (l) => String(l.id) === String(lancheSelecionadoId),
    );
    if (lanche) {
      // Cria uma cópia com a quantidade inicial 1
      const itemLanche = {
        ...lanche,
        subTotal: lanche.valorUnitario,
        qtUnidade: 1,
      };
      setLanchesPedido([...lanchesPedido, itemLanche]);
    }
  };

  const removerLanche = (index: number) => {
    const novaLista = [...lanchesPedido];
    novaLista.splice(index, 1);
    setLanchesPedido(novaLista);
  };

  const calcularTotal = () => {
    const totalIngressos = qtInteira * VALOR_INTEIRA + qtMeia * VALOR_MEIA;
    const totalLanches = lanchesPedido.reduce(
      (acc, l) => acc + l.valorUnitario * l.qtUnidade,
      0,
    );
    return totalIngressos + totalLanches;
  };

  const finalizarPedido = async () => {
    if (!sessaoSelecionadaId || sessaoSelecionadaId === "0") {
      return alert("Selecione uma sessão!");
    }

    // 2. FORMATA OS INGRESSOS PARA O PADRÃO DO NESTJS (Backend)
    const ingressos: IIngresso[] = [];
    for (let i = 0; i < qtInteira; i++) {
      ingressos.push({
        sessaoId: Number(sessaoSelecionadaId),
        valorInteira: VALOR_INTEIRA,
        valorMeia: 0,
      });
    }
    for (let i = 0; i < qtMeia; i++) {
      ingressos.push({
        sessaoId: Number(sessaoSelecionadaId),
        valorInteira: 0,
        valorMeia: VALOR_MEIA,
      });
    }

    const novoPedido = {
      qtInteira,
      qtMeia,
      qtVip: 0,
      valorTotal: calcularTotal(), // O backend também confere, mas mandamos pro DTO
      ingressos,
      lanches: lanchesPedido,
    };

    try {
      // Enviando o "Mega JSON" aninhado que nós configuramos lá no PedidoService do NestJS
      await pedidosService.create(novoPedido as any);
      alert("Venda realizada com sucesso!");

      // Resetar formulário
      setQtInteira(0);
      setQtMeia(0);
      setLanchesPedido([]);
      setSessaoSelecionadaId("");
    } catch (e: any) {
      console.error(e);
      alert("Erro ao finalizar venda: " + (e.message || "Erro desconhecido"));
    }
  };

  // Helper ajustado para lidar com IDs numéricos (IFilme.id é number agora)
  const getNomeFilmeSessao = (idFilme: number) =>
    filmes.find((f) => f.id === idFilme)?.titulo || "Desconhecido";

  return (
    <div className="container mt-4">
      <div className="card shadow">
        <div className="card-header bg-primary text-white">
          <h3>
            <i className="bi bi-cart-check"></i> Balcão de Vendas (Pedido)
          </h3>
        </div>
        <div className="card-body">
          {/* SELEÇÃO DA SESSÃO */}
          <div className="row mb-4">
            <div className="col-12">
              <h5>1. Selecione a Sessão</h5>
              <Select
                id="sessaoSelect"
                label="Sessões Disponíveis"
                value={sessaoSelecionadaId}
                onChange={setSessaoSelecionadaId}
                options={sessoes.map((s) => ({
                  value: String(s.id),
                  label: `${getNomeFilmeSessao(s.filmeId)} - ${new Date(s.horarioExibicao).toLocaleString()}`,
                }))}
              />
            </div>
          </div>
          <hr />

          <div className="row">
            {/* INGRESSOS */}
            <div className="col-md-6 border-end">
              <h5>2. Ingressos</h5>
              <div className="d-flex gap-3 align-items-end">
                <div className="flex-grow-1">
                  <Input
                    label={`Inteira (R$ ${VALOR_INTEIRA})`}
                    type="number"
                    visible="true"
                    value={String(qtInteira)}
                    onChange={(v) => setQtInteira(Number(v))}
                  />
                </div>
                <div className="flex-grow-1">
                  <Input
                    label={`Meia (R$ ${VALOR_MEIA})`}
                    type="number"
                    visible="true"
                    value={String(qtMeia)}
                    onChange={(v) => setQtMeia(Number(v))}
                  />
                </div>
              </div>
              <div className="mt-3 text-end">
                <strong>
                  Subtotal Ingressos: R${" "}
                  {(qtInteira * VALOR_INTEIRA + qtMeia * VALOR_MEIA).toFixed(2)}
                </strong>
              </div>
            </div>

            {/* LANCHES */}
            <div className="col-md-6">
              <h5>3. Bomboniere (Lanches)</h5>
              <div className="d-flex gap-2 align-items-end mb-3">
                <div className="flex-grow-1">
                  <Select
                    id="lancheSelect"
                    label="Adicionar Lanche"
                    value={lancheSelecionadoId}
                    onChange={setLancheSelecionadoId}
                    options={lanchesDisponiveis.map((l) => ({
                      value: String(l.id),
                      label: `${l.nome} - R$ ${l.valorUnitario}`,
                    }))}
                  />
                </div>
                <div className="mb-2">
                  <button
                    className="btn btn-success"
                    onClick={adicionarLanche}
                    title="Adicionar ao carrinho"
                  >
                    <i className="bi bi-plus-lg"></i>
                  </button>
                </div>
              </div>

              {/* Lista de Lanches no Pedido */}
              <ul className="list-group mb-3">
                {lanchesPedido.map((l, idx) => (
                  <li
                    key={idx}
                    className="list-group-item d-flex justify-content-between align-items-center"
                  >
                    {l.nome}
                    <span>
                      R$ {l.valorUnitario.toFixed(2)}
                      <button
                        className="btn btn-sm btn-outline-danger ms-2"
                        onClick={() => removerLanche(idx)}
                      >
                        <i className="bi bi-x-lg"></i>
                      </button>
                    </span>
                  </li>
                ))}
                {lanchesPedido.length === 0 && (
                  <li className="list-group-item text-muted">
                    Nenhum lanche adicionado.
                  </li>
                )}
              </ul>
            </div>
          </div>

          <hr />

          {/* TOTAL E AÇÃO */}
          <div className="row align-items-center bg-light p-3 rounded">
            <div className="col-md-6">
              <h2 className="text-primary">
                Total: R$ {calcularTotal().toFixed(2)}
              </h2>
            </div>
            <div className="col-md-6 text-end">
              <Button
                value="Finalizar Pedido"
                onClick={finalizarPedido}
                variant="success"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
