import type {
  IFilme,
  ISala,
  ISessao,
  ILancheCombo,
  IPedido,
  IUsuario,
} from "../models/cine.model";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

class BaseService<T> {
  private endpoint: string;

  constructor(endpoint: string) {
    this.endpoint = endpoint;
  }

  private async request<R>(
    path: string,
    options: RequestInit = {},
  ): Promise<R> {
    const url = `${API_BASE_URL}/${this.endpoint}${path}`;
    const response = await fetch(url, {
      headers: { "Content-Type": "application/json" },
      ...options,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);
      const errorMessage = errorData?.message || response.statusText;
      throw new Error(`Erro: ${errorMessage}`);
    }

    return response.status === 204 ? ({} as R) : response.json();
  }

  findAll(): Promise<T[]> {
    return this.request<T[]>("");
  }

  create(data: Omit<T, "id">): Promise<T> {
    return this.request<T>("", { method: "POST", body: JSON.stringify(data) });
  }

  update(id: number, data: Partial<T>): Promise<T> {
    const { ...dados } = data as any;
    delete dados.id;
    return this.request<T>(`/${id}`, {
      method: "PATCH",
      body: JSON.stringify(dados),
    });
  }

  delete(id: number): Promise<void> {
    return this.request<void>(`/${id}`, { method: "DELETE" });
  }
}

export const filmesService = new BaseService<IFilme>("filme");
export const salasService = new BaseService<ISala>("sala");
export const sessoesService = new BaseService<ISessao>("sessao");
export const lanchesService = new BaseService<ILancheCombo>("lanche-combo");
export const pedidosService = new BaseService<IPedido>("pedido");
export const usuariosService = new BaseService<IUsuario>("usuario");
export const cinemasService = new BaseService<any>("cinema");
