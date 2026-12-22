import "server-only";
import { exigirSupabase } from "@/lib/db";

// Prospecção ativa no Google Maps (Perfil da Empresa) com a Places API (New).
// Chave: GOOGLE_PLACES_API_KEY na Vercel. Cada busca lê até 60 empresas (3 páginas de 20),
// descarta as que não servem, pontua as outras e guarda as 10 melhores que ainda não estavam salvas.

const API = "https://places.googleapis.com/v1/places:searchText";
const CAMPOS = [
  "places.id",
  "places.displayName",
  "places.formattedAddress",
  "places.nationalPhoneNumber",
  "places.internationalPhoneNumber",
  "places.websiteUri",
  "places.googleMapsUri",
  "places.businessStatus",
  "places.rating",
  "places.userRatingCount",
  "places.reviews",
  "nextPageToken",
].join(",");

export const STATUS_PROSPECT = ["novo", "contatado", "interessado", "descartado", "cliente"] as const;
export type StatusProspect = (typeof STATUS_PROSPECT)[number];

/**
 * cliente = negócio sem site (venda direta do site);
 * agencia = agência de marketing (parceria white label);
 * quadra = arena ou quadra para alugar (venda do Jogo Marcado, sistema de reserva de quadras).
 */
export const TIPOS_PROSPECT = ["cliente", "agencia", "quadra"] as const;
export type TipoProspect = (typeof TIPOS_PROSPECT)[number];
export const tipoValido = (t?: string | null): TipoProspect => (t === "agencia" || t === "quadra" ? t : "cliente");
export const SEGMENTO_AGENCIA_PADRAO = "agência de marketing digital";
export const SEGMENTO_QUADRA_PADRAO = "quadra de beach tennis";
export { SEGMENTOS_QUADRA } from "./prospeccao-tipos";
import { ehDelivery, MOTIVOS_DESCARTE } from "./prospeccao-tipos";
const SITE_JOGO_MARCADO = "https://www.jogomarcado.com.br";
// Página com o vídeo de 44 s: o WhatsApp mostra a capa do vídeo na prévia do link.
const VIDEO_JOGO_MARCADO = `${SITE_JOGO_MARCADO}/como-funciona`;

export type Prospect = {
  place_id: string;
  nome: string;
  segmento: string;
  local: string;
  endereco: string | null;
  telefone: string | null;
  celular: boolean;
  site: string | null;
  instagram: string | null;
  maps_url: string | null;
  nota_google: number | null;
  avaliacoes: number | null;
  ultima_atividade: string | null;
  pontuacao: number;
  motivos: string[];
  status: StatusProspect;
  tipo: TipoProspect;
  observacao: string | null;
  criado_em: string;
};

type Lugar = {
  id: string;
  displayName?: { text: string };
  formattedAddress?: string;
  nationalPhoneNumber?: string;
  internationalPhoneNumber?: string;
  websiteUri?: string;
  googleMapsUri?: string;
  businessStatus?: string;
  rating?: number;
  userRatingCount?: number;
  reviews?: { publishTime?: string }[];
};

/** Site que na verdade é rede social ou link de bio: conta como "sem site próprio". */
const REDE = /(^|\.)(instagram\.com|instagr\.am|facebook\.com|fb\.com|linktr\.ee|wa\.me|api\.whatsapp\.com|whatsapp\.com|tiktok\.com|ifood\.com\.br|bio\.link|beacons\.ai|linkbio|taplink)/i;

function analisarSite(uri?: string) {
  if (!uri) return { proprio: null as string | null, instagram: null as string | null, rede: false };
  let host = "";
  try {
    host = new URL(uri).hostname.replace(/^www\./, "");
  } catch {
    return { proprio: null, instagram: null, rede: false };
  }
  const instagram = /(^|\.)(instagram\.com|instagr\.am)$/i.test(host) ? uri : null;
  if (REDE.test(host)) return { proprio: null, instagram, rede: true };
  return { proprio: uri, instagram: null, rede: false };
}

