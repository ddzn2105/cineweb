import { useEffect, useState } from "react";
import type { ILancheCombo } from "../../models/cine.model";
import { lancheSchema } from "../../models/cine.model";
import { lanchesService } from "../../services/cine.service";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";

export const LanchePages = () => {
  const [lanches, setLanches] = useState<ILancheCombo[]>([]);
  const [form, setForm] = useState<Partial<ILancheCombo>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    loadLanches();
  }, []);

  const loadLanches = async () => {
    try {
      const data = await lanchesService.findAll();
      setLanches(data);
    } catch (error) {
      console.error("Erro ao carregar lanches", error);
    }
  };

  const handleSave = async () => {
    // 1. Zod valida os campos que o usuário digitou na tela
    const result = lancheSchema.safeParse(form);
    if (!result.success) {
      const newErrors: any = {};
      result.error.issues.forEach((i) => (newErrors[i.path[0]] = i.message));
      setErrors(newErrors);
      return;
    }

    // 2. Montamos o objeto final, calculando o subTotal automaticamente
    // para satisfazer a regra de negócio do nosso backend NestJS!
    const lancheParaSalvar = {
      ...result.data,
      subTotal: (result.data.valorUnitario || 0) * (result.data.qtUnidade || 0),
    };

    try {
      // 3. Enviamos o objeto completo (agora com subTotal) para a API
      if (form.id) {
        await lanchesService.update(form.id, lancheParaSalvar as ILancheCombo);
      } else {
        await lanchesService.create(lancheParaSalvar as ILancheCombo);
      }

      setForm({});
      setErrors({});
      loadLanches();
    } catch (error) {
      console.error("Erro da API:", error);
    }
  };

  return (
    <div className="container mt-4">
      <h2 className="mb-4">
        <i className="bi bi-cup-straw me-2"></i>Bomboniere
      </h2>
      <div className="row">
        <div className="col-md-4">
          <div className="card p-3 shadow-sm">
            <Input
              label="Nome"
              type="text"
              value={form.nome || ""}
              onChange={(v) => setForm({ ...form, nome: v })}
              error={errors.nome}
              visible="true"
            />
            <Input
              label="Descrição"
              type="text"
              value={form.descricao || ""}
              onChange={(v) => setForm({ ...form, descricao: v })}
              error={errors.descricao}
              visible="true"
            />
            <Input
              label="Valor Unitário (R$)"
              type="number"
              value={String(form.valorUnitario || "")}
              onChange={(v) => setForm({ ...form, valorUnitario: Number(v) })}
              error={errors.valorUnitario}
              visible="true"
            />
            <Input
              label="Qtd. Estoque"
              type="number"
              value={String(form.qtUnidade || "")}
              onChange={(v) => setForm({ ...form, qtUnidade: Number(v) })}
              error={errors.qtUnidade}
              visible="true"
            />

            <div className="mt-3">
              <Button
                value="Salvar Lanche"
                onClick={handleSave}
                variant="primary"
              />
            </div>
          </div>
        </div>
        <div className="col-md-8">
          <div className="table-responsive">
            <table className="table table-striped table-hover">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>Descrição</th>
                  <th>Valor</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {lanches.map((l) => (
                  <tr key={l.id}>
                    <td>{l.nome}</td>
                    <td>{l.descricao}</td>
                    <td>R$ {l.valorUnitario.toFixed(2)}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-warning me-2"
                        onClick={() => setForm(l)}
                      >
                        <i className="bi bi-pencil"></i>
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() =>
                          l.id && lanchesService.delete(l.id).then(loadLanches)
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
    </div>
  );
};
