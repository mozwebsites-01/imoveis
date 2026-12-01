export const TRANSACTION = { SALE: "Venda", RENT: "Aluguer" } as const;
export const PROPERTY_STATUS: Record<string, string> = {
  DRAFT: "Rascunho", AVAILABLE: "Disponível", RESERVED: "Reservado", NEGOTIATION: "Em negociação",
  SOLD: "Vendido", RENTED: "Arrendado", ARCHIVED: "Arquivado",
};
export const SUBMISSION_STATUS: Record<string, string> = {
  RECEIVED: "Recebido", REVIEW: "Em análise", PENDING_INFO: "Informações pendentes", NEGOTIATION: "Em negociação",
  APPROVED: "Aprovado", REJECTED: "Recusado", PUBLISHED: "Publicado",
};
export const SUBMISSION_GOAL: Record<string, string> = {
  SELL_SUPPORT: "Apoio para vender", RENT_SUPPORT: "Apoio para arrendar", COMPANY_BUY: "Proposta de aquisição pela empresa",
};
export const VISIT_STATUS: Record<string, string> = {
  PENDING: "Pendente", CONFIRMED: "Confirmada", RESCHEDULED: "Reagendada", DONE: "Concluída", CANCELLED: "Cancelada",
};
export const LEAD_STAGES: { key: string; label: string }[] = [
  { key: "NEW", label: "Novo contacto" }, { key: "CONTACTED", label: "Contactado" },
  { key: "QUALIFIED", label: "Qualificado" }, { key: "VISIT", label: "Visita agendada" },
  { key: "NEGOTIATION", label: "Em negociação" }, { key: "PROPOSAL", label: "Proposta apresentada" },
  { key: "WON", label: "Negócio concluído" }, { key: "LOST", label: "Sem seguimento" },
];
export const CONDITION: Record<string, string> = { NEW: "Novo", GOOD: "Bom estado", RENOVATE: "Para renovar" };
export const PROVINCES = ["Maputo Província", "Maputo Cidade", "Gaza", "Inhambane", "Sofala", "Manica", "Tete", "Zambézia", "Nampula", "Cabo Delgado", "Niassa"];
export const CONTACT_SUBJECTS = [
  "Quero comprar", "Quero alugar", "Quero vender", "Quero apresentar um imóvel à empresa", "Quero agendar uma visita", "Outras informações",
];
export const ROLE_LABEL: Record<string, string> = {
  SUPERADMIN: "Superadministrador", ADMIN: "Administrador", AGENT: "Consultor imobiliário", EDITOR: "Editor de conteúdos",
};
export const STAFF_ROLES = ["SUPERADMIN", "ADMIN", "AGENT", "EDITOR"];