function hostDe(uri?: string) {
  try {
    return new URL(uri ?? "").hostname;
  } catch {
    return "";
  }
}

/** Celular brasileiro (WhatsApp provável): DDD + 9 + 8 dígitos. */
function ehCelular(tel?: string) {
  const d = (tel ?? "").replace(/\D/g, "").replace(/^55/, "");
  return d.length === 11 && d[2] === "9";
}

const DIA = 86_400_000;

/**
 * Pontuação de 0 a 100. Regras de corte: precisa estar funcionando, ter telefone e não ter site próprio.
 * Atividade: o Google não informa a data de criação nem da última edição do perfil, então usamos
 * a avaliação mais recente como sinal de que o perfil está vivo, e poucas avaliações como sinal de negócio novo.
 */
export function pontuar(l: Lugar) {
  if (l.businessStatus && l.businessStatus !== "OPERATIONAL") return null;
  const telefone = l.nationalPhoneNumber ?? l.internationalPhoneNumber;
  if (!telefone) return null;
  const site = analisarSite(l.websiteUri);
  if (site.proprio) return null;

  const motivos: string[] = [];
  let p = 0;
  p += 30;
  motivos.push(site.rede ? "Usa rede social no lugar de site" : "Sem site");
  p += 20;
  motivos.push("Telefone no perfil");
  if (/(^|\.)ifood\.com\.br/i.test(hostDe(l.websiteUri))) {
    p += 15;
    motivos.push("Manda o cliente para o iFood");
  }
  const celular = ehCelular(l.nationalPhoneNumber ?? l.internationalPhoneNumber);
  if (celular) {
    p += 10;
    motivos.push("Celular (WhatsApp provável)");
  }
  if (site.instagram) {
    p += 15;
    motivos.push("Instagram no perfil");
  }

  const datas = (l.reviews ?? []).map((r) => Date.parse(r.publishTime ?? "")).filter((n) => !Number.isNaN(n));
  const ultima = datas.length ? Math.max(...datas) : null;
  const dias = ultima ? (Date.now() - ultima) / DIA : null;
  if (dias !== null && dias <= 30) {
    p += 15;
    motivos.push("Avaliação nos últimos 30 dias");
  } else if (dias !== null && dias <= 90) {
    p += 10;
    motivos.push("Avaliação nos últimos 3 meses");
  } else if (dias !== null && dias <= 180) {
    p += 5;
    motivos.push("Avaliação nos últimos 6 meses");
  }
  const n = l.userRatingCount ?? 0;
  if (n > 0 && n <= 40) {
    p += 5;
    motivos.push("Perfil recente (poucas avaliações)");
  } else if (n === 0) {
    p += 3;
    motivos.push("Perfil novo (sem avaliações)");
  }
  if ((l.rating ?? 0) >= 4.3) {
    p += 5;
    motivos.push(`Bem avaliado (${l.rating?.toFixed(1)})`);
  }

  return {
    nome: l.displayName?.text ?? "Sem nome",
    endereco: l.formattedAddress ?? null,
    telefone,
    celular,
    site: l.websiteUri ?? null,
    instagram: site.instagram,
    maps_url: l.googleMapsUri ?? null,
    nota_google: l.rating ?? null,
    avaliacoes: l.userRatingCount ?? null,
    ultima_atividade: ultima ? new Date(ultima).toISOString() : null,
    pontuacao: Math.min(100, p),
    motivos,
  };
}

/**
 * Agências de marketing (parceria white label). Ao contrário dos clientes, ter site é esperado.
 * Corte: funcionando e com telefone. Pontuam mais: celular (WhatsApp), site próprio, perfil ativo e bem avaliado,
 * e tamanho pequeno ou médio (poucas avaliações), que costuma terceirizar desenvolvimento.
 */
