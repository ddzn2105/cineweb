import { useEffect, useState } from "react";
import type { ISala } from "../../models/cine.model";
import { salaSchema } from "../../models/cine.model";
import { salasService } from "../../services/cine.service"; // fix typo in import if needed
import { Button } from "../../components/Button";
import { Input } from "../../components/Input";

export const SalaPages = () => {
    const [salas, setSalas] = useState<ISala[]>([]);
    const [form, setForm] = useState<Partial<ISala>>({});
    const [errors, setErrors] = useState<Record<string, string>>({});

    useEffect(() => { loadSalas(); }, []);

    const loadSalas = async () => {
        const data = await salasService.findAll();
        setSalas(data);
    };

    const handleSave = async () => {
        const result = salaSchema.safeParse(form);
        if (!result.success) {
            const newErrors: any = {};
            result.error.issues.forEach(i => newErrors[i.path[0]] = i.message);
            setErrors(newErrors);
            return;
        }

        if (form.id) await salasService.update(form.id, result.data as ISala);
        else await salasService.create(result.data as ISala);
        
        setForm({});
        setErrors({});
        loadSalas();
    };

    return (
        <div className="container mt-4">
            <h2 className="mb-4"><i className="bi bi-door-open me-2"></i>Gerenciar Salas</h2>
            <div className="row">
                {/* Form ... */}
                <div className="col-md-4 mb-4">
                    <div className="card p-3 shadow-sm">
                        <Input label="Número" type="number" visible="true" value={String(form.numero || '')} onChange={v => setForm({...form, numero: Number(v)})} error={errors.numero}/>
                        <Input label="Capacidade" type="number" visible="true" value={String(form.capacidade || '')} onChange={v => setForm({...form, capacidade: Number(v)})} error={errors.capacidade}/>
                        <div className="mt-3 d-grid"><Button value="Salvar" onClick={handleSave} /></div>
                    </div>
                </div>
                {/* Tabela ... */}
                <div className="col-md-8">
                    <table className="table table-hover">
                        <thead className="table-light"><tr><th>Número</th><th>Capacidade</th><th className="text-end">Ações</th></tr></thead>
                        <tbody>
                            {salas.map(s => (
                                <tr key={s.id}>
                                    <td>Sala {s.numero}</td>
                                    <td>{s.capacidade} lugares</td>
                                    <td className="text-end">
                                        <button className="btn btn-sm btn-outline-warning me-2" onClick={() => setForm(s)}>
                                            <i className="bi bi-pencil"></i>
                                        </button>
                                        <button className="btn btn-sm btn-outline-danger" onClick={() => s.id && salasService.delete(s.id).then(loadSalas)}>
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