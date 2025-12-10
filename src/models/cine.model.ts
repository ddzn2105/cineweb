import { z } from 'zod';

// ================== FILME ==================
export interface IFilme {
    id?: string;
    titulo: string;
    sinopse: string;
    duracao: number; // Em minutos
    genero: string;
    classificacao: string;
}

export const filmeSchema = z.object({
    id: z.string().optional(),
    titulo: z.string().min(1, "Título é obrigatório"),
    sinopse: z.string().min(10, "Sinopse deve ter no mínimo 10 caracteres"),
    duracao: z.coerce.number().positive("Duração deve ser maior que 0"),
    genero: z.string().min(1, "Gênero é obrigatório"),
    classificacao: z.string().min(1, "Classificação é obrigatória"),
});

// ================== SALA ==================
export interface ISala {
    id?: string;
    numero: number;
    capacidade: number;
}

export const salaSchema = z.object({
    id: z.string().optional(),
    numero: z.coerce.number().positive("Número deve ser positivo"),
    capacidade: z.coerce.number().positive("Capacidade deve ser positiva"),
});

// ================== SESSÃO ==================
export interface ISessao {
    id?: string;
    filmeId: string; // Relacionamento com Filme
    salaId: string;  // Relacionamento com Sala
    dataHora: string;
    // Campos virtuais para exibição (populados no frontend)
    filmeNome?: string;
    salaNumero?: number;
}

export const sessaoSchema = z.object({
    id: z.string().optional(),
    filmeId: z.string().min(1, "Selecione um filme"),
    salaId: z.string().min(1, "Selecione uma sala"),
    dataHora: z.string().refine((val) => new Date(val) > new Date(), {
        message: "A data da sessão não pode ser retroativa",
    }),
});

// ... (mantenha os códigos anteriores de Filme, Sala e Sessao)

// ================== LANCHE COMBO ==================
export interface ILancheCombo {
    id?: string;
    nome: string;
    descricao: string;
    valorUnitario: number;
    qtUnidade: number; // Estoque ou quantidade no combo
    subtotal?: number; // Campo calculado (para uso no Pedido)
}

export const lancheSchema = z.object({
    id: z.string().optional(),
    nome: z.string().min(1, "Nome é obrigatório"),
    descricao: z.string().min(5, "Descrição deve ter no mínimo 5 caracteres"),
    valorUnitario: z.coerce.number().positive("Valor deve ser positivo"),
    qtUnidade: z.coerce.number().int().nonnegative("Quantidade deve ser não-negativa"),
});

// ================== PEDIDO & INGRESSO ==================
export interface IIngresso {
    id?: string;
    sessaoId: string;
    tipo: 'inteira' | 'meia';
    valor: number;
}

export interface IPedido {
    id?: string;
    qtInteira: number;
    qtMeia: number;
    ingressos: IIngresso[]; // Lista de objetos Ingresso
    lanches: ILancheCombo[]; // Lista de Lanches adicionados
    valorTotal: number;
    sessaoId: string; // Vínculo com a sessão
}

// Schema simplificado para validação do Pedido
export const pedidoSchema = z.object({
    id: z.string().optional(),
    sessaoId: z.string().min(1, "Sessão é obrigatória"),
    qtInteira: z.number().nonnegative(),
    qtMeia: z.number().nonnegative(),
    // Lanches e Ingressos são validados na lógica do componente
});


// ================== USUÁRIO ==================
export interface IUsuario {
    id?: string;
    nome: string;
    email: string;
    senha: string;
    status: 'ativo' | 'inativo';
}

export const usuarioSchema = z.object({
    id: z.string().optional(),
    nome: z.string().min(1, 'O nome é obrigatório').min(3, 'Mínimo 3 caracteres'),
    email: z.string().min(1, 'Email obrigatório').email('Email inválido'),
    senha: z.string().min(1, 'Senha obrigatória').min(6, 'Mínimo 6 caracteres'),
    status: z.enum(['ativo', 'inativo'])
});