export function pontuarAgencia(l: Lugar) {
  if (l.businessStatus && l.businessStatus !== "OPERATIONAL") return null;
  const telefone = l.nationalPhoneNumber ?? l.internationalPhoneNumber;
  if (!telefone) return null;
  const site = analisarSite(l.websiteUri);
  const motivos: string[] = [];
  let p = 20;
  motivos.push("Telefone no perfil");
  const celular = ehCelular(telefone);
  if (celular) {
    p += 30;
    motivos.push("Celular (WhatsApp provável)");
  }
  if (site.proprio) {
    p += 15;
    motivos.push("Tem site próprio");
  }
  if (site.instagram) {
    p += 5;
    motivos.push("Instagram no perfil");
  }
  const datas = (l.reviews ?? []).map((r) => Date.parse(r.publishTime ?? "")).filter((n) => !Number.isNaN(n));
  const ultima = datas.length ? Math.max(...datas) : null;
  const dias = ultima ? (Date.now() - ultima) / DIA : null;
  if (dias !== null && dias <= 90) {
    p += 15;
    motivos.push("Avaliação nos últimos 3 meses");
  } else if (dias !== null && dias <= 180) {
    p += 8;
    motivos.push("Avaliação nos últimos 6 meses");
  }
  const n = l.userRatingCount ?? 0;
  if (n > 0 && n <= 80) {
    p += 10;
    motivos.push("Agência pequena ou média");
  }
  if ((l.rating ?? 0) >= 4.5) {
    p += 5;
    motivos.push(`Bem avaliada (${l.rating?.toFixed(1)})`);
  }
  return {
    nome: l.displayName?.text ?? "Sem nome",
    endereco: l.formattedAddress ?? null,
    telefone,
    celular,
    site: l.websiteUri ?? null,
    instagram: site.instagram,
    maps_url: l.googleMapsUri ?? null,
    nota_google: l.rating ?? null,
    avaliacoes: l.userRatingCount ?? null,
    ultima_atividade: ultima ? new Date(ultima).toISOString() : null,
    pontuacao: Math.min(100, p),
    motivos,
  };
}

/** Site de plataforma de reserva: a arena já usa um sistema concorrente. */
const SISTEMA_RESERVA = /(playtomic|aircourt|easysports|quadrafacil|quadra-facil|reservaquadra|reserveaquadra|agendaquadra|sportbooking|sportsbooking|arenaapp|appdaarena|gestaoesportiva|agendor|booking|calendly|simples\.?agenda|agendamento|reserva)/i;

/**
 * Arenas e quadras (venda do Jogo Marcado). Ter site não elimina: o que importa é falar no WhatsApp
 * e ter movimento. Quem já usa um sistema de reserva online pontua menos (troca é mais difícil).
 */
