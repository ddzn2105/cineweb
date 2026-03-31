import { useEffect, useState } from "react";
import type { IFilme } from "../../models/cine.model";
import { filmeSchema } from "../../models/cine.model";
import { filmesService } from "../../services/cine.service";
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select"; // 👈 Importamos o Select!

export const FilmePages = () => {
  const [filmes, setFilmes] = useState<IFilme[]>([]);
  const [form, setForm] = useState<Partial<IFilme>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  // 👇 Lista de gêneros exatamente igual ao enum do Prisma
  const generosOpcoes = [
    { value: "ACAO", label: "Ação" },
    { value: "COMEDIA", label: "Comédia" },
    { value: "DRAMA", label: "Drama" },
    { value: "TERROR", label: "Terror" },
    { value: "ROMANCE", label: "Romance" },
    { value: "FICCAO_CIENTIFICA", label: "Ficção Científica" },
    { value: "ANIMACAO", label: "Animação" },
    { value: "DOCUMENTARIO", label: "Documentário" },
    { value: "THRILLER", label: "Thriller" },
    { value: "AVENTURA", label: "Aventura" },
  ];

  useEffect(() => {
    loadFilmes();
  }, []);

  const loadFilmes = async () => {
    try {
      const data = await filmesService.findAll();
      setFilmes(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleChange = (campo: keyof IFilme, valor: string | number) => {
    setForm((prev) => ({ ...prev, [campo]: valor }));
    if (errors[campo]) {
      setErrors((prev) => {
        const n = { ...prev };
        delete n[campo];
        return n;
      });
    }
  };

  const handleSave = async () => {
    const result = filmeSchema.safeParse(form);
    if (!result.success) {
      const newErrors: any = {};
      result.error.issues.forEach((i) => (newErrors[i.path[0]] = i.message));
      setErrors(newErrors);
      return;
    }

    try {
      if (form.id) await filmesService.update(form.id, result.data as IFilme);
      else await filmesService.create(result.data as IFilme);
      setForm({});
      setErrors({});
      loadFilmes();
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id: number) => {
    // Ajustado para number caso o id seja numérico
    if (confirm("Excluir este filme?"))
      await filmesService.delete(id).then(loadFilmes);
  };

  return (
    <div className="container mt-4">
      <h2 className="mb-4">
        <i className="bi bi-film me-2"></i>Gerenciar Filmes
      </h2>
      <div className="row">
        <div className="col-md-4 mb-4">
          <div className="card p-3 shadow-sm">
            <h5 className="card-title mb-3">Cadastro</h5>

            <Input
              label="Título"
              type="text"
              visible="true"
              value={form.titulo || ""}
              onChange={(v) => handleChange("titulo", v)}
              error={errors.titulo}
            />
            <Input
              label="Sinopse"
              type="text"
              visible="true"
              value={form.sinopse || ""}
              onChange={(v) => handleChange("sinopse", v)}
              error={errors.sinopse}
            />
            <Input
              label="Duração (min)"
              type="number"
              visible="true"
              value={String(form.duracao || "")}
              onChange={(v) => handleChange("duracao", Number(v))}
              error={errors.duracao}
            />

            {/* 👇 Trocamos o Input de Gênero por este Select */}
            <div className="mb-3">
              <Select
                id="genero"
                label="Gênero"
                value={form.genero || ""}
                onChange={(v) => handleChange("genero", v)}
                options={[
                  { value: "", label: "Selecione um gênero..." },
                  ...generosOpcoes,
                ]}
                error={errors.genero}
              />
            </div>

            <Input
              label="Classificação"
              type="text"
              visible="true"
              value={form.classificacao || ""}
              onChange={(v) => handleChange("classificacao", v)}
              error={errors.classificacao}
            />

            <div className="mt-3 d-grid">
              <Button
                value={form.id ? "Atualizar" : "Salvar"}
                onClick={handleSave}
                variant={form.id ? "warning" : "primary"}
              />
            </div>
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

        <div className="col-md-8">
          <div className="card shadow-sm">
            <div className="card-body p-0">
              <table className="table table-hover mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Título</th>
                    <th>Gênero</th>
                    <th>Duração</th>
                    <th className="text-end">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filmes.map((f) => (
                    <tr key={f.id}>
                      <td>{f.titulo}</td>
                      {/* Opcional: Mostrar o label amigável na tabela ao invés de FICCAO_CIENTIFICA */}
                      <td>
                        {generosOpcoes.find((g) => g.value === f.genero)
                          ?.label || f.genero}
                      </td>
                      <td>{f.duracao} min</td>
                      <td className="text-end">
                        <button
                          className="btn btn-sm btn-outline-warning me-2"
                          onClick={() => setForm(f)}
                          title="Editar"
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => f.id && handleDelete(f.id as number)}
                          title="Excluir"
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
    </div>
  );
};
