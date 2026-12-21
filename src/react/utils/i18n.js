import {interpolate} from './status';

// Texts come from the `monitor` translation store; the pt-BR fallback keeps the page readable before the
// translation rows exist.
const FALLBACK = {
  title: {
    page: 'Situação dos serviços',
    staleAt: 'Situação de {time}',
    services: 'Serviços',
    incidents: 'Quedas recentes (30 dias)',
    help: 'Sobre esta página',
    tech: 'Detalhes técnicos',
  },
  message: {
    summaryOk: 'Todos os serviços funcionando',
    summaryDegraded: 'Instabilidade em {n} serviço(s)',
    summaryOneDown: '{service} fora do ar',
    summaryManyDown: '{n} serviços fora do ar',
    summaryNoData: 'Sem leitura dos serviços',
    readAt: 'Atualizado às {time} · há {n} min',
    stale: 'Não conseguimos atualizar agora. Mostrando a última leitura.',
    loadError: 'Não foi possível carregar a situação',
    noIncidents: 'Nenhuma queda nos últimos 30 dias',
    noServices: 'Nenhum serviço para mostrar',
    helpBody:
      'Esta página mostra se os nossos serviços estão funcionando e as quedas dos últimos 30 dias. ' +
      'A situação é atualizada a cada minuto enquanto a página está aberta.',
    history: 'Histórico de 30 dias',
    startedAt: 'Início {time}',
    durationMinutes: '{n} min',
    durationHours: '{h} h {m} min',
  },
  label: {
    refresh: 'Atualizar',
    retry: 'Tentar de novo',
    close: 'Fechar',
    fullView: 'Visão completa',
    internal: 'Interno',
    ongoing: 'Em andamento',
    resolved: 'Resolvida',
    statusOk: 'Funcionando',
    statusDegraded: 'Instável',
    statusDown: 'Fora do ar',
    statusUnknown: 'Sem leitura',
    host: 'Servidor',
    version: 'Versão',
    latency_ms: 'Latência',
  },
};

export const tt = (type, key, params) => {
  const translated = global.t?.t?.('monitor', type, key);
  const sentence = translated && translated !== key ? translated : FALLBACK[type]?.[key] || key;
  return interpolate(sentence, params);
};
