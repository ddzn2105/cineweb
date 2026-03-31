import { useEffect, useState } from "react";
import type { ISala } from "../../models/cine.model";
import { salaSchema } from "../../models/cine.model";
import { salasService, cinemasService } from "../../services/cine.service";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";

export const SalaPages = () => {
  const [salas, setSalas] = useState<ISala[]>([]);
  const [form, setForm] = useState<Partial<ISala>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [cinemas, setCinemas] = useState<any[]>([]);

  // REMOVIDO: const [cinemaId, setCinemaId] = useState<number>(0);
  // Agora o cinemaId vive dentro da variável 'form' junto com os outros!

  useEffect(() => {
    loadSalas();
    carregarCinemas();
  }, []);

  const carregarCinemas = async () => {
    try {
      const dados = await cinemasService.findAll();
      setCinemas(dados);
    } catch (error) {
      console.error("Erro ao buscar cinemas:", error);
    }
  };

  const loadSalas = async () => {
    const data = await salasService.findAll();
    setSalas(data);
  };

  const handleSave = async () => {
    setErrors({}); // Limpa os erros antes de tentar de novo

    // O form agora tem tudo: numero, capacidade E cinemaId
    const result = salaSchema.safeParse(form);

    if (!result.success) {
      const newErrors: any = {};
      result.error.issues.forEach((i) => (newErrors[i.path[0]] = i.message));
      setErrors(newErrors);
      return; // O fantasma morava aqui!
    }

    try {
      if (form.id) {
        await salasService.update(form.id, result.data as ISala);
      } else {
        await salasService.create(result.data as ISala);
      }

      setForm({});
      setErrors({});
      loadSalas();
      alert("Sala salva com sucesso!"); // Opcional: feedback legal pro usuário
    } catch (error: any) {
      alert("Erro do Backend: " + error.message);
    }
  };

  return (
    <div className="container mt-4">
      <h2 className="mb-4">
        <i className="bi bi-door-open me-2"></i>Gerenciar Salas
      </h2>
      <div className="row">
        {/* Form ... */}
        <div className="col-md-4 mb-4">
          <div className="card p-3 shadow-sm">
            {/* O Select foi ajustado para salvar direto no 'form' e mostrar erros */}
            <div className="mb-3">
              <label className="form-label">Cinema</label>
              <select
                className={`form-select ${errors.cinemaId ? "is-invalid" : ""}`}
                value={form.cinemaId || 0}
                onChange={(e) =>
                  setForm({ ...form, cinemaId: Number(e.target.value) })
                }
              >
                <option value="0">Selecione um Cinema</option>
                {cinemas.map((cinema) => (
                  <option key={cinema.id} value={cinema.id}>
                    {cinema.nome}
                  </option>
                ))}
              </select>
              {errors.cinemaId && (
                <div className="invalid-feedback">{errors.cinemaId}</div>
              )}
            </div>

            <Input
              label="Número"
              type="number"
              visible="true"
              value={String(form.numero || "")}
              onChange={(v) => setForm({ ...form, numero: Number(v) })}
              error={errors.numero}
            />

            <Input
              label="Capacidade"
              type="number"
              visible="true"
              value={String(form.capacidade || "")}
              onChange={(v) => setForm({ ...form, capacidade: Number(v) })}
              error={errors.capacidade}
            />

            <div className="mt-3 d-grid">
              <Button value="Salvar" onClick={handleSave} />
            </div>
            {/* Botão extra útil para limpar o formulário se o usuário desistir de editar */}
            {form.id && (
              <div className="mt-2 d-grid">
                <button
                  className="btn btn-secondary"
                  onClick={() => setForm({})}
                >
                  Cancelar Edição
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Tabela ... */}
        <div className="col-md-8">
          <table className="table table-hover">
            <thead className="table-light">
              <tr>
                <th>Número</th>
                <th>Capacidade</th>
                {/* Dica: Você pode mostrar de qual cinema é essa sala aqui depois! */}
                <th className="text-end">Ações</th>
              </tr>
            </thead>
            <tbody>
              {salas.map((s) => (
                <tr key={s.id}>
                  <td>Sala {s.numero}</td>
                  <td>{s.capacidade} lugares</td>
                  <td className="text-end">
                    <button
                      className="btn btn-sm btn-outline-warning me-2"
                      // Quando clica em editar, já carrega o cinemaId da sala também!
                      onClick={() => setForm(s)}
                    >
                      <i className="bi bi-pencil"></i>
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() =>
                        s.id && salasService.delete(s.id).then(loadSalas)
                      }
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
