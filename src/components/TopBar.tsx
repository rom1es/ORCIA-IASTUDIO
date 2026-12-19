import { ChevronRight, HelpCircle, Menu, Search } from 'lucide-react';
import { AppRoute, PlatformSection, Space, SpaceSection } from '../types';

interface TopBarProps {
  route: AppRoute;
  activeSpace: Space | null;
  helpOpen: boolean;
  onToggleHelp: () => void;
  onOpenSearch: () => void;
  onOpenMobileMenu: () => void;
  onGoPlatformHome: () => void;
  onSelectSpaceSection: (section: SpaceSection) => void;
}

const PLATFORM_LABELS: Record<PlatformSection, string> = {
  cockpit: 'Cockpit',
  organization: 'Mon Organisation',
  finops: 'FinOps',
  admin: 'Administration',
  help: 'Aide',
};

const SPACE_LABELS: Record<SpaceSection, string> = {
  assistant: 'Assistant',
  processes: 'Processus',
  reviews: 'Revues',
  deliverables: 'Livrables',
  sources: 'Sources',
  agents: 'Agents',
  glossary: 'Glossaire',
  packs: 'Packs',
  settings: 'Paramètres',
};

export function TopBar({
  route,
  activeSpace,
  helpOpen,
  onToggleHelp,
  onOpenSearch,
  onOpenMobileMenu,
  onGoPlatformHome,
  onSelectSpaceSection,
}: TopBarProps) {
  return (
    <header className="h-14 shrink-0 bg-white border-b border-slate-200 px-4 flex items-center justify-between gap-4 z-30">
      {/* Left: Mobile trigger + Brand + Context-aware Breadcrumb */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="md:hidden p-1.5 -ml-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors shrink-0"
          aria-label="Ouvrir le menu de navigation"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onGoPlatformHome}
          className="flex items-center gap-2 shrink-0 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] rounded-lg pr-1"
          title="Retour au Cockpit Plateforme"
        >
          <span className="w-7 h-7 rounded-lg bg-[#2563EB] text-white font-bold text-sm flex items-center justify-center shadow-xs group-hover:bg-blue-700 transition-colors">
            O
          </span>
          <span className="text-sm font-bold tracking-tight text-slate-900 whitespace-nowrap">
            ORCIA
          </span>
        </button>

        {/* Context-aware Breadcrumb */}
        <nav
          aria-label="Fil d'Ariane"
          className="flex items-center gap-1.5 text-sm min-w-0 overflow-hidden"
        >
          {route.mode === 'platform' ? (
            <>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="font-medium text-slate-900 truncate">
                {PLATFORM_LABELS[route.section]}
              </span>
            </>
          ) : activeSpace ? (
            <>
              {!activeSpace.isPersonal && activeSpace.billingTeam && (
                <>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0 hidden sm:block" />
                  <span className="text-slate-500 truncate hidden sm:inline max-w-[160px]">
                    {activeSpace.billingTeam}
                  </span>
                </>
              )}
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <button
                type="button"
                onClick={() => onSelectSpaceSection('assistant')}
                className="text-slate-600 hover:text-slate-900 truncate max-w-[160px] transition-colors"
              >
                {activeSpace.name}
              </button>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span className="font-medium text-slate-900 truncate">
                {SPACE_LABELS[route.section]}
              </span>
            </>
          ) : null}
        </nav>
      </div>

      {/* Right: Command Palette search + Contextual Help toggle */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex items-center gap-2.5 h-9 px-3 rounded-lg border border-slate-200 bg-slate-50/80 hover:bg-slate-100 hover:border-slate-300 text-slate-500 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          aria-label="Rechercher dans ORCIA"
        >
          <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="hidden sm:inline">Rechercher…</span>
          <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[11px] font-mono text-slate-500 bg-white border border-slate-200 rounded">
            ⌘K
          </kbd>
        </button>

        <button
          type="button"
          onClick={onToggleHelp}
          className={`flex items-center gap-1.5 h-9 px-3 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            helpOpen
              ? 'bg-blue-50 text-blue-700 border-blue-200'
              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:text-slate-900'
          }`}
          aria-pressed={helpOpen}
        >
          <HelpCircle className="w-3.5 h-3.5 shrink-0" />
          <span>Aide</span>
        </button>
      </div>
    </header>
  );
}