export function pontuarQuadra(l: Lugar) {
  if (l.businessStatus && l.businessStatus !== "OPERATIONAL") return null;
  const telefone = l.nationalPhoneNumber ?? l.internationalPhoneNumber;
  if (!telefone) return null;
  const site = analisarSite(l.websiteUri);
  const motivos: string[] = [];
  let p = 20;
  motivos.push("Telefone no perfil");
  const celular = ehCelular(telefone);
  if (celular) {
    p += 30;
    motivos.push("Celular (WhatsApp provável)");
  }
  const usaSistema = !!l.websiteUri && SISTEMA_RESERVA.test(l.websiteUri);
  if (usaSistema) {
    motivos.push("Já usa reserva online (troca mais difícil)");
  } else if (site.proprio) {
    p += 5;
    motivos.push("Tem site, sem reserva online aparente");
  } else {
    p += 15;
    motivos.push(site.rede ? "Usa rede social, sem reserva online" : "Sem site nem reserva online");
  }
  if (site.instagram) {
    p += 5;
    motivos.push("Instagram no perfil");
  }
  const datas = (l.reviews ?? []).map((r) => Date.parse(r.publishTime ?? "")).filter((n) => !Number.isNaN(n));
  const ultima = datas.length ? Math.max(...datas) : null;
  const dias = ultima ? (Date.now() - ultima) / DIA : null;
  if (dias !== null && dias <= 30) {
    p += 15;
    motivos.push("Avaliação nos últimos 30 dias");
  } else if (dias !== null && dias <= 90) {
    p += 10;
    motivos.push("Avaliação nos últimos 3 meses");
  }
  const n = l.userRatingCount ?? 0;
  if (n >= 20) {
    p += 10;
    motivos.push(`Movimento (${n} avaliações)`);
  }
  if ((l.rating ?? 0) >= 4.3) {
    p += 5;
    motivos.push(`Bem avaliada (${l.rating?.toFixed(1)})`);
  }
  return {
    nome: l.displayName?.text ?? "Sem nome",
    endereco: l.formattedAddress ?? null,
    telefone,
    celular,
    site: l.websiteUri ?? null,
    instagram: site.instagram,
    maps_url: l.googleMapsUri ?? null,
    nota_google: l.rating ?? null,
    avaliacoes: l.userRatingCount ?? null,
    ultima_atividade: ultima ? new Date(ultima).toISOString() : null,
    pontuacao: Math.min(100, usaSistema ? p - 25 : p),
    motivos,
  };
}

async function buscarPagina(texto: string, token?: string) {
  const chave = process.env.GOOGLE_PLACES_API_KEY;
  if (!chave) throw new Error("GOOGLE_PLACES_API_KEY não configurada na Vercel.");
  const r = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": chave, "X-Goog-FieldMask": CAMPOS },
    body: JSON.stringify({ textQuery: texto, languageCode: "pt-BR", regionCode: "BR", pageSize: 20, ...(token ? { pageToken: token } : {}) }),
    cache: "no-store",
  });
  if (!r.ok) {
    const corpo = await r.text();
    throw new Error(`Google Places respondeu ${r.status}: ${corpo.slice(0, 300)}`);
  }
  return (await r.json()) as { places?: Lugar[]; nextPageToken?: string };
}

export type ResultadoBusca = { lidos: number; aproveitados: number; novos: number; jaSalvos: number; tipo: TipoProspect };

/** Busca ativa: lê até 60 empresas, filtra, pontua e salva as 10 melhores que ainda não estavam na base. */
export async function prospectar(segmento: string, local: string, quantidade = 10, tipo: TipoProspect = "cliente"): Promise<ResultadoBusca> {
  const padrao = tipo === "agencia" ? SEGMENTO_AGENCIA_PADRAO : tipo === "quadra" ? SEGMENTO_QUADRA_PADRAO : "";
  const seg = (segmento.trim() || padrao).slice(0, 80);
  const loc = local.trim().slice(0, 80);
  if (!seg || !loc) throw new Error("Informe o segmento e o local.");
  const texto = `${seg} em ${loc}`;

  const lugares: Lugar[] = [];
  let token: string | undefined;
  for (let pagina = 0; pagina < 3; pagina++) {
    const r = await buscarPagina(texto, token);
    lugares.push(...(r.places ?? []));
    token = r.nextPageToken;
    if (!token) break;
    await new Promise((ok) => setTimeout(ok, 1500)); // o token da próxima página demora um pouco para valer
  }

  const db = exigirSupabase();
  const ids = lugares.map((l) => l.id);
  const { data: existentes, error: e1 } = await db.from("prospects").select("place_id").in("place_id", ids.length ? ids : ["-"]);
  if (e1) throw new Error(`Não consegui ler a base: ${e1.message}`);
  const salvos = new Set((existentes ?? []).map((x) => x.place_id as string));

  const nota = tipo === "agencia" ? pontuarAgencia : tipo === "quadra" ? pontuarQuadra : pontuar;
  const avaliados = lugares
    .map((l) => ({ id: l.id, p: nota(l) }))
    .filter((x): x is { id: string; p: NonNullable<ReturnType<typeof pontuar>> } => !!x.p);
  const novos = avaliados
    .filter((x) => !salvos.has(x.id))
    .sort((a, b) => b.p.pontuacao - a.p.pontuacao || Date.parse(b.p.ultima_atividade ?? "0") - Date.parse(a.p.ultima_atividade ?? "0"))
    .slice(0, quantidade);

  if (novos.length) {
    const { error } = await db.from("prospects").insert(novos.map((x) => ({ place_id: x.id, segmento: seg, local: loc, tipo, ...x.p })));
    if (error) throw new Error(`Não consegui salvar: ${error.message}`);
  }
  return { lidos: lugares.length, aproveitados: avaliados.length, novos: novos.length, jaSalvos: avaliados.length - avaliados.filter((x) => !salvos.has(x.id)).length, tipo };
}

