import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  Building2,
  CornerDownLeft,
  FolderKanban,
  HelpCircle,
  LayoutDashboard,
  Lock,
  Search,
  Shield,
  Wallet,
  Workflow,
  X,
} from 'lucide-react';
import {
  Agent,
  PlatformSection,
  ProcessDef,
  Space,
  SpaceSection,
  UserRole,
} from '../types';

interface CommandPaletteProps {
  open: boolean;
  role: UserRole;
  spaces: Space[];
  agents: Agent[];
  processes: ProcessDef[];
  onClose: () => void;
  onNavigatePlatform: (section: PlatformSection) => void;
  onNavigateSpace: (spaceId: string, section: SpaceSection) => void;
  onUseAgentInSpace: (spaceId: string, agent: Agent) => void;
}

interface PaletteItem {
  id: string;
  group: 'Espaces' | 'Écrans Plateforme' | 'Agents actifs' | 'Processus actifs';
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  onSelect: () => void;
}

export function CommandPalette({
  open,
  role,
  spaces,
  agents,
  processes,
  onClose,
  onNavigatePlatform,
  onNavigateSpace,
  onUseAgentInSpace,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 30);
    }
  }, [open]);

  const allItems = useMemo<PaletteItem[]>(() => {
    const items: PaletteItem[] = [];

    // Spaces
    spaces.forEach((sp) => {
      items.push({
        id: `space-${sp.id}`,
        group: 'Espaces',
        label: sp.name,
        subtitle: sp.isPersonal
          ? 'Espace personnel · Assistant'
          : `${sp.billingTeam} · ${sp.activePackIds.length} pack(s) actif(s)`,
        icon: sp.isPersonal ? Lock : FolderKanban,
        onSelect: () => onNavigateSpace(sp.id, 'assistant'),
      });
    });

    // Platform Screens
    const platformScreens: {
      id: PlatformSection;
      label: string;
      subtitle: string;
      icon: React.ComponentType<{ className?: string }>;
      adminOnly?: boolean;
    }[] = [
      {
        id: 'cockpit',
        label: 'Cockpit',
        subtitle: 'Hub de décision et revues en attente',
        icon: LayoutDashboard,
      },
      {
        id: 'organization',
        label: 'Mon Organisation',
        subtitle: 'Équipes et glossaire d’organisation (L1–L3)',
        icon: Building2,
      },
      {
        id: 'finops',
        label: 'FinOps',
        subtitle: 'Suivi budgétaire par équipe et espace',
        icon: Wallet,
      },
      {
        id: 'admin',
        label: 'Administration',
        subtitle: 'Modèles IA, Tool Calling, MCP et registre des packs',
        icon: Shield,
        adminOnly: true,
      },
      {
        id: 'help',
        label: 'Aide',
        subtitle: 'Documentation et raccourcis ORCIA',
        icon: HelpCircle,
      },
    ];

    platformScreens
      .filter((s) => !s.adminOnly || role === 'Administrateur de plateforme')
      .forEach((screen) => {
        items.push({
          id: `plat-${screen.id}`,
          group: 'Écrans Plateforme',
          label: screen.label,
          subtitle: screen.subtitle,
          icon: screen.icon,
          onSelect: () => onNavigatePlatform(screen.id),
        });
      });

    // Active Agents across spaces
    spaces.forEach((sp) => {
      agents
        .filter((ag) => sp.activePackIds.includes(ag.packId))
        .forEach((ag) => {
          items.push({
            id: `ag-${sp.id}-${ag.id}`,
            group: 'Agents actifs',
            label: `${ag.name} (@${ag.slug})`,
            subtitle: `Ouvrir dans ${sp.name} · Assistant`,
            icon: Bot,
            onSelect: () => onUseAgentInSpace(sp.id, ag),
          });
        });
    });

    // Studio de Workflows shortcut
    const primaryTeamSpace = spaces.find((s) => !s.isPersonal) ?? spaces[0];
    if (primaryTeamSpace) {
      items.push({
        id: 'studio-reclamation-client',
        group: 'Processus actifs',
        label: 'Studio de Workflows — Traitement Réclamation Client',
        subtitle: `${primaryTeamSpace.name} · Conception, Zone d’essai & Simulation`,
        icon: Workflow,
        onSelect: () => onNavigateSpace(primaryTeamSpace.id, 'processes'),
      });
    }

    // Active Processes across spaces
    spaces.forEach((sp) => {
      processes
        .filter((pr) => sp.activePackIds.includes(pr.packId))
        .forEach((pr) => {
          items.push({
            id: `pr-${sp.id}-${pr.id}`,
            group: 'Processus actifs',
            label: pr.name,
            subtitle: `${sp.name} · ${pr.outputType}`,
            icon: Workflow,
            onSelect: () => onNavigateSpace(sp.id, 'processes'),
          });
        });
    });

    return items;
  }, [spaces, role, agents, processes, onNavigatePlatform, onNavigateSpace, onUseAgentInSpace]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allItems.slice(0, 14);
    return allItems.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q)
    );
  }, [allItems, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        filtered.length === 0 ? 0 : (prev + 1) % filtered.length
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        filtered.length === 0
          ? 0
          : (prev - 1 + filtered.length) % filtered.length
      );
    } else if (e.key === 'Enter' && filtered[selectedIndex]) {
      e.preventDefault();
      filtered[selectedIndex].onSelect();
      onClose();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  // Group filtered items preserving order
  const groups = Array.from(new Set(filtered.map((item) => item.group)));

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] bg-slate-900/35 backdrop-blur-[1px] p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Palette de commandes"
    >
      <div
        className="w-full max-w-xl bg-white border border-slate-200 rounded-xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-200">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un espace, un écran, un agent ou un processus…"
            className="flex-1 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
          />
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700 rounded-md hover:bg-slate-100"
            aria-label="Fermer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              Aucun résultat pour « {query} ».
            </div>
          ) : (
            groups.map((groupName) => (
              <div key={groupName} className="mb-2 last:mb-0">
                <div className="px-3 py-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                  {groupName}
                </div>
                <div className="space-y-0.5">
                  {filtered
                    .filter((it) => it.group === groupName)
                    .map((item) => {
                      const idx = filtered.indexOf(item);
                      const isSelected = idx === selectedIndex;
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onMouseEnter={() => setSelectedIndex(idx)}
                          onClick={() => {
                            item.onSelect();
                            onClose();
                          }}
                          className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                            isSelected
                              ? 'bg-blue-50 text-blue-700'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isSelected ? 'text-[#2563EB]' : 'text-slate-400'
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-sm font-medium truncate">
                              {item.label}
                            </div>
                            <div className="text-xs text-slate-500 truncate">
                              {item.subtitle}
                            </div>
                          </div>
                          {isSelected && (
                            <CornerDownLeft className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                          )}
                        </button>
                      );
                    })}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="px-4 py-2.5 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-3">
            <span>↑↓ naviguer</span>
            <span>↵ ouvrir</span>
            <span>Échap fermer</span>
          </div>
          <span className="tabular-nums">{filtered.length} résultat(s)</span>
        </div>
      </div>
    </div>
  );
}
