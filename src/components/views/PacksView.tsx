import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle2,
  Copy,
  Database,
  Lock,
  Workflow,
} from 'lucide-react';
import {
  Agent,
  Pack,
  ProcessDef,
  Space,
  SpaceSection,
  UserRole,
} from '../../types';
import { canManageSpace, getMissingSourcesForPack } from '../../data/mockData';

interface PacksViewProps {
  space: Space;
  role: UserRole;
  packs: Pack[];
  agents: Agent[];
  processes: ProcessDef[];
  onTogglePack: (spaceId: string, packId: string) => void;
  onNavigateSpaceSection: (section: SpaceSection) => void;
  onCopyRequest: (text: string, toastMessage: string) => void;
}

export function PacksView({
  space,
  role,
  packs,
  agents,
  processes,
  onTogglePack,
  onNavigateSpaceSection,
  onCopyRequest,
}: PacksViewProps) {
  const canManage = canManageSpace(role, space);

  return (
    <div className="max-w-5xl mx-auto px-6 py-7 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-900">
            Packs · {space.name}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Activez des packs métiers pour débloquer instantanément leurs agents et processus dans cet espace.
          </p>
        </div>
        <span className="text-xs font-medium text-slate-500 tabular-nums">
          {space.activePackIds.length} / {packs.length} pack(s) actif(s)
        </span>
      </div>

      {/* Read-only notice for Contributor in Team Space */}
      {!canManage && (
        <div className="bg-white border border-slate-200 rounded-xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-slate-600">
            <Lock className="w-4 h-4 text-slate-400 shrink-0" />
            <span>
              Mode consultation : l’activation ou la désactivation des packs sur un espace d’équipe est réservée au Responsable d’Équipe ou à l’Administrateur de plateforme.
            </span>
          </div>
          <button
            type="button"
            onClick={() =>
              onCopyRequest(
                `Bonjour, pourriez-vous activer un pack supplémentaire sur l'espace « ${space.name} » dans ORCIA ? Merci.`,
                'Demande copiée pour votre Responsable d’Équipe.'
              )
            }
            className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors whitespace-nowrap"
          >
            <Copy className="w-3.5 h-3.5 text-slate-400" />
            <span>Copier la demande</span>
          </button>
        </div>
      )}

      {/* Pack Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {packs.map((pack) => {
          const isActive = space.activePackIds.includes(pack.id);
          const missingSources = getMissingSourcesForPack(pack, space);
          const packAgents = agents.filter((a) => pack.agentIds.includes(a.id));
          const packProcesses = processes.filter((p) =>
            pack.processIds.includes(p.id)
          );

          return (
            <article
              key={pack.id}
              className={`bg-white rounded-xl border p-5 flex flex-col justify-between gap-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors ${
                isActive ? 'border-blue-200' : 'border-slate-200'
              }`}
            >
              <div className="space-y-4">
                {/* Header */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <span>{pack.category}</span>
                    {isActive && missingSources.length === 0 && (
                      <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Actif</span>
                      </span>
                    )}
                    {isActive && missingSources.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onNavigateSpaceSection('sources')}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 font-medium hover:bg-amber-100/70 transition-colors whitespace-nowrap"
                      >
                        <AlertTriangle className="w-3 h-3 text-amber-600" />
                        <span>Sources à relier →</span>
                      </button>
                    )}
                  </div>
                  <h2 className="text-base font-semibold text-slate-900">
                    {pack.name}
                  </h2>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {pack.description}
                  </p>
                </div>

                {/* Unlocked Agents & Processes */}
                <div className="space-y-3 pt-3 border-t border-slate-100 text-xs">
                  <div>
                    <div className="flex items-center gap-1.5 font-medium text-slate-700 mb-1.5">
                      <Bot className="w-3.5 h-3.5 text-slate-400" />
                      <span>Agents débloqués ({packAgents.length})</span>
                    </div>
                    <ul className="space-y-1 text-slate-600 pl-5 list-disc marker:text-slate-300">
                      {packAgents.map((a) => (
                        <li key={a.id}>
                          {a.name}{' '}
                          <span className="font-mono text-[11px] text-slate-400">
                            @{a.slug}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 font-medium text-slate-700 mb-1.5">
                      <Workflow className="w-3.5 h-3.5 text-slate-400" />
                      <span>Processus ({packProcesses.length})</span>
                    </div>
                    <ul className="space-y-1 text-slate-600 pl-5 list-disc marker:text-slate-300">
                      {packProcesses.map((p) => (
                        <li key={p.id}>{p.name}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5 font-medium text-slate-700 mb-1">
                      <Database className="w-3.5 h-3.5 text-slate-400" />
                      <span>Sources attendues</span>
                    </div>
                    <div className="text-slate-600 flex flex-wrap items-center gap-x-1.5 gap-y-1 pl-5">
                      {pack.requiredSources.map((req, idx) => {
                        const isMissing = missingSources.includes(req);
                        return (
                          <span key={req} className="inline-flex items-center gap-1">
                            {idx > 0 && <span className="text-slate-300">·</span>}
                            <span
                              className={
                                isActive && isMissing
                                  ? 'text-amber-700 font-medium'
                                  : 'text-slate-600'
                              }
                            >
                              {req}
                              {isActive && isMissing ? ' (à relier)' : ''}
                            </span>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Action */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                {isActive && missingSources.length > 0 ? (
                  <button
                    type="button"
                    onClick={() => onNavigateSpaceSection('sources')}
                    className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 hover:text-amber-900 transition-colors"
                  >
                    <span>Relier {missingSources.join(', ')}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    v{pack.version}
                  </span>
                )}

                <button
                  type="button"
                  disabled={!canManage}
                  onClick={() => onTogglePack(space.id, pack.id)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    !canManage
                      ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                      : isActive
                        ? 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:text-red-700 hover:border-red-200'
                        : 'bg-[#2563EB] text-white hover:bg-blue-700'
                  }`}
                >
                  {isActive ? 'Désactiver' : 'Activer'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