export async function listarProspects(f: { segmento?: string; local?: string; status?: string; tipo?: TipoProspect }) {
  let q = exigirSupabase().from("prospects").select("*").eq("tipo", f.tipo ?? "cliente").order("pontuacao", { ascending: false }).order("criado_em", { ascending: false }).limit(1000);
  if (f.segmento) q = q.ilike("segmento", `%${f.segmento}%`);
  if (f.local) q = q.ilike("local", `%${f.local}%`);
  if (f.status && (STATUS_PROSPECT as readonly string[]).includes(f.status)) q = q.eq("status", f.status);
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  return (data ?? []) as Prospect[];
}

export async function mudarStatusProspect(placeId: string, status: StatusProspect, motivo?: string) {
  const observacao = status === "descartado" && (MOTIVOS_DESCARTE as readonly string[]).includes(motivo ?? "") ? { observacao: motivo } : {};
  const { error } = await exigirSupabase().from("prospects").update({ status, ...observacao, atualizado_em: new Date().toISOString() }).eq("place_id", placeId);
  if (error) throw new Error(error.message);
}

/* ---------- modo abordagem ---------- */

const DIAS_ACOMPANHAR = 2;

export type ItemFila = Prospect & { etapa: "primeira" | "acompanhamento"; tentativas: number; contatado_em: string | null };

/** Fila do dia: primeiro os acompanhamentos vencidos, depois os novos por pontuação. Pulados vão para o fim. */
export async function filaAbordagem(f: { segmento?: string; local?: string; tipo?: TipoProspect }) {
  const db = exigirSupabase();
  const limite = new Date(Date.now() - DIAS_ACOMPANHAR * DIA).toISOString();
  // começo do dia em Brasília (UTC-3)
  const inicioDia = new Date(Math.floor((Date.now() - 3 * 3600_000) / DIA) * DIA + 3 * 3600_000).toISOString();
  const tipo = f.tipo ?? "cliente";
  let qAcomp = db.from("prospects").select("*").eq("tipo", tipo).eq("status", "contatado").eq("tentativas", 1).lte("contatado_em", limite);
  let qNovos = db.from("prospects").select("*").eq("tipo", tipo).eq("status", "novo");
  if (f.segmento) {
    qAcomp = qAcomp.ilike("segmento", `%${f.segmento}%`);
    qNovos = qNovos.ilike("segmento", `%${f.segmento}%`);
  }
  if (f.local) {
    qAcomp = qAcomp.ilike("local", `%${f.local}%`);
    qNovos = qNovos.ilike("local", `%${f.local}%`);
  }
  const [acomp, novos, hoje] = await Promise.all([
    qAcomp.order("contatado_em", { ascending: true }).limit(50),
    qNovos.order("pulado_em", { ascending: true, nullsFirst: true }).order("pontuacao", { ascending: false }).limit(50),
    db.from("prospects").select("place_id", { count: "exact", head: true }).gte("contatado_em", inicioDia),
  ]);
  if (acomp.error) throw new Error(acomp.error.message);
  if (novos.error) throw new Error(novos.error.message);
  const fila: ItemFila[] = [
    ...(acomp.data ?? []).map((p) => ({ ...(p as ItemFila), etapa: "acompanhamento" as const })),
    ...(novos.data ?? []).map((p) => ({ ...(p as ItemFila), etapa: "primeira" as const })),
  ];
  return { fila, enviadosHoje: hoje.count ?? 0 };
}

