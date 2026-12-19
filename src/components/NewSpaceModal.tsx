import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { BILLING_TEAMS } from '../data/mockData';

interface NewSpaceModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string, billingTeam: string) => void;
}

export function NewSpaceModal({ open, onClose, onCreate }: NewSpaceModalProps) {
  const [name, setName] = useState('');
  const [billingTeam, setBillingTeam] = useState<string>(BILLING_TEAMS[0]);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setName('');
      setBillingTeam(BILLING_TEAMS[0]);
      setError('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Veuillez saisir un nom pour cet espace.');
      return;
    }
    onCreate(trimmed, billingTeam);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 backdrop-blur-[1px] p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-space-title"
    >
      <div
        className="w-full max-w-md bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 id="new-space-title" className="text-base font-semibold text-slate-900">
            Nouvel espace
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-lg hover:bg-slate-100 transition-colors"
            aria-label="Fermer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label
              htmlFor="space-name-input"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Nom de l'espace
            </label>
            <input
              ref={inputRef}
              id="space-name-input"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="ex. Refonte Facturation, Données Fournisseurs…"
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
            {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
          </div>

          <div>
            <label
              htmlFor="space-billing-team"
              className="block text-sm font-medium text-slate-700 mb-1.5"
            >
              Équipe de facturation
            </label>
            <select
              id="space-billing-team"
              value={billingTeam}
              onChange={(e) => setBillingTeam(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              {BILLING_TEAMS.map((team) => (
                <option key={team} value={team}>
                  {team}
                </option>
              ))}
            </select>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            L’espace est créé sans pack activé par défaut. Vous pourrez activer vos packs et relier vos sources juste après sa création.
          </p>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-[#2563EB] rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
            >
              Créer l'espace
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
