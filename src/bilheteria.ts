import type { ConfigBilheteria, Pedido, Comprovante, EventoInfo } from './tipos.ts';
import { Evento, DadosInvalidosErro, NaoEncontradoErro, PagamentoErro } from './dominio.ts';
import { montarIngressos, calcularTotal } from './preco.ts';
import { direitoAMeia } from './regras.ts';
function comTempoLimite<T>(promessa: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limite = new Promise<never>((_, rejeitar) => {
    timer = setTimeout(() => rejeitar(new Error('tempo esgotado')), ms);
  });
  return Promise.race([promessa, limite]).finally(() => clearTimeout(timer));
}
export class Bilheteria {
  #eventos: Evento[];
  #pagar: ConfigBilheteria['pagar'];
  #limitePagamentoMs: number;
  #reservaId = 0;
  constructor(config: ConfigBilheteria) {
    this.#eventos = [...config.eventos];
    this.#pagar = config.pagar;
    this.#limitePagamentoMs = config.limitePagamentoMs;
  }
  listarEventos(): EventoInfo[] { return this.#eventos.map(evento => evento.info()); }
  async reservar(pedido: Pedido): Promise<Comprovante> {
    if (!pedido || !Array.isArray(pedido.ingressos) || pedido.ingressos.length === 0) {
      throw new DadosInvalidosErro('Pedido sem ingressos');
    }
    const evento = this.#eventos.find(e => e.id === pedido.eventoId);
    if (!evento) throw new NaoEncontradoErro('Evento não encontrado');
    const poltronas = pedido.ingressos.map(pessoa => pessoa.poltrona);
    evento.reservar(poltronas);
    const ingressos = montarIngressos(evento.preco, pedido.ingressos, direitoAMeia);
    const total = calcularTotal(ingressos);
    try {
      await comTempoLimite(this.#pagar(total), this.#limitePagamentoMs);
    } catch {
      evento.liberar(poltronas);
      throw new PagamentoErro('Pagamento recusado ou tempo esgotado');
    }
    return { reservaId: ++this.#reservaId, eventoId: evento.id, ingressos, total };
  }
}
export function criarBilheteria(config: ConfigBilheteria): Bilheteria {
  return new Bilheteria(config);
}