/** Site modelo que combina com o segmento: o cliente vê algo pronto antes de comprar. */
export function modeloDoSegmento(segmento: string): { link: string; tipo: string | null } {
  const s = segmento.toLowerCase();
  if (/personal|academia|treino|fitness|crossfit|pilates/.test(s)) return { link: "https://personal.kriai.online", tipo: "personal trainer" };
  if (/barbe|salão|salao|cabel|beleza|estética|estetica|unha|manicure/.test(s)) return { link: "https://barbearia.kriai.online", tipo: "barbearia" };
  if (/bolo|confeit|doce|padaria|café|cafe|brigadeiro/.test(s)) return { link: "https://bolos.kriai.online", tipo: "confeitaria" };
  if (/imóve|imove|imobili|corretor|corretora/.test(s)) return { link: "https://corretor.kriai.online", tipo: "corretor de imóveis" };
  if (/fisio|clínica|clinica|consult|dent|odonto|psic|nutri|terapia|saúde|saude/.test(s)) return { link: "https://fisio.kriai.online", tipo: "clínica de fisioterapia" };
  if (ehDelivery(s)) return { link: "https://pizzaria.kriai.online", tipo: "pizzaria" };
  return { link: "https://www.kriai.online/portfolio", tipo: null };
}

export function mensagemAbordagem(
  p: Pick<Prospect, "nome" | "segmento" | "local"> & { instagram?: string | null; tipo?: TipoProspect | string | null },
  etapa: "primeira" | "acompanhamento",
) {
  if (p.tipo === "agencia") return mensagemAgencia(p.nome, etapa);
  if (p.tipo === "quadra") return mensagemQuadra(p.nome, etapa);
  if (ehDelivery(p.segmento)) return mensagemDelivery(p.nome, etapa);
  if (ehSalao(p.segmento)) return mensagemSalao(p.nome, etapa);
  const m = modeloDoSegmento(p.segmento);
  const modelo = m.tipo ? `Olha o modelo que a gente fez pra ${m.tipo}: ${m.link}` : `Olha alguns modelos que a gente já fez: ${m.link}`;
  if (etapa === "acompanhamento") {
    return `Oi, pessoal da ${p.nome}! Conseguiram ver o modelo? ${m.link} O de vocês fica assim, com o nome, as fotos e os serviços de vocês, por 12x de R$ 37,90 no cartão ou R$ 347,90 no Pix, por um ano inteiro, com hospedagem e ajustes inclusos. Se fizer sentido, é só me chamar. Se não for o momento, sem problema!`;
  }
  const oferta = `${modelo}\n\nO de vocês fica assim, com o nome, as fotos, os serviços e o botão do WhatsApp, no ar no mesmo dia. Sai por 12x de R$ 37,90 no cartão ou R$ 347,90 no Pix, o ano inteiro, com hospedagem e ajustes inclusos. Quer que eu monte o de vocês?`;
  if (p.instagram) {
    return `Oi! Vi a ${p.nome} no Google e no Instagram e notei que não tem um site onde o cliente veja serviços, horários e fotos antes de chamar.\n\n${oferta}`;
  }
  return `Oi! Vi a ${p.nome} no Google e não encontrei um site de vocês, um lugar onde o cliente veja serviços, horários e fotos antes de chamar.\n\n${oferta}`;
}

