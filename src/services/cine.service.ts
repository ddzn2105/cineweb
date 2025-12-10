import type { IFilme, ISala, ISessao, ILancheCombo, IPedido } from "../models/cine.model";
// ... (código existente)
import type { IUsuario } from "../models/cine.model";

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

class BaseService<T> {
    private endpoint: string;

    constructor(endpoint: string) {
        this.endpoint = endpoint;
    }

    private async request<R>(path: string, options: RequestInit = {}): Promise<R> {
        const url = `${API_BASE_URL}/${this.endpoint}${path}`;
        const response = await fetch(url, {
            headers: { 'Content-Type': 'application/json' },
            ...options,
        });
        if (!response.ok) throw new Error(`Erro: ${response.statusText}`);
        return response.status === 204 ? ({} as R) : response.json();
    }

    findAll(): Promise<T[]> { return this.request<T[]>(''); }
    create(data: Omit<T, 'id'>): Promise<T> { 
        return this.request<T>('', { method: 'POST', body: JSON.stringify(data) }); 
    }
    update(id: string, data: Partial<T>): Promise<T> {
        const { ...dados } = data as any;
        delete dados.id; // Garante que ID não vai no body
        return this.request<T>(`/${id}`, { method: 'PUT', body: JSON.stringify(dados) });
    }
    delete(id: string): Promise<void> { return this.request<void>(`/${id}`, { method: 'DELETE' }); }
}

export const filmesService = new BaseService<IFilme>('filmes');
export const salasService = new BaseService<ISala>('salas');
export const sessoesService = new BaseService<ISessao>('sessoes');
export const lanchesService = new BaseService<ILancheCombo>('lanches');
export const pedidosService = new BaseService<IPedido>('pedidos');
export const usuariosService = new BaseService<IUsuario>('usuarios');