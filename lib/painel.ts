/** Regras do painel de métricas (`/painel`), só para quem administra o site. */

/** `ADMIN_EMAILS` é uma lista separada por vírgulas, só no `.env` do servidor. */
export function isAdminEmail(email: string | null | undefined, adminEmails: string | undefined): boolean {
  if (!email || !adminEmails) return false;
  const lista = adminEmails
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return lista.includes(email.trim().toLowerCase());
}

/** "+25%", "−10%" ou `null` quando o período anterior não tem dados para comparar. */
export function variacao(atual: number, antes: number): string | null {
  if (antes === 0) return null;
  const pct = Math.round(((atual - antes) / antes) * 100);
  if (pct === 0) return "0%";
  return pct > 0 ? `+${pct}%` : `−${Math.abs(pct)}%`;
}

const EVENTOS: Readonly<Record<string, string>> = {
  search_submitted: "Buscas",
  candle_lit: "Velas acesas",
  liturgy_opened: "Liturgia aberta",
  entry_favorited: "Textos guardados",
  entry_shared: "Compartilhamentos",
  lesson_started: "Lições começadas",
  lesson_completed: "Lições concluídas",
  calendar_subscribed: "Calendário assinado",
  prayer_action: "Cliques em \"Leve para a oração\"",
  leao_confirmar: "Cliques em \"Eu vou!\" (Leão XIV)",
};

export function nomeDoEvento(nome: string): string {
  return EVENTOS[nome] ?? nome;
}

/** O endereço do vídeo a partir do título, igual ao `slugify` da API e do estúdio. */
export function slugDoTitulo(titulo: string): string {
  const simples = titulo.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();
  return simples.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "") || "video";
}

export const STATUS_PEDIDO: Readonly<Record<string, string>> = {
  na_fila: "Na fila",
  gerando: "Gerando",
  aguardando_voz: "Esperando a sua voz",
  pronto: "Pronto",
  erro: "Parou com erro",
  cancelado: "Cancelado",
};

/** Pedido que ainda pode mudar sozinho: o painel se atualiza enquanto houver um. */
export function pedidoEmAndamento(status: string): boolean {
  return status === "na_fila" || status === "gerando";
}

/** Os três estilos de vídeo animado (bonequinhos em 3D): mesmo motor, roteiro diferente. A duração vem do estilo. */
export const ESTILOS_ANIMADOS = [
  { valor: "animado", nome: "Animado E se…?", nota: "uma hipótese que ensina, 60 a 80 s" },
  { valor: "animado_historia", nome: "Animado história", nota: "a vida inteira, do nascimento à santidade, sem limite de tempo" },
  { valor: "animado_eu", nome: "Animado em primeira pessoa", nota: "quem viveu conta, 60 a 80 s" },
] as const;

export function eAnimado(formato: string): boolean {
  return ESTILOS_ANIMADOS.some((estilo) => estilo.valor === formato);
}

/** Todos os modelos de vídeo (Cinema, Catequese, Objeção e os animados) saem com a voz de quem administra. */
export function aceitaVozPropria(formato: string): boolean {
  return formato === "cinema" || formato === "catequese" || formato === "objecao" || eAnimado(formato);
}

/** Quanto o vídeo dura. Na automática, o roteirista decide pelo assunto (1 a 10 minutos). */
export const DURACOES = [
  { valor: "auto", nome: "Conforme o assunto (1 a 10 min)", nota: "" },
  { valor: "curto", nome: "Curto (1 a 2 min)", nota: "Duração: de 1 a 2 minutos de fala." },
  { valor: "medio", nome: "Médio (3 a 5 min)", nota: "Duração: de 3 a 5 minutos de fala." },
  { valor: "longo", nome: "Longo (6 a 10 min)", nota: "Duração: de 6 a 10 minutos de fala." },
] as const;

export function notasComDuracao(notas: string, duracao: string): string {
  const nota = DURACOES.find((opcao) => opcao.valor === duracao)?.nota ?? "";
  return [notas.trim(), nota].filter(Boolean).join("\n");
}
