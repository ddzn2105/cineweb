import { useEffect, useState } from "react";
import type { ISessao, IFilme, ISala } from "../../models/cine.model";
import { sessaoSchema } from "../../models/cine.model";
import {
  sessoesService,
  filmesService,
  salasService,
} from "../../services/cine.service";
import { useNavigate } from "react-router-dom";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";

export const SessaoPages = () => {
  const navigate = useNavigate();
  const [sessoes, setSessoes] = useState<ISessao[]>([]);
  const [filmes, setFilmes] = useState<IFilme[]>([]);
  const [salas, setSalas] = useState<ISala[]>([]);

  const [form, setForm] = useState<Partial<ISessao>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [sData, fData, saData] = await Promise.all([
        sessoesService.findAll(),
        filmesService.findAll(),
        salasService.findAll(),
      ]);

      // Cruzamento de dados para exibição
      const sessoesComDetalhes = sData.map((sessao) => ({
        ...sessao,
        filmeNome:
          fData.find((f) => f.id === sessao.filmeId)?.titulo ||
          "Filme Excluído",
        salaNumero: saData.find((s) => s.id === sessao.salaId)?.numero || 0,
      }));

      setSessoes(sessoesComDetalhes);
      setFilmes(fData);
      setSalas(saData);
    } catch (error) {
      console.error("Erro ao carregar dados iniciais:", error);
    }
  };

  const handleSave = async () => {
    setErrors({}); // Limpa erros anteriores

    const result = sessaoSchema.safeParse(form);
    if (!result.success) {
      const newErrors: any = {};
      result.error.issues.forEach((i) => (newErrors[i.path[0]] = i.message));
      setErrors(newErrors);
      return;
    }

    try {
      if (form.id) await sessoesService.update(form.id, result.data as ISessao);
      else await sessoesService.create(result.data as ISessao);

      setForm({});
      setErrors({});
      loadData();
      alert("Sessão agendada com sucesso!");
    } catch (e: any) {
      console.error(e);
      alert("Erro ao salvar: " + (e.message || "Verifique o backend"));
    }
  };

  return (
    <div className="container mt-4">
      <h2 className="mb-4">
        <i className="bi bi-calendar-event me-2"></i>Agendamento de Sessões
      </h2>
      <div className="row">
        {/* ---------- FORMULÁRIO ---------- */}
        <div className="col-md-4 mb-4">
          <div className="card p-3 shadow-sm">
            <Select
              id="filme"
              label="Filme"
              value={String(form.filmeId || "")}
              onChange={(v) => setForm({ ...form, filmeId: Number(v) })}
              options={filmes.map((f) => ({
                value: String(f.id),
                label: f.titulo,
              }))}
              error={errors.filmeId}
            />

            <Select
              id="sala"
              label="Sala"
              value={String(form.salaId || "")}
              onChange={(v) => setForm({ ...form, salaId: Number(v) })}
              options={salas.map((s) => ({
                value: String(s.id),
                label: `Sala ${s.numero}`,
              }))}
              error={errors.salaId}
            />

            <Input
              label="Data e Horário"
              type="datetime-local"
              visible="true"
              // 👇 Alterado de dataHora para horarioExibicao
              value={form.horarioExibicao || ""}
              onChange={(v) => setForm({ ...form, horarioExibicao: v })}
              error={errors.horarioExibicao}
            />

            <div className="mt-3 d-grid">
              <Button value="Agendar" onClick={handleSave} variant="success" />
            </div>
          </div>
        </div>

        {/* ---------- TABELA ---------- */}
        <div className="col-md-8">
          <table className="table table-hover">
            <thead className="table-light">
              <tr>
                <th>Data/Hora</th>
                <th>Filme</th>
                <th>Sala</th>
                <th className="text-end">Ações</th>
              </tr>
            </thead>
            <tbody>
              {sessoes.map((s) => (
                <tr key={s.id}>
                  {/* 👇 Alterado de dataHora para horarioExibicao */}
                  <td>{new Date(s.horarioExibicao).toLocaleString()}</td>
                  <td>{s.filmeNome}</td>
                  <td>Sala {s.salaNumero}</td>
                  <td className="text-end">
                    <button
                      className="btn btn-sm btn-primary me-2"
                      title="Vender Ingresso"
                      // 👇 A MÁGICA ACONTECE AQUI! 👇
                      onClick={() => navigate(`/vendas?sessaoId=${s.id}`)}
                    >
                      <i className="bi bi-ticket-perforated me-1"></i> Vender
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() =>
                        s.id && sessoesService.delete(s.id).then(loadData)
                      }
                      title="Cancelar Sessão"
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
