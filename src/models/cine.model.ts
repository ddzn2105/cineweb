import { z } from "zod";

// ================== FILME ==================
export interface IFilme {
  id?: number;
  titulo: string;
  sinopse: string;
  duracao: number;
  genero: string;
  classificacao: string;
}

export const filmeSchema = z.object({
  id: z.number().optional(),
  titulo: z.string().min(1, "Título é obrigatório"),
  sinopse: z.string().min(10, "Sinopse deve ter no mínimo 10 caracteres"),
  duracao: z.coerce.number().positive("Duração deve ser maior que 0"),
  genero: z.string().min(1, "Gênero é obrigatório"),
  classificacao: z.string().min(1, "Classificação é obrigatória"),
});

// ================== SALA ==================
export interface ISala {
  id?: number;
  numero: number;
  capacidade: number;
  cinemaId: number;
}

export const salaSchema = z.object({
  id: z.number().optional(),
  numero: z.coerce.number().positive("Número deve ser positivo"),
  capacidade: z.coerce.number().positive("Capacidade deve ser positiva"),
  cinemaId: z.coerce.number().min(1, "Selecione um cinema"),
});

// ================== SESSÃO ==================
export interface ISessao {
  id?: number;
  filmeId: number;
  salaId: number;
  horarioExibicao: string;

  // Campos virtuais
  filmeNome?: string;
  salaNumero?: number;
}

export const sessaoSchema = z.object({
  id: z.number().optional(),
  filmeId: z.coerce.number().min(1, "Selecione um filme"),
  salaId: z.coerce.number().min(1, "Selecione uma sala"),
  horarioExibicao: z.string().refine((val) => new Date(val) > new Date(), {
    message: "A data da sessão não pode ser retroativa",
  }),
});

// ================== LANCHE COMBO ==================
export interface ILancheCombo {
  id?: number;
  nome: string;
  descricao: string;
  valorUnitario: number;
  qtUnidade: number;
  subTotal?: number;
}

export const lancheSchema = z.object({
  id: z.number().optional(),
  nome: z.string().min(1, "Nome é obrigatório"),
  descricao: z.string().min(5, "Descrição deve ter no mínimo 5 caracteres"),
  valorUnitario: z.coerce.number().positive("Valor deve ser positivo"),
  qtUnidade: z.coerce
    .number()
    .int()
    .nonnegative("Quantidade deve ser não-negativa"),
});

// ================== PEDIDO & INGRESSO ==================
export interface IIngresso {
  id?: number;
  sessaoId: number;
  valorInteira: number;
  valorMeia: number;
}

export interface IPedido {
  id?: number;
  qtInteira: number;
  qtMeia: number;
  valorTotal: number;
  ingressos: IIngresso[];
  lanches: ILancheCombo[];
}

export const pedidoSchema = z.object({
  id: z.number().optional(),
  qtInteira: z.coerce.number().nonnegative(),
  qtMeia: z.coerce.number().nonnegative(),
  valorTotal: z.coerce.number().nonnegative(),
});

// ================== CINEMA ==================
export interface ICinema {
  id?: number;
  nome: string;
  endereco: string;
}

export const cinemaSchema = z.object({
  id: z.number().optional(),
  nome: z.string().min(1, "O nome do cinema é obrigatório"),
  endereco: z.string().min(5, "O endereço deve ter pelo menos 5 caracteres"),
});

// ================== USUÁRIO ==================
export interface IUsuario {
  id?: string;
  nome: string;
  email: string;
  senha: string;
  status: "ativo" | "inativo";
}

export const usuarioSchema = z.object({
  id: z.string().optional(),
  nome: z.string().min(1, "O nome é obrigatório").min(3, "Mínimo 3 caracteres"),
  email: z.string().min(1, "Email obrigatório").email("Email inválido"),
  senha: z.string().min(1, "Senha obrigatória").min(6, "Mínimo 6 caracteres"),
  status: z.enum(["ativo", "inativo"]),
});
