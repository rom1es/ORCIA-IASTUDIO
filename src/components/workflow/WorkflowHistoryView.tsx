import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Code2,
  Repeat,
  XCircle,
} from 'lucide-react';
import { WorkflowHistoryRun } from '../../types/workflowStudio';

interface WorkflowHistoryViewProps {
  runs: WorkflowHistoryRun[];
}

export function WorkflowHistoryView({ runs }: WorkflowHistoryViewProps) {
  const [selectedRunId, setSelectedRunId] = useState<string>(runs[0]?.id ?? '');
  const [showReplayData, setShowReplayData] = useState(false);

  const selectedRun =
    runs.find((r) => r.id === selectedRunId) ?? runs[0] ?? null;

  if (!selectedRun) {
    return (
      <div className="h-full flex items-center justify-center p-8 text-center">
        <div className="max-w-md space-y-2">
          <div className="text-sm font-semibold text-slate-900">
            Aucune simulation archivée pour le moment
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Construisez votre processus ou chargez un modèle, puis cliquez sur <strong>Simuler le flux</strong> pour consulter ici l’historique lisible des décisions et justifications.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto bg-[#F8FAFC]">
      <div className="max-w-6xl mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-[300px_minmax(0,1fr)] gap-6">
        {/* Left: Archived Runs */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              Exécutions simulées
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {runs.length}
            </span>
          </div>

          <div className="space-y-2">
            {runs.map((run) => {
              const active = run.id === selectedRun.id;
              const isSuccess = run.finalStatus === 'Terminé avec succès';
              const isErr = run.finalStatus === 'Arrêt sur erreur';
              return (
                <button
                  key={run.id}
                  type="button"
                  onClick={() => setSelectedRunId(run.id)}
                  className={`w-full text-left rounded-xl border p-3.5 transition-colors ${
                    active
                      ? 'bg-white border-[#2563EB] ring-1 ring-blue-500/20 shadow-xs'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 tabular-nums">
                    <span className="truncate font-medium text-slate-700">
                      {run.workflowTitle}
                    </span>
                    <span className="shrink-0">{run.startedAt}</span>
                  </div>
                  <div className="text-xs font-semibold text-slate-900 mt-1">
                    {run.scenarioLabel}
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2 text-[11px]">
                    <span
                      className={`inline-flex items-center gap-1 font-medium ${
                        isSuccess
                          ? 'text-emerald-700'
                          : isErr
                            ? 'text-red-700'
                            : 'text-amber-700'
                      }`}
                    >
                      {isSuccess ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : isErr ? (
                        <XCircle className="w-3.5 h-3.5" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5" />
                      )}
                      <span>{run.finalStatus}</span>
                    </span>
                    <span className="text-slate-500 tabular-nums shrink-0">
                      {run.stepsExecuted} étape(s)
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right: Readable Business Timeline */}
        <section className="bg-white border border-slate-200 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500 flex-wrap">
                <span>{selectedRun.workflowTitle}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{selectedRun.startedAt}</span>
                {selectedRun.attemptsSummary && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-indigo-700">
                      {selectedRun.attemptsSummary}
                    </span>
                  </>
                )}
              </div>
              <h3 className="text-base font-semibold text-slate-900 mt-0.5">
                {selectedRun.scenarioLabel}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => setShowReplayData((prev) => !prev)}
              aria-pressed={showReplayData}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap self-start sm:self-center ${
                showReplayData
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Voir les données techniques (Replay)</span>
            </button>
          </div>

          <div className="p-6">
            <ol className="relative border-l border-slate-200 ml-2.5 space-y-5">
              {selectedRun.events.map((ev) => {
                const dotColor =
                  ev.outcome === 'passed'
                    ? 'bg-emerald-500'
                    : ev.outcome === 'failed'
                      ? 'bg-red-500'
                      : ev.outcome === 'escalated'
                        ? 'bg-amber-500'
                        : 'bg-[#2563EB]';

                return (
                  <li key={ev.id} className="pl-6 relative">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${dotColor} absolute -left-[5.5px] top-1.5 ring-4 ring-white`}
                    />

                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-slate-900">
                            {ev.nodeTitle}
                          </span>
                          <span className="text-xs text-slate-500">
                            {ev.nodeKind}
                          </span>
                          {ev.attempt !== undefined && (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded tabular-nums">
                              <Repeat className="w-3 h-3" />
                              Essai {ev.attempt}/{ev.maxAttempts}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 text-xs">
                          <span
                            className={`inline-flex items-center gap-1 font-medium ${
                              ev.outcome === 'passed'
                                ? 'text-emerald-700'
                                : ev.outcome === 'failed'
                                  ? 'text-red-700'
                                  : ev.outcome === 'escalated'
                                    ? 'text-amber-700'
                                    : 'text-[#2563EB]'
                            }`}
                          >
                            {ev.outcome === 'passed' && (
                              <CheckCircle2 className="w-3.5 h-3.5" />
                            )}
                            {ev.outcome === 'failed' && (
                              <XCircle className="w-3.5 h-3.5" />
                            )}
                            {ev.outcome === 'escalated' && (
                              <AlertTriangle className="w-3.5 h-3.5" />
                            )}
                            <span>{ev.decisionLabel}</span>
                          </span>
                          <span className="text-slate-400 tabular-nums inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {ev.timestamp}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 leading-relaxed">
                        {ev.justification}
                      </p>

                      {showReplayData && (
                        <div className="mt-2 rounded-lg bg-slate-50 border border-slate-200/80 px-3.5 py-2.5 text-[11px] font-mono text-slate-700 space-y-1 tabular-nums">
                          <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-500">
                            <span>exec_id: {ev.technicalMetadata.executionId}</span>
                            <span>latence: {ev.technicalMetadata.durationMs} ms</span>
                            {ev.technicalMetadata.modelVersion && (
                              <span>modèle: {ev.technicalMetadata.modelVersion}</span>
                            )}
                          </div>
                          {ev.technicalMetadata.rulesEvaluated && (
                            <div>
                              règles_vérifiées: [
                              {ev.technicalMetadata.rulesEvaluated.join(', ')}]
                            </div>
                          )}
                          <div className="text-slate-600 break-words">
                            contexte_archive:{' '}
                            {JSON.stringify(ev.technicalMetadata.inputContext)}
                          </div>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>
      </div>
    </div>
  );
}