/**
 * Delivery: a primeira mensagem só pergunta, sem link e sem preço. O assunto é a diferença entre
 * o preço no iFood e o preço direto: ou o cliente paga a comissão, ou o restaurante absorve.
 * A resposta escolhe a próxima fala em respostasDelivery.
 */
export function mensagemDelivery(nome: string, etapa: "primeira" | "acompanhamento") {
  if (etapa === "acompanhamento") {
    return `Oi! Aqui é o Sérgio, da Kriai, de novo. Perguntei do preço porque já vi o mesmo prato a R$ 27 no iFood e a R$ 22 direto com o restaurante. Muito cliente nem sabe que direto sai mais barato.\n\nEu faço um cardápio próprio que mostra isso: a pessoa monta o pedido e chega pronto no WhatsApp de vocês, sem comissão. Posso mostrar um funcionando? Se não for o momento, sem problema!`;
  }
  return `Oi! Aqui é o Sérgio, da Kriai. Uma pergunta rápida sobre a ${nome}: vocês vendem pelo iFood também? O preço lá é o mesmo de quem pede direto no WhatsApp?`;
}

/** Falas prontas para continuar a conversa com um delivery, conforme o que a pessoa respondeu. */
export function respostasDelivery(segmento: string) {
  const link = modeloDoSegmento(segmento).link;
  return [
    { rotulo: "No iFood é mais caro", texto: "Pois é, e quem paga essa diferença é o cliente de vocês. O pior é que muita gente nem sabe que direto sai mais barato, porque só vê o preço do aplicativo.\n\nEu faço um cardápio próprio pra resolver isso: o cliente vê o preço direto, monta o pedido e chega pronto no WhatsApp de vocês, sem comissão. O iFood continua trazendo gente nova. Quer ver um funcionando?" },
    { rotulo: "É o mesmo preço", texto: "Então a comissão sai do bolso de vocês, né? Num pedido de R$ 27, com uns 15% de taxa, são uns R$ 4 que ficam no aplicativo. No plano com entrega deles, passa de R$ 6.\n\nEu faço um cardápio próprio pro cliente que já compra sempre: ele monta o pedido e chega pronto no WhatsApp de vocês, sem comissão. Quer ver um funcionando?" },
    { rotulo: "Só WhatsApp", texto: "Boa, aí não tem comissão. E vocês anotam o pedido na mão e somam o total?\n\nEu faço um cardápio em que o cliente monta tudo sozinho e chega escrito no WhatsApp de vocês: o que ele quer, o endereço e o total. Quer ver um funcionando?" },
    { rotulo: "Quer ver", texto: `Boa! Esse é um modelo de pizzaria, faz um pedido de teste aí: ${link}\n\nO de vocês fica com o nome, as fotos, os itens e os preços de vocês. O que você achou?` },
    { rotulo: "Vai deixar pra depois", texto: "Tranquilo! Só um ponto pra pensar: em abril de 2027 começa a cobrança de um imposto novo de 5% sobre a receita das grandes plataformas digitais. Ninguém sabe ainda quanto disso vai ser repassado, mas a conta pode chegar em quem vende por elas.\n\nQuem já tiver o cliente acostumado a pedir direto sente menos. Posso te chamar em janeiro?" },
  ];
}

/** Salão de beleza (não barbearia): a oferta é o agendamento online, não o site. */
export function ehSalao(segmento: string) {
  const s = segmento.toLowerCase();
  if (/barbe/.test(s)) return false;
  return /salão|salao|cabel|beleza|estética|estetica|unha|manicure|hair|escova/.test(s) || /\bcach(os?|ead[oa]s?)\b/.test(s);
}

