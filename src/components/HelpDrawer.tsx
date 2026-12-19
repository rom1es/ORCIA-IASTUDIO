import { X, BookOpen, Lightbulb, ArrowUpRight } from 'lucide-react';
import { AppRoute } from '../types';
import { getHelpContentForRoute } from '../data/mockData';

interface HelpDrawerProps {
  open: boolean;
  route: AppRoute;
  onClose: () => void;
  onOpenFullHelp: () => void;
}

export function HelpDrawer({
  open,
  route,
  onClose,
  onOpenFullHelp,
}: HelpDrawerProps) {
  if (!open) return null;

  const doc = getHelpContentForRoute(route);

  return (
    <aside
      aria-label="Aide contextuelle"
      className="w-[300px] shrink-0 bg-white border-l border-slate-200 flex flex-col h-full overflow-hidden"
    >
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-200 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <BookOpen className="w-4 h-4 text-[#2563EB] shrink-0" />
          <span className="text-sm font-semibold text-slate-900 truncate">
            Aide contextuelle
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          aria-label="Fermer l'aide"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">{doc.title}</h3>
          <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
            {doc.summary}
          </p>
        </div>

        <div className="space-y-3.5 border-t border-slate-100 pt-4">
          {doc.points.map((pt, index) => (
            <div key={index} className="space-y-1">
              <h4 className="text-xs font-semibold text-slate-800">
                {pt.heading}
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">{pt.text}</p>
            </div>
          ))}
        </div>

        <div className="rounded-lg bg-blue-50/70 border border-blue-100 p-3 flex items-start gap-2.5">
          <Lightbulb className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
          <p className="text-xs text-slate-700 leading-relaxed">{doc.tip}</p>
        </div>
      </div>

      <div className="p-3.5 border-t border-slate-200 bg-slate-50/70 shrink-0">
        <button
          type="button"
          onClick={onOpenFullHelp}
          className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:text-slate-900 transition-colors"
        >
          <span>Ouvrir le centre d'aide</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-slate-400" />
        </button>
      </div>
    </aside>
  );
}
