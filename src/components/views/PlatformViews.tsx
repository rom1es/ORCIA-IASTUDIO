import { useState } from 'react';
import {
  BookMarked,
  Building2,
  Check,
  CheckCircle2,
  Cpu,
  HelpCircle,
  Info,
  Keyboard,
  Package,
  Plug,
  Shield,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import {
  GlossaryPromotionRequest,
  GlossaryTerm,
  OrgTeam,
  Pack,
  PlatformSettings,
  Space,
  UserRole,
} from '../../types';

/* ======================== MON ORGANISATION ======================== */

interface OrganizationViewProps {
  role: UserRole;
  teams: OrgTeam[];
  spaces: Space[];
  glossary: GlossaryTerm[];
  promotionQueue: GlossaryPromotionRequest[];
  onDecidePromotion: (
    requestId: string,
    decision: 'Promu L3' | 'Refusé'
  ) => void;
}

export function OrganizationView({
  role,
  teams,
  spaces,
  glossary,
  promotionQueue,
  onDecidePromotion,
}: OrganizationViewProps) {
  const canArbitrate =
    role === 'Administrateur de plateforme' || role === "Responsable d'Équipe";
  const orgTerms = glossary.filter(
    (g) => g.level === 'L1' || g.level === 'L2' || g.level === 'L3'
  );

  return (
    <div className="max-w-5xl mx-auto px-6 py-7 space-y-7">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Mon Organisation
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Équipes métier, glossaire d’organisation (L1–L3) et file de promotion des définitions locales.
        </p>
      </div>

      {/* Teams Overview */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Équipes</h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {teams.length} équipes actives
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {teams.map((team) => {
            const teamSpacesCount = spaces.filter(
              (s) => !s.isPersonal && s.billingTeam === team.name
            ).length;
            return (
              <div
                key={team.id}
                className="bg-white border border-slate-200 rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-3"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center shrink-0">
                    <Building2 className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {team.name}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      Responsable : {team.lead}
                    </div>
                  </div>
                </div>
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600 tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Users className="w-3.5 h-3.5 text-slate-400" />
                    {team.membersCount} membres
                  </span>
                  <span>{teamSpacesCount} espace(s)</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Promotion Queue L4 -> L3 */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              File de promotion du glossaire (L4 → L3)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Définitions issues d’un Espace proposées pour héritage au niveau Équipe
            </p>
          </div>
          <span className="text-xs text-slate-500 tabular-nums">
            {promotionQueue.filter((q) => q.status === 'En attente').length} en
            attente
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-100">
          {promotionQueue.map((req) => (
            <div
              key={req.id}
              className="px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-slate-900">
                    {req.term}
                  </span>
                  <span className="text-xs text-slate-500">
                    {req.sourceSpaceName} → {req.sourceTeamName}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {req.definition}
                </p>
                <div className="text-[11px] text-slate-400">
                  Proposé par {req.proposedBy} · {req.proposedAt}
                </div>
              </div>

              <div className="shrink-0 flex items-center gap-2">
                {req.status === 'En attente' ? (
                  canArbitrate ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onDecidePromotion(req.id, 'Refusé')}
                        className="px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors"
                      >
                        Refuser
                      </button>
                      <button
                        type="button"
                        onClick={() => onDecidePromotion(req.id, 'Promu L3')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-[#2563EB] hover:bg-blue-700 rounded-lg transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Promouvoir L3</span>
                      </button>
                    </>
                  ) : (
                    <span className="text-xs text-slate-500">
                      Arbitrage Responsable d’Équipe
                    </span>
                  )
                ) : (
                  <span
                    className={`px-2.5 py-0.5 text-xs font-medium rounded-md border ${
                      req.status === 'Promu L3'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {req.status}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Glossaire d'organisation (L1–L3) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">
            Glossaire d’organisation (L1–L3)
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {orgTerms.length} définitions partagées
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-100">
          {orgTerms.map((term) => (
            <div key={term.id} className="px-5 py-3.5 space-y-1">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <BookMarked className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span className="text-sm font-semibold text-slate-900">
                    {term.term}
                  </span>
                  <span className="text-xs text-slate-500">
                    · {term.level}
                    {term.teamName ? ` (${term.teamName})` : ' (Organisation)'}
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 tabular-nums">
                  {term.updatedAt}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed pl-5.5">
                {term.definition}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ======================== FINOPS ======================== */

interface FinOpsViewProps {
  teams: OrgTeam[];
  spaces: Space[];
}

export function FinOpsView({ teams, spaces }: FinOpsViewProps) {
  const totalBudget = teams.reduce((acc, t) => acc + t.monthlyBudgetEur, 0);
  const totalSpend = teams.reduce((acc, t) => acc + t.monthlySpendEur, 0);
  const teamSpaces = spaces.filter((s) => !s.isPersonal);

  const spaceSpendMap: Record<string, { eur: number; runs: number }> = {
    'space-portail-client': { eur: 1640, runs: 312 },
    'space-socle-iam': { eur: 2890, runs: 498 },
    'space-rh-france': { eur: 615, runs: 118 },
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-7 space-y-7">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          FinOps
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Consommation IA consolidée par équipe de facturation et par espace métier (mois en cours).
        </p>
      </div>

      {/* Explicit note excluding Personal Spaces */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-3.5 flex items-start gap-3">
        <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
        <p className="text-xs text-slate-600 leading-relaxed">
          <strong>Périmètre budgétaire :</strong> les espaces personnels (tels que{' '}
          <em>Mon espace personnel</em>) sont strictement exclus des consolidations et refacturations d’équipe partagées.
        </p>
      </div>

      {/* Summary metrics strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="text-xs text-slate-500">Dépense mensuelle engagée</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums">
            {totalSpend.toLocaleString('fr-FR')} €
          </div>
          <div className="mt-1 text-xs text-slate-500 tabular-nums">
            sur {totalBudget.toLocaleString('fr-FR')} € alloués
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="text-xs text-slate-500">Taux de consommation</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums">
            {Math.round((totalSpend / totalBudget) * 100)} %
          </div>
          <div className="mt-1 text-xs text-emerald-700">
            Trajectoire conforme au plafond mensuel
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="text-xs text-slate-500">Espaces d'équipe suivis</div>
          <div className="mt-1.5 text-2xl font-semibold text-slate-900 tabular-nums">
            {teamSpaces.length}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Hors espaces personnels isolés
          </div>
        </div>
      </div>

      {/* Team Budgets */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          Consolidation par équipe de facturation
        </h2>
        <div className="bg-white border border-slate-200 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-100">
          {teams.map((team) => {
            const pct = Math.min(
              100,
              Math.round((team.monthlySpendEur / team.monthlyBudgetEur) * 100)
            );
            return (
              <div key={team.id} className="px-5 py-4 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 font-medium text-slate-900">
                    <Wallet className="w-4 h-4 text-slate-400" />
                    <span>{team.name}</span>
                  </div>
                  <div className="text-xs text-slate-600 tabular-nums">
                    <strong className="text-slate-900">
                      {team.monthlySpendEur.toLocaleString('fr-FR')} €
                    </strong>{' '}
                    / {team.monthlyBudgetEur.toLocaleString('fr-FR')} € ({pct} %)
                  </div>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      pct >= 80 ? 'bg-amber-500' : 'bg-[#2563EB]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Space Breakdown Table */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          Répartition par espace d’équipe
        </h2>
        <div className="bg-white border border-slate-200 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 px-5">Espace</th>
                  <th className="py-2.5 px-4">Équipe de facturation</th>
                  <th className="py-2.5 px-4 text-right">Packs actifs</th>
                  <th className="py-2.5 px-4 text-right">Exécutions (30j)</th>
                  <th className="py-2.5 px-5 text-right">Coût estimé</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {teamSpaces.map((sp) => {
                  const data = spaceSpendMap[sp.id] ?? { eur: 0, runs: 0 };
                  return (
                    <tr key={sp.id} className="hover:bg-slate-50/60">
                      <td className="py-3 px-5 font-medium text-slate-900">
                        {sp.name}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600">
                        {sp.billingTeam}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 text-right tabular-nums">
                        {sp.activePackIds.length}
                      </td>
                      <td className="py-3 px-4 text-xs text-slate-600 text-right tabular-nums">
                        {data.runs}
                      </td>
                      <td className="py-3 px-5 text-xs font-semibold text-slate-900 text-right tabular-nums">
                        {data.eur.toLocaleString('fr-FR')} €
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ======================== ADMINISTRATION ======================== */

interface AdminViewProps {
  settings: PlatformSettings;
  packs: Pack[];
  onUpdateSettings: (updates: Partial<PlatformSettings>) => void;
  onToggleGlobalPack: (packId: string) => void;
  onMarkMcpTested: () => void;
}

export function AdminView({
  settings,
  packs,
  onUpdateSettings,
  onToggleGlobalPack,
  onMarkMcpTested,
}: AdminViewProps) {
  const [mcpResults, setMcpResults] = useState<
    Record<string, { status: 'ok' | 'testing'; latencyMs?: number }>
  >({});

  const connectors = [
    { id: 'mcp-gitlab', name: 'Serveur MCP · GitLab Entreprise', endpoint: 'mcp://gitlab.interne/v1' },
    { id: 'mcp-jira', name: 'Serveur MCP · Jira Cloud', endpoint: 'mcp://jira.interne/v1' },
    { id: 'mcp-confluence', name: 'Serveur MCP · Confluence', endpoint: 'mcp://confluence.interne/v1' },
  ];

  const runTest = (id: string) => {
    setMcpResults((prev) => ({ ...prev, [id]: { status: 'testing' } }));
    window.setTimeout(() => {
      const latency = 38 + Math.floor(Math.random() * 55);
      setMcpResults((prev) => ({
        ...prev,
        [id]: { status: 'ok', latencyMs: latency },
      }));
      onMarkMcpTested();
    }, 450);
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-7 space-y-7">
      <div>
        <div className="flex items-center gap-2 text-xs font-medium text-[#2563EB] mb-1">
          <Shield className="w-3.5 h-3.5" />
          <span>Surface réservée — Administrateur de plateforme</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Administration
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Gouvernance des modèles IA, banc de test connecteurs MCP et registre global des packs.
        </p>
      </div>

      {/* Modèles IA */}
      <section className="bg-white border border-slate-200 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-[#2563EB]" />
            <h2 className="text-sm font-semibold text-slate-900">Modèles IA</h2>
          </div>
          <span className="text-xs font-medium text-slate-600">
            Modèle principal : {settings.activeModelName}
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {/* Interactive Tool Calling Toggle */}
          <div className="px-6 py-4 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="text-sm font-medium text-slate-900">
                Prise en charge des outils (Tool Calling)
              </div>
              <p className="text-xs text-slate-500">
                Autorise les agents à invoquer les outils MCP et connecteurs d’espace. Met à jour en direct l’indicateur de capacité dans l’Assistant.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.toolCallingEnabled}
              onClick={() =>
                onUpdateSettings({
                  toolCallingEnabled: !settings.toolCallingEnabled,
                })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                settings.toolCallingEnabled ? 'bg-[#2563EB]' : 'bg-slate-200'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full bg-white shadow-xs transform transition-transform mt-0.5 ${
                  settings.toolCallingEnabled
                    ? 'translate-x-5.5'
                    : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          {/* Interactive Embeddings Toggle */}
          <div className="px-6 py-4 flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <div className="text-sm font-medium text-slate-900">
                Indexation documentaire (Embeddings)
              </div>
              <p className="text-xs text-slate-500">
                Active la recherche sémantique sur les sources connectées et résout le prérequis inter-rôles affiché sur le Cockpit des équipes.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.embeddingsConfigured}
              onClick={() =>
                onUpdateSettings({
                  embeddingsConfigured: !settings.embeddingsConfigured,
                })
              }
              className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                settings.embeddingsConfigured ? 'bg-[#2563EB]' : 'bg-slate-200'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full bg-white shadow-xs transform transition-transform mt-0.5 ${
                  settings.embeddingsConfigured
                    ? 'translate-x-5.5'
                    : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* Banc de test connecteurs & MCP */}
      <section className="bg-white border border-slate-200 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
          <Plug className="w-4 h-4 text-[#2563EB]" />
          <h2 className="text-sm font-semibold text-slate-900">
            Banc de test connecteurs & MCP
          </h2>
        </div>

        <div className="divide-y divide-slate-100">
          {connectors.map((conn) => {
            const res = mcpResults[conn.id];
            return (
              <div
                key={conn.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-medium text-slate-900">
                    {conn.name}
                  </div>
                  <div className="text-xs font-mono text-slate-500 mt-0.5">
                    {conn.endpoint}
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {res?.status === 'ok' && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 tabular-nums">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Opérationnel ({res.latencyMs} ms)</span>
                    </span>
                  )}
                  <button
                    type="button"
                    disabled={res?.status === 'testing'}
                    onClick={() => runTest(conn.id)}
                    className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap"
                  >
                    {res?.status === 'testing'
                      ? 'Test en cours…'
                      : 'Tester la connexion'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Registre global des packs */}
      <section className="bg-white border border-slate-200 rounded-xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
          <Package className="w-4 h-4 text-[#2563EB]" />
          <h2 className="text-sm font-semibold text-slate-900">
            Registre global des packs
          </h2>
        </div>

        <div className="divide-y divide-slate-100">
          {packs.map((pack) => (
            <div
              key={pack.id}
              className="px-6 py-4 flex items-center justify-between gap-4"
            >
              <div>
                <div className="text-sm font-medium text-slate-900">
                  {pack.name}{' '}
                  <span className="text-xs font-normal text-slate-400 tabular-nums">
                    v{pack.version}
                  </span>
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {pack.category} · {pack.agentIds.length} agents ·{' '}
                  {pack.processIds.length} processus
                </div>
              </div>

              <button
                type="button"
                onClick={() => onToggleGlobalPack(pack.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                  pack.globallyEnabled
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100/70'
                    : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200/70'
                }`}
              >
                {pack.globallyEnabled ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Publié au catalogue</span>
                  </>
                ) : (
                  <>
                    <X className="w-3.5 h-3.5" />
                    <span>Masqué</span>
                  </>
                )}
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ======================== AIDE (PLATFORM) ======================== */

interface HelpPlatformViewProps {
  onOpenCommandPalette: () => void;
  onToggleHelpDrawer: () => void;
}

export function HelpPlatformView({
  onOpenCommandPalette,
  onToggleHelpDrawer,
}: HelpPlatformViewProps) {
  return (
    <div className="max-w-4xl mx-auto px-6 py-7 space-y-7">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
          Centre d'aide ORCIA
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Repères d’utilisation de la navigation contextuelle, des rôles et des packs d’espace.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <HelpCircle className="w-4 h-4 text-[#2563EB]" />
            <span>Barre latérale contextuelle unique</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            La barre gauche de 240 px s’adapte au contexte : en mode <strong>Plateforme</strong>, elle affiche vos surfaces transverses et la liste de vos espaces. En entrant dans un <strong>Espace</strong>, elle bascule proprement vers ses outils (Travail & Configuration) avec un sélecteur d’espace rapide en en-tête.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <Keyboard className="w-4 h-4 text-[#2563EB]" />
            <span>Raccourcis clavier</span>
          </div>
          <ul className="text-xs text-slate-600 space-y-2 pt-1">
            <li className="flex items-center justify-between">
              <span>Replier / déplier le menu latéral</span>
              <kbd className="px-2 py-0.5 font-mono text-[11px] bg-slate-50 border border-slate-200 rounded">
                [
              </kbd>
            </li>
            <li className="flex items-center justify-between">
              <span>Ouvrir la recherche rapide (espaces, agents, processus)</span>
              <kbd className="px-2 py-0.5 font-mono text-[11px] bg-slate-50 border border-slate-200 rounded">
                ⌘K
              </kbd>
            </li>
          </ul>
          <div className="pt-2 flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenCommandPalette}
              className="px-3 py-1.5 text-xs font-medium text-[#2563EB] bg-blue-50 hover:bg-blue-100/70 rounded-lg transition-colors"
            >
              Tester ⌘K
            </button>
            <button
              type="button"
              onClick={onToggleHelpDrawer}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors"
            >
              Basculer le tiroir d'aide
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
