import { ArrowRight, Bot, Copy, MessageSquare, Package } from 'lucide-react';
import { Agent, Pack, Space, SpaceSection, UserRole } from '../../types';
import { canManageSpace } from '../../data/mockData';

interface AgentsViewProps {
  space: Space;
  role: UserRole;
  packs: Pack[];
  agents: Agent[];
  onUseInAssistant: (agent: Agent) => void;
  onNavigateSpaceSection: (section: SpaceSection) => void;
  onCopyRequest: (text: string, toastMessage: string) => void;
}

export function AgentsView({
  space,
  role,
  packs,
  agents,
  onUseInAssistant,
  onNavigateSpaceSection,
  onCopyRequest,
}: AgentsViewProps) {
  const canManage = canManageSpace(role, space);
  const activeAgents = agents.filter((a) =>
    space.activePackIds.includes(a.packId)
  );

  const getPackName = (packId: string) =>
    packs.find((p) => p.id === packId)?.name ?? 'Pack';

  return (
    <div className="max-w-5xl mx-auto px-6 py-7 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Agents · {space.name}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Agents spécialisés mis à disposition par les packs actifs de cet espace.
          </p>
        </div>
        <span className="text-xs font-medium text-slate-500 tabular-nums">
          {activeAgents.length} agent(s) actif(s)
        </span>
      </div>

      {activeAgents.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl px-6 py-12 text-center max-w-xl mx-auto space-y-4">
          <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
            <Package className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-base font-semibold text-slate-900">
              Aucun pack activé sur cet espace
            </h2>
            <p className="text-sm text-slate-500 leading-relaxed">
              {canManage
                ? 'Activez un ou plusieurs packs métiers pour rendre leurs agents spécialisés disponibles dans cet espace.'
                : "Aucun pack activé sur cet espace. En attente d'un Responsable d'Équipe."}
            </p>
          </div>
          <div className="pt-1">
            {canManage ? (
              <button
                type="button"
                onClick={() => onNavigateSpaceSection('packs')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#2563EB] hover:bg-blue-700 rounded-lg transition-colors"
              >
                <span>Activer des packs</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() =>
                  onCopyRequest(
                    `Bonjour, aucun pack n'est activé sur l'espace « ${space.name} » dans ORCIA. Pourriez-vous activer les packs nécessaires ? Merci.`,
                    'Demande copiée pour votre Responsable d’Équipe.'
                  )
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors"
              >
                <Copy className="w-4 h-4 text-slate-400" />
                <span>Copier la demande</span>
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeAgents.map((agent) => (
            <article
              key={agent.id}
              className="bg-white border border-slate-200 rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
                      <Bot className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="text-sm font-semibold text-slate-900 truncate">
                        {agent.name}
                      </h2>
                      <div className="text-xs text-slate-500 flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono text-[11px] text-slate-600">
                          @{agent.slug}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{getPackName(agent.packId)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {agent.description}
                </p>

                <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-1.5 gap-y-1">
                  {agent.capabilities.map((cap, idx) => (
                    <span key={cap} className="inline-flex items-center gap-1.5">
                      {idx > 0 && <span aria-hidden="true">·</span>}
                      <span>{cap}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500 truncate">
                  {agent.roleTitle}
                </span>
                <button
                  type="button"
                  onClick={() => onUseInAssistant(agent)}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#2563EB] bg-blue-50 hover:bg-blue-100/80 rounded-lg transition-colors whitespace-nowrap"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Utiliser dans Mon Assistant</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
