import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Clock,
  Copy,
  Package,
  Play,
  ShieldCheck,
  SlidersHorizontal,
  Workflow,
} from 'lucide-react';
import {
  Pack,
  ProcessDef,
  ProcessRun,
  Space,
  SpaceSection,
  UserRole,
} from '../../types';
import { canManageSpace } from '../../data/mockData';
import { WorkflowStudioView } from './WorkflowStudioView';

export type ProcessesViewTab = 'studio' | 'catalog' | 'runs';

interface ProcessesViewProps {
  space: Space;
  role: UserRole;
  packs: Pack[];
  processes: ProcessDef[];
  runs: ProcessRun[];
  initialTab?: ProcessesViewTab;
  onLaunchProcess: (process: ProcessDef) => void;
  onNavigateSpaceSection: (section: SpaceSection) => void;
  onCopyRequest: (text: string, toastMessage: string) => void;
  onNotify: (message: string, tone?: 'info' | 'success' | 'warning') => void;
}

export function ProcessesView({
  space,
  role,
  packs,
  processes,
  runs,
  initialTab = 'studio',
  onLaunchProcess,
  onNavigateSpaceSection,
  onCopyRequest,
  onNotify,
}: ProcessesViewProps) {
  const activeProcesses = processes.filter((p) =>
    space.activePackIds.includes(p.packId)
  );
  const spaceRuns = runs.filter((r) => r.spaceId === space.id);
  const canManage = canManageSpace(role, space);

  const defaultTab: ProcessesViewTab =
    initialTab === 'runs'
      ? 'runs'
      : activeProcesses.length === 0 && initialTab === 'catalog'
        ? 'catalog'
        : activeProcesses.length === 0
          ? 'catalog'
          : initialTab;

  const [subTab, setSubTab] = useState<ProcessesViewTab>(defaultTab);

  useEffect(() => {
    if (initialTab === 'runs') {
      setSubTab('runs');
    } else if (activeProcesses.length === 0) {
      setSubTab('catalog');
    } else {
      setSubTab(initialTab);
    }
  }, [space.id, initialTab, activeProcesses.length]);

  const getPackName = (packId: string) =>
    packs.find((p) => p.id === packId)?.name ?? 'Pack';

  const statusTone = (status: ProcessRun['status']) => {
    switch (status) {
      case 'Terminé':
        return 'text-emerald-700 bg-emerald-50 border-emerald-200/80';
      case 'En attente de revue':
        return 'text-amber-700 bg-amber-50 border-amber-200/80';
      case 'En cours':
        return 'text-blue-700 bg-blue-50 border-blue-200/80';
      case 'Erreur':
        return 'text-red-700 bg-red-50 border-red-200/80';
    }
  };

  return (
    <div className="h-full flex flex-col min-h-0 bg-[#F8FAFC]">
      {/* Compact Space Processes Navigation Bar */}
      <div className="h-11 shrink-0 bg-white border-b border-slate-200 px-6 flex items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg border border-slate-200/70"
          role="tablist"
          aria-label="Modes de la section Processus"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'studio'}
            onClick={() => setSubTab('studio')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              subTab === 'studio'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Studio de Workflows
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'catalog'}
            onClick={() => setSubTab('catalog')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              subTab === 'catalog'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Processus métiers ({activeProcesses.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'runs'}
            onClick={() => setSubTab('runs')}
            className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              subTab === 'runs'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Exécutions récentes ({spaceRuns.length})
          </button>
        </div>

        <span className="text-xs text-slate-500 hidden sm:inline truncate">
          Espace · {space.name}
        </span>
      </div>

      {/* Main Sub-View */}
      {subTab === 'studio' ? (
        <div className="flex-1 min-h-0 overflow-hidden">
          <WorkflowStudioView onNotify={onNotify} />
        </div>
      ) : (
        <div className="flex-1 min-h-0 overflow-y-auto">
          <div className="max-w-5xl mx-auto px-6 py-7 space-y-6">
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-slate-900">
                {subTab === 'catalog'
                  ? `Processus métiers · ${space.name}`
                  : `Exécutions récentes · ${space.name}`}
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                {subTab === 'catalog'
                  ? 'Exécutez les workflows structurés de vos packs actifs ou concevez un flux hybride dans le Studio.'
                  : 'Suivi détaillé des exécutions lancées dans cet espace.'}
              </p>
            </div>

            {subTab === 'catalog' ? (
              activeProcesses.length === 0 ? (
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
                        ? 'Activez un pack pour disposer de processus métiers orchestrés et traçables dans cet espace.'
                        : "Aucun pack activé sur cet espace. En attente d'un Responsable d'Équipe."}
                    </p>
                  </div>
                  <div className="pt-1 flex flex-wrap items-center justify-center gap-2.5">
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

                    <button
                      type="button"
                      onClick={() => setSubTab('studio')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors"
                    >
                      <SlidersHorizontal className="w-4 h-4 text-indigo-600" />
                      <span>Ouvrir le Studio de Workflows</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeProcesses.map((proc) => (
                    <article
                      key={proc.id}
                      className="bg-white border border-slate-200 rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                          <span>{getPackName(proc.packId)}</span>
                          <span className="inline-flex items-center gap-1 tabular-nums">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {proc.estimatedDuration}
                          </span>
                        </div>
                        <div className="flex items-start gap-2.5">
                          <Workflow className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                          <h2 className="text-sm font-semibold text-slate-900">
                            {proc.name}
                          </h2>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {proc.description}
                        </p>
                      </div>

                      <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-3">
                        <div className="text-xs text-slate-500 flex items-center gap-2 flex-wrap">
                          <span>Livrable : {proc.outputType}</span>
                          {proc.requiresHumanGate && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-1 text-slate-700 font-medium">
                                <ShieldCheck className="w-3.5 h-3.5 text-amber-600" />
                                <span>Jalon humain</span>
                              </span>
                            </>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setSubTab('studio')}
                            className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
                          >
                            Studio
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onLaunchProcess(proc);
                              setSubTab('runs');
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#2563EB] hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap"
                          >
                            <Play className="w-3 h-3" />
                            <span>Lancer</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )
            ) : spaceRuns.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl px-6 py-10 text-center text-sm text-slate-500">
                Aucune exécution enregistrée dans cet espace pour le moment.
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        <th className="py-2.5 px-5">Processus</th>
                        <th className="py-2.5 px-4">Initié par</th>
                        <th className="py-2.5 px-4">Statut</th>
                        <th className="py-2.5 px-4">Démarré</th>
                        <th className="py-2.5 px-5 text-right">Durée</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {spaceRuns.map((run) => (
                        <tr
                          key={run.id}
                          onClick={() => {
                            if (run.status === 'En attente de revue') {
                              onNavigateSpaceSection('reviews');
                            }
                          }}
                          className={`${
                            run.status === 'En attente de revue'
                              ? 'cursor-pointer hover:bg-amber-50/40'
                              : 'hover:bg-slate-50/70'
                          } transition-colors`}
                        >
                          <td className="py-3 px-5">
                            <div className="font-medium text-slate-900">
                              {run.processName}
                            </div>
                            <div className="text-xs text-slate-500 mt-0.5">
                              {run.summary}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                            {run.initiatedBy}
                          </td>
                          <td className="py-3 px-4 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-md border ${statusTone(
                                run.status
                              )}`}
                            >
                              {run.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-xs text-slate-500 whitespace-nowrap tabular-nums">
                            {run.startedAt}
                          </td>
                          <td className="py-3 px-5 text-xs text-slate-600 text-right whitespace-nowrap tabular-nums">
                            {run.duration}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