export function mensagemSalao(nome: string, etapa: "primeira" | "acompanhamento") {
  if (etapa === "acompanhamento") {
    return `Oi! Aqui é o Sérgio, da Kriai, de novo. Conseguiram pensar no agendamento online pro ${nome}? A cliente marca sozinha pelo celular e vocês param de responder mensagem só pra marcar horário.\n\nSe fizer sentido, me chama que eu mostro como ficaria. Se não for o momento, sem problema!`;
  }
  return `Oi! Tudo bem? Sou o Sérgio, da Kriai. Vi o perfil de ${nome} no Google e pensei em vocês.\n\nA gente cria um agendamento online com o nome do salão: a cliente escolhe o serviço e o horário pelo celular, e vocês veem tudo organizado, sem o vai e vem de mensagem pra marcar. Fica pronto rápido.\n\nPosso mostrar como ficaria o de vocês?`;
}

/** Arenas e quadras: a oferta é o Jogo Marcado (reserva online + jogo aberto), com 3 dias grátis. */
export function mensagemQuadra(nome: string, etapa: "primeira" | "acompanhamento") {
  if (etapa === "acompanhamento") {
    return `Oi, pessoal da ${nome}! Conseguiram ver o vídeo do Jogo Marcado? ${VIDEO_JOGO_MARCADO}\n\nCadastrar as quadras e os horários leva poucos minutos, e dá pra testar 3 dias grátis, sem cartão. Se quiserem, eu ajudo a configurar. Se não for o momento, sem problema!`;
  }
  return `Oi, pessoal da ${nome}! Tudo bem? Sou o Sérgio, do Jogo Marcado.\n\nÉ um sistema de reserva de quadras: o jogador vê os horários livres e reserva sozinho pelo celular, e vocês acompanham tudo numa agenda, sem ficar respondendo mensagem só pra marcar horário.\n\nE tem o jogo aberto: faltou gente, o pessoal do clube pede pra entrar e completa o time, o que ajuda a encher horário vazio.\n\nFiz um vídeo de 44 segundos mostrando como funciona: ${VIDEO_JOGO_MARCADO}\n\nDá pra testar 3 dias grátis, sem cartão. Posso mostrar como ficaria a ${nome} lá dentro?`;
}

/** Parceria white label: a agência vende, a Kriai desenvolve por trás com a marca da agência. */
export function mensagemAgencia(nome: string, etapa: "primeira" | "acompanhamento") {
  const portfolio = "https://www.kriai.online/portfolio";
  if (etapa === "acompanhamento") {
    return `Oi, pessoal da ${nome}! Conseguiram dar uma olhada no nosso portfólio? ${portfolio}\n\nSe aparecer um projeto de site, landing page ou sistema que vocês não queiram fazer aí dentro, a gente desenvolve com a marca de vocês e no valor combinado. Sem compromisso!`;
  }
  return `Oi, pessoal da ${nome}! Tudo bem? Sou o Sérgio, da Kriai. A gente desenvolve landing pages, sites e sistemas sob medida.\n\nDá uma olhada em alguns trabalhos nossos: ${portfolio}\n\nEstou buscando parceria com agências: vocês vendem para os clientes de vocês e a gente desenvolve por trás, com a marca de vocês (white label), prazo combinado e um valor fechado entre a gente.\n\nFaz sentido conversar?`;
}

export async function registrarEnvio(placeId: string) {
  const db = exigirSupabase();
  const { data, error } = await db.from("prospects").select("tentativas, status").eq("place_id", placeId).maybeSingle();
  if (error || !data) throw new Error(error?.message ?? "Lead não encontrado");
  const agora = new Date().toISOString();
  const { error: e2 } = await db
    .from("prospects")
    .update({
      tentativas: (data.tentativas ?? 0) + 1,
      contatado_em: agora,
      status: data.status === "novo" ? "contatado" : data.status,
      atualizado_em: agora,
    })
    .eq("place_id", placeId);
  if (e2) throw new Error(e2.message);
}

export async function pularProspect(placeId: string) {
  const { error } = await exigirSupabase().from("prospects").update({ pulado_em: new Date().toISOString() }).eq("place_id", placeId);
  if (error) throw new Error(error.message);
}
