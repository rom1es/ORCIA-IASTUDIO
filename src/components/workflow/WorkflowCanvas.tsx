import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Bot,
  CheckCircle2,
  Cog,
  LayoutGrid,
  Lightbulb,
  Maximize2,
  Plus,
  Repeat,
  Scale,
  ShieldCheck,
  Trash2,
  UserRound,
  X,
  XCircle,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  LoopInnerKind,
  PortId,
  SimTraceEvent,
  WorkflowBrickKind,
  WorkflowEdge,
  WorkflowNode,
  WorkflowSelection,
  WorkflowTemplate,
} from '../../types/workflowStudio';
import {
  getNodeDimensions,
  getOutputPortsForKind,
  hasSuboptimalOrderInLoop,
  WORKFLOW_TEMPLATES,
} from '../../data/workflowStudioData';

interface WorkflowCanvasProps {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  selection: WorkflowSelection;
  onSelect: (sel: WorkflowSelection) => void;
  onAddNode: (kind: WorkflowBrickKind, pos?: { x: number; y: number }) => void;
  onMoveNode: (nodeId: string, x: number, y: number) => void;
  onDeleteNode: (nodeId: string) => void;
  onConnect: (sourceId: string, sourcePort: PortId, targetId: string) => void;
  onDeleteEdge: (edgeId: string) => void;
  onAutoLayout: () => void;
  onLoadTemplate: (template: WorkflowTemplate) => void;
  /** Zone d'essai inner controls */
  onAddLoopItem: (loopNodeId: string, kind: LoopInnerKind) => void;
  onMoveLoopItem: (loopNodeId: string, itemId: string, dir: 'up' | 'down') => void;
  onDeleteLoopItem: (loopNodeId: string, itemId: string) => void;
  onOptimizeLoopOrder: (loopNodeId: string) => void;
  onToggleLoopStrategy: (loopNodeId: string) => void;
  /** Live simulation overlay */
  simActiveNodeId: string | null;
  simActiveInnerItemId: string | null;
  simActiveEdgeId: string | null;
  simAttemptByLoop: Record<string, number>;
  simIsRunning: boolean;
  simVisibleEvents: SimTraceEvent[];
}

function getBrickStyle(kind: WorkflowBrickKind) {
  switch (kind) {
    case 'Action fixe':
      return {
        icon: Cog,
        iconBg: 'bg-slate-100 text-slate-700',
        labelColor: 'text-slate-600',
        accent: '#475569',
      };
    case 'Action IA':
      return {
        icon: Bot,
        iconBg: 'bg-blue-50 text-[#2563EB]',
        labelColor: 'text-[#2563EB]',
        accent: '#2563EB',
      };
    case 'Règle fixe':
      return {
        icon: ShieldCheck,
        iconBg: 'bg-emerald-50 text-emerald-700',
        labelColor: 'text-emerald-700',
        accent: '#059669',
      };
    case 'Jugement IA':
      return {
        icon: Scale,
        iconBg: 'bg-indigo-50 text-indigo-700',
        labelColor: 'text-indigo-700',
        accent: '#4F46E5',
      };
    case 'Action humaine':
      return {
        icon: UserRound,
        iconBg: 'bg-amber-50 text-amber-700',
        labelColor: 'text-amber-700',
        accent: '#D97706',
      };
    case "Zone d'essai":
      return {
        icon: Repeat,
        iconBg: 'bg-indigo-50 text-indigo-600',
        labelColor: 'text-indigo-700',
        accent: '#4F46E5',
      };
  }
}

function getEdgeStroke(port: PortId, isSelected: boolean, isActiveSim: boolean) {
  if (isActiveSim) return '#2563EB';
  if (isSelected) return '#1D4ED8';
  switch (port) {
    case 'pass':
    case 'loop_valid':
      return '#16A34A';
    case 'fail':
    case 'loop_limit':
      return '#D97706';
    case 'error':
      return '#DC2626';
    default:
      return '#94A3B8';
  }
}

export function WorkflowCanvas({
  nodes,
  edges,
  selection,
  onSelect,
  onAddNode,
  onMoveNode,
  onDeleteNode,
  onConnect,
  onDeleteEdge,
  onAutoLayout,
  onLoadTemplate,
  onAddLoopItem,
  onMoveLoopItem,
  onDeleteLoopItem,
  onOptimizeLoopOrder,
  onToggleLoopStrategy,
  simActiveNodeId,
  simActiveInnerItemId,
  simActiveEdgeId,
  simAttemptByLoop,
  simIsRunning,
  simVisibleEvents,
}: WorkflowCanvasProps) {
  const viewportRef = useRef<HTMLDivElement>(null);

  const [zoom, setZoom] = useState(0.92);
  const [pan, setPan] = useState({ x: 30, y: 20 });

  // Node drag state
  const [dragging, setDragging] = useState<{
    nodeId: string;
    startMouseX: number;
    startMouseY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);

  // Background pan state
  const [panning, setPanning] = useState<{
    startMouseX: number;
    startMouseY: number;
    origPanX: number;
    origPanY: number;
  } | null>(null);

  // Interactive port-to-port wiring state
  const [connecting, setConnecting] = useState<{
    sourceId: string;
    sourcePort: PortId;
    portLabel: string;
    mouseWorldX: number;
    mouseWorldY: number;
  } | null>(null);

  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes]);

  // Latest sim event per node or inner item
  const latestEventByNode = useMemo(() => {
    const map: Record<string, SimTraceEvent> = {};
    simVisibleEvents.forEach((ev) => {
      map[ev.nodeId] = ev;
      if (ev.innerItemId) {
        map[`inner:${ev.innerItemId}`] = ev;
      }
    });
    return map;
  }, [simVisibleEvents]);

  const toWorldCoords = useCallback(
    (clientX: number, clientY: number) => {
      const rect = viewportRef.current?.getBoundingClientRect();
      if (!rect) return { x: 0, y: 0 };
      return {
        x: (clientX - rect.left - pan.x) / zoom,
        y: (clientY - rect.top - pan.y) / zoom,
      };
    },
    [pan, zoom]
  );

  // Keyboard shortcuts: Escape cancels wiring, Delete/Backspace removes selected edge
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape' && connecting) {
        setConnecting(null);
        return;
      }
      if (!isInput && (e.key === 'Delete' || e.key === 'Backspace')) {
        if (selection.type === 'edge') {
          e.preventDefault();
          onDeleteEdge(selection.edgeId);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [connecting, selection, onDeleteEdge]);

  // Global mouse move/up for dragging, panning, and live wire preview
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (dragging) {
        const dx = (e.clientX - dragging.startMouseX) / zoom;
        const dy = (e.clientY - dragging.startMouseY) / zoom;
        const moved = dragging.moved || Math.hypot(dx, dy) > 3;
        if (moved && !dragging.moved) {
          setDragging((prev) => (prev ? { ...prev, moved: true } : null));
        }
        onMoveNode(
          dragging.nodeId,
          Math.max(16, Math.round(dragging.origX + dx)),
          Math.max(16, Math.round(dragging.origY + dy))
        );
      } else if (panning) {
        const dx = e.clientX - panning.startMouseX;
        const dy = e.clientY - panning.startMouseY;
        setPan({
          x: panning.origPanX + dx,
          y: panning.origPanY + dy,
        });
      } else if (connecting) {
        const world = toWorldCoords(e.clientX, e.clientY);
        setConnecting((prev) =>
          prev
            ? { ...prev, mouseWorldX: world.x, mouseWorldY: world.y }
            : null
        );
      }
    };

    const handleMouseUp = () => {
      if (dragging) setDragging(null);
      if (panning) setPanning(null);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragging, panning, connecting, zoom, onMoveNode, toWorldCoords]);

  const getOutputPortCoords = useCallback(
    (node: WorkflowNode, portId: PortId) => {
      const dims = getNodeDimensions(node);
      const ports = getOutputPortsForKind(node.kind);
      const idx = Math.max(
        0,
        ports.findIndex((p) => p.id === portId)
      );
      const count = ports.length;
      const ratio = count === 1 ? 0.5 : idx === 0 ? 0.28 : 0.72;
      return {
        x: node.x + dims.width * ratio,
        y: node.y + dims.height,
      };
    },
    []
  );

  const getInputPortCoords = useCallback((node: WorkflowNode) => {
    const dims = getNodeDimensions(node);
    return {
      x: node.x + dims.width / 2,
      y: node.y,
    };
  }, []);

  const buildBezierPath = (
    x1: number,
    y1: number,
    x2: number,
    y2: number
  ) => {
    const dy = Math.max(48, Math.abs(y2 - y1) * 0.55);
    const c1y = y1 + dy;
    const c2y = y2 - dy;
    const path = `M ${x1} ${y1} C ${x1} ${c1y}, ${x2} ${c2y}, ${x2} ${y2}`;
    // Midpoint at t=0.5 for label placement
    const midX = 0.125 * x1 + 0.375 * x1 + 0.375 * x2 + 0.125 * x2;
    const midY = 0.125 * y1 + 0.375 * c1y + 0.375 * c2y + 0.125 * y2;
    return { path, midX, midY };
  };

  const handleCenterView = useCallback(() => {
    if (nodes.length === 0) {
      setPan({ x: 30, y: 20 });
      setZoom(0.95);
      return;
    }
    const minX = Math.min(...nodes.map((n) => n.x));
    const minY = Math.min(...nodes.map((n) => n.y));
    setZoom(0.9);
    setPan({
      x: Math.round(48 - minX * 0.9),
      y: Math.round(32 - minY * 0.9),
    });
  }, [nodes]);

  const handleAddFromPalette = (kind: WorkflowBrickKind) => {
    const rect = viewportRef.current?.getBoundingClientRect();
    if (!rect) {
      onAddNode(kind);
      return;
    }
    const centerWorld = toWorldCoords(
      rect.left + rect.width * 0.48,
      rect.top + rect.height * 0.35
    );
    const jitter = (nodes.length % 4) * 28;
    onAddNode(kind, {
      x: Math.max(40, Math.round(centerWorld.x - 135 + jitter)),
      y: Math.max(36, Math.round(centerWorld.y - 60 + jitter)),
    });
  };

  const startWiring = (
    e: React.MouseEvent,
    node: WorkflowNode,
    portId: PortId,
    portLabel: string
  ) => {
    e.stopPropagation();
    const world = toWorldCoords(e.clientX, e.clientY);
    setConnecting({
      sourceId: node.id,
      sourcePort: portId,
      portLabel,
      mouseWorldX: world.x,
      mouseWorldY: world.y,
    });
  };

  const completeWiring = (e: React.MouseEvent, targetNodeId: string) => {
    e.stopPropagation();
    if (!connecting) return;
    onConnect(connecting.sourceId, connecting.sourcePort, targetNodeId);
    setConnecting(null);
  };

  const paletteBricks: { kind: WorkflowBrickKind; short: string }[] = [
    { kind: 'Action fixe', short: 'Action fixe' },
    { kind: 'Action IA', short: 'Action IA' },
    { kind: 'Règle fixe', short: 'Règle fixe' },
    { kind: 'Jugement IA', short: 'Jugement IA' },
    { kind: 'Action humaine', short: 'Action humaine' },
    { kind: "Zone d'essai", short: "Zone d'essai" },
  ];

  // Live preview wire coordinates
  const livePreviewCurve = useMemo(() => {
    if (!connecting) return null;
    const srcNode = nodeMap.get(connecting.sourceId);
    if (!srcNode) return null;
    const start = getOutputPortCoords(srcNode, connecting.sourcePort);
    return buildBezierPath(
      start.x,
      start.y,
      connecting.mouseWorldX,
      connecting.mouseWorldY
    );
  }, [connecting, nodeMap, getOutputPortCoords]);

  return (
    <div className="h-full flex flex-col min-h-0 bg-[#F8FAFC] select-none">
      {/* TOP BRICK PALETTE & CANVAS TOOLS */}
      <div className="px-4 py-2 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
        {/* Add Brick Buttons */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-semibold text-slate-400 mr-1 hidden xl:inline">
            Ajouter :
          </span>
          {paletteBricks.map(({ kind, short }) => {
            const st = getBrickStyle(kind);
            const Icon = st.icon;
            return (
              <button
                key={kind}
                type="button"
                onClick={() => handleAddFromPalette(kind)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap ${
                  kind === "Zone d'essai"
                    ? 'bg-indigo-50/70 text-indigo-700 border-indigo-200 hover:bg-indigo-100/70'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                }`}
              >
                <Plus className="w-3 h-3 opacity-60" />
                <Icon className={`w-3.5 h-3.5 ${st.labelColor}`} />
                <span>{short}</span>
              </button>
            );
          })}
        </div>

        {/* Auto-Align + Zoom Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            disabled={nodes.length === 0}
            onClick={() => {
              onAutoLayout();
              window.setTimeout(() => handleCenterView(), 30);
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40 transition-colors whitespace-nowrap"
            title="Réorganiser automatiquement les étapes sans chevauchement"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>Auto-aligner</span>
          </button>

          <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white overflow-hidden">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.1).toFixed(2))))}
              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-50"
              aria-label="Dézoomer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-2 text-[11px] font-medium text-slate-600 tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.4, Number((z + 0.1).toFixed(2))))}
              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-50"
              aria-label="Zoomer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleCenterView}
              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-50 border-l border-slate-200"
              title="Recentrer le canevas"
              aria-label="Recentrer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* 2D INTERACTIVE VIEWPORT */}
      <div
        ref={viewportRef}
        onMouseDown={(e) => {
          if (connecting) {
            setConnecting(null);
            return;
          }
          onSelect({ type: 'none' });
          setPanning({
            startMouseX: e.clientX,
            startMouseY: e.clientY,
            origPanX: pan.x,
            origPanY: pan.y,
          });
        }}
        className={`relative flex-1 min-h-0 overflow-hidden ${
          panning ? 'cursor-grabbing' : connecting ? 'cursor-crosshair' : 'cursor-grab'
        }`}
        style={{
          backgroundImage: 'radial-gradient(#CBD5E1 1px, transparent 1px)',
          backgroundSize: `${Math.round(22 * zoom)}px ${Math.round(22 * zoom)}px`,
          backgroundPosition: `${pan.x}px ${pan.y}px`,
        }}
      >
        {/* Active Wiring Hint Banner */}
        {connecting && (
          <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2.5 bg-slate-900 text-white text-xs px-4 py-2 rounded-xl shadow-lg">
            <span>
              Cliquez sur une autre étape pour relier{' '}
              <strong>« {connecting.portLabel} »</strong>
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setConnecting(null);
              }}
              className="text-slate-300 hover:text-white underline text-[11px]"
            >
              Annuler (Échap)
            </button>
          </div>
        )}

        {/* BLANK CANVAS ONBOARDING OVERLAY */}
        {nodes.length === 0 && (
          <div
            onMouseDown={(e) => e.stopPropagation()}
            className="absolute inset-0 z-20 flex items-center justify-center p-6 pointer-events-none"
          >
            <div className="pointer-events-auto max-w-xl w-full bg-white border border-slate-200 rounded-2xl p-7 shadow-sm space-y-6 text-center">
              <div className="space-y-1.5">
                <h2 className="text-base font-semibold text-slate-900">
                  Canevas vierge prêt à concevoir
                </h2>
                <p className="text-xs text-slate-500 leading-relaxed max-w-md mx-auto">
                  Ajoutez librement vos étapes, vos contrôles fixes ou IA, vos branches d’erreur et vos Zones d’essai bornées — ou démarrez depuis un modèle métier.
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Démarrer avec une première brique
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {paletteBricks.map(({ kind, short }) => {
                    const st = getBrickStyle(kind);
                    const Icon = st.icon;
                    return (
                      <button
                        key={kind}
                        type="button"
                        onClick={() => onAddNode(kind, { x: 340, y: 60 })}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium bg-slate-50 text-slate-800 border border-slate-200 hover:border-blue-300 hover:bg-blue-50/60 transition-colors"
                      >
                        <Icon className={`w-3.5 h-3.5 ${st.labelColor}`} />
                        <span>{short}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 space-y-2.5 text-left">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 text-center">
                  Ou charger un modèle prêt à l'emploi
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {WORKFLOW_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => onLoadTemplate(tpl)}
                      className="text-left p-3 rounded-xl border border-slate-200 hover:border-[#2563EB] hover:bg-blue-50/30 transition-colors space-y-1"
                    >
                      <div className="text-[10px] font-semibold text-[#2563EB]">
                        {tpl.category}
                      </div>
                      <div className="text-xs font-semibold text-slate-900 leading-snug">
                        {tpl.name}
                      </div>
                      <p className="text-[11px] text-slate-500 line-clamp-2 leading-snug">
                        {tpl.subtitle}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TRANSFORMED 2D WORLD LAYER */}
        <div
          className="absolute inset-0 origin-top-left"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          }}
        >
          {/* SVG WIRES LAYER */}
          <svg
            className="absolute top-0 left-0 overflow-visible pointer-events-none"
            width="1"
            height="1"
          >
            <defs>
              {[
                { id: 'arrow-slate', color: '#94A3B8' },
                { id: 'arrow-blue', color: '#2563EB' },
                { id: 'arrow-emerald', color: '#16A34A' },
                { id: 'arrow-amber', color: '#D97706' },
                { id: 'arrow-crimson', color: '#DC2626' },
              ].map((m) => (
                <marker
                  key={m.id}
                  id={m.id}
                  viewBox="0 0 10 10"
                  refX="8"
                  refY="5"
                  markerWidth="6.5"
                  markerHeight="6.5"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill={m.color} />
                </marker>
              ))}
            </defs>

            {edges.map((edge) => {
              const src = nodeMap.get(edge.sourceId);
              const tgt = nodeMap.get(edge.targetId);
              if (!src || !tgt) return null;
              const start = getOutputPortCoords(src, edge.sourcePort);
              const end = getInputPortCoords(tgt);
              const { path, midX, midY } = buildBezierPath(
                start.x,
                start.y,
                end.x,
                end.y
              );

              const isSelected =
                selection.type === 'edge' && selection.edgeId === edge.id;
              const isActiveSim = simActiveEdgeId === edge.id;
              const stroke = getEdgeStroke(edge.sourcePort, isSelected, isActiveSim);
              const markerId = isActiveSim || isSelected
                ? 'arrow-blue'
                : edge.sourcePort === 'pass' || edge.sourcePort === 'loop_valid'
                  ? 'arrow-emerald'
                  : edge.sourcePort === 'fail' || edge.sourcePort === 'loop_limit'
                    ? 'arrow-amber'
                    : edge.sourcePort === 'error'
                      ? 'arrow-crimson'
                      : 'arrow-slate';

              return (
                <g key={edge.id} className="pointer-events-auto">
                  {/* Wide transparent hit area for easy clicking */}
                  <path
                    d={path}
                    fill="none"
                    stroke="transparent"
                    strokeWidth={18}
                    className="cursor-pointer"
                    onMouseDown={(e) => e.stopPropagation()}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelect({ type: 'edge', edgeId: edge.id });
                    }}
                  />
                  <path
                    d={path}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={isSelected || isActiveSim ? 3 : 2}
                    strokeDasharray={
                      edge.sourcePort === 'error' ? '6 4' : undefined
                    }
                    markerEnd={`url(#${markerId})`}
                    className="pointer-events-none transition-colors"
                  />

                  {/* Mid-wire label or selected delete badge */}
                  {(edge.label || isSelected) && (
                    <foreignObject
                      x={midX - 80}
                      y={midY - 14}
                      width={160}
                      height={28}
                      className="overflow-visible pointer-events-auto"
                    >
                      <div className="flex items-center justify-center">
                        <div
                          onMouseDown={(e) => e.stopPropagation()}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelect({ type: 'edge', edgeId: edge.id });
                          }}
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold border shadow-xs cursor-pointer whitespace-nowrap ${
                            isSelected
                              ? 'bg-[#2563EB] text-white border-[#2563EB]'
                              : edge.sourcePort === 'error'
                                ? 'bg-red-50 text-red-700 border-red-200'
                                : edge.sourcePort === 'fail' ||
                                    edge.sourcePort === 'loop_limit'
                                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                                  : edge.sourcePort === 'pass' ||
                                      edge.sourcePort === 'loop_valid'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-white text-slate-600 border-slate-200'
                          }`}
                        >
                          <span>{edge.label || 'Lien'}</span>
                          {isSelected && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDeleteEdge(edge.id);
                              }}
                              title="Supprimer ce lien"
                              className="ml-0.5 hover:text-red-200"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                    </foreignObject>
                  )}
                </g>
              );
            })}

            {/* Live Wiring Preview Curve */}
            {livePreviewCurve && (
              <path
                d={livePreviewCurve.path}
                fill="none"
                stroke="#2563EB"
                strokeWidth={2.5}
                strokeDasharray="6 4"
                markerEnd="url(#arrow-blue)"
              />
            )}
          </svg>

          {/* NODES LAYER */}
          {nodes.map((node) => {
            const dims = getNodeDimensions(node);
            const style = getBrickStyle(node.kind);
            const Icon = style.icon;
            const ports = getOutputPortsForKind(node.kind);

            const isNodeSelected =
              selection.type === 'node' && selection.nodeId === node.id;
            const isActiveSim = simActiveNodeId === node.id;
            const latestEv = latestEventByNode[node.id];
            const isValidWireTarget =
              !!connecting && connecting.sourceId !== node.id;

            const isLoop = node.kind === "Zone d'essai" && !!node.loopData;
            const orangeConnected = isLoop
              ? edges.some(
                  (e) =>
                    e.sourceId === node.id && e.sourcePort === 'loop_limit'
                )
              : true;
            const suboptimalOrder = isLoop && hasSuboptimalOrderInLoop(node);
            const liveAttempt = simAttemptByLoop[node.id];

            return (
              <div
                key={node.id}
                style={{
                  left: node.x,
                  top: node.y,
                  width: dims.width,
                }}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  if (connecting) {
                    if (connecting.sourceId !== node.id) {
                      completeWiring(e, node.id);
                    }
                    return;
                  }
                  onSelect({ type: 'node', nodeId: node.id });
                  setDragging({
                    nodeId: node.id,
                    startMouseX: e.clientX,
                    startMouseY: e.clientY,
                    origX: node.x,
                    origY: node.y,
                    moved: false,
                  });
                }}
                className={`absolute rounded-xl transition-shadow ${
                  isLoop
                    ? `border-2 border-dashed bg-slate-50/90 ${
                        isActiveSim
                          ? 'border-[#2563EB] ring-2 ring-blue-500/25 shadow-md'
                          : isNodeSelected
                            ? 'border-[#2563EB] ring-2 ring-blue-500/15 shadow-sm'
                            : 'border-indigo-300 hover:border-indigo-400 shadow-xs'
                      }`
                    : `bg-white border ${
                        isActiveSim
                          ? 'border-[#2563EB] ring-2 ring-blue-500/25 shadow-md'
                          : isNodeSelected
                            ? 'border-[#2563EB] ring-2 ring-blue-500/15 shadow-sm'
                            : latestEv?.outcome === 'failed'
                              ? 'border-red-300 shadow-xs'
                              : latestEv?.outcome === 'passed'
                                ? 'border-emerald-300 shadow-xs'
                                : 'border-slate-200 hover:border-slate-300 shadow-[0_1px_3px_rgba(15,23,42,0.05)]'
                      }`
                } ${
                  isValidWireTarget
                    ? 'ring-2 ring-blue-400/60 border-[#2563EB] cursor-pointer'
                    : 'cursor-move'
                }`}
              >
                {/* TOP INPUT PORT HANDLE */}
                <button
                  type="button"
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    if (isValidWireTarget) completeWiring(e, node.id);
                  }}
                  title="Port d'entrée"
                  aria-label={`Entrée de ${node.title}`}
                  className={`absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full border-2 transition-transform ${
                    isValidWireTarget
                      ? 'bg-[#2563EB] border-white scale-125 shadow-sm'
                      : 'bg-white border-slate-300 hover:border-[#2563EB]'
                  }`}
                />

                {isLoop && node.loopData ? (
                  /* ==================== ZONE D'ESSAI CONTAINER NODE ==================== */
                  <div className="flex flex-col">
                    {/* Loop Header */}
                    <div className="px-3.5 py-2.5 border-b border-indigo-200/70 bg-white/80 rounded-t-xl flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="w-6 h-6 rounded-md bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                          <Repeat className="w-3.5 h-3.5" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-slate-900 truncate">
                            {node.title}
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span
                              className={`text-[10px] font-semibold px-1.5 py-0.5 rounded tabular-nums ${
                                liveAttempt
                                  ? 'bg-[#2563EB] text-white'
                                  : 'bg-indigo-50 text-indigo-700'
                              }`}
                            >
                              {liveAttempt
                                ? `Essai ${liveAttempt}/${node.loopData.maxAttempts}`
                                : `↻ Max ${node.loopData.maxAttempts} essais`}
                            </span>
                            <button
                              type="button"
                              onMouseDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleLoopStrategy(node.id);
                              }}
                              className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                              title="Basculer Arrêt rapide / Agrégation"
                            >
                              {node.loopData.strategy}
                            </button>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onMouseDown={(e) => e.stopPropagation()}
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteNode(node.id);
                        }}
                        title="Supprimer cette Zone d'essai"
                        className="p-1 text-slate-400 hover:text-red-600 rounded hover:bg-red-50 transition-colors shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* FinOps Gate Order Suggestion */}
                    {suboptimalOrder && (
                      <div
                        onMouseDown={(e) => e.stopPropagation()}
                        className="mx-3 mt-2.5 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-2 flex items-center justify-between gap-2 text-[10px] text-amber-900"
                      >
                        <div className="flex items-start gap-1.5 leading-snug">
                          <Lightbulb className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                          <span>
                            Placez vos règles fixes avant le jugement IA pour économiser des appels IA.
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOptimizeLoopOrder(node.id);
                          }}
                          className="shrink-0 px-2 py-1 rounded bg-white border border-amber-300 font-semibold text-amber-900 hover:bg-amber-100/60"
                        >
                          Optimiser
                        </button>
                      </div>
                    )}

                    {/* Variable Internal Steps & Gates List */}
                    <div className="p-3 space-y-2">
                      {node.loopData.items.length === 0 ? (
                        <div className="text-[11px] text-slate-400 text-center py-3 border border-dashed border-slate-200 rounded-lg bg-white/60">
                          Ajoutez une action ou un contrôle ci-dessous
                        </div>
                      ) : (
                        node.loopData.items.map((item, idx) => {
                          const itemSt = getBrickStyle(item.kind);
                          const ItemIcon = itemSt.icon;
                          const isItemSelected =
                            selection.type === 'loop-item' &&
                            selection.nodeId === node.id &&
                            selection.itemId === item.id;
                          const isItemActiveSim =
                            simActiveInnerItemId === item.id;
                          const itemEv = latestEventByNode[`inner:${item.id}`];

                          return (
                            <div
                              key={item.id}
                              onMouseDown={(e) => e.stopPropagation()}
                              onClick={(e) => {
                                e.stopPropagation();
                                onSelect({
                                  type: 'loop-item',
                                  nodeId: node.id,
                                  itemId: item.id,
                                });
                              }}
                              className={`bg-white rounded-lg border px-2.5 py-2 flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                                isItemActiveSim
                                  ? 'border-[#2563EB] ring-2 ring-blue-500/20'
                                  : isItemSelected
                                    ? 'border-[#2563EB] bg-blue-50/30'
                                    : itemEv?.outcome === 'failed'
                                      ? 'border-red-300'
                                      : itemEv?.outcome === 'passed'
                                        ? 'border-emerald-300'
                                        : 'border-slate-200 hover:border-slate-300'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <span
                                  className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${itemSt.iconBg}`}
                                >
                                  <ItemIcon className="w-3.5 h-3.5" />
                                </span>
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <span
                                      className={`text-[10px] font-semibold ${itemSt.labelColor}`}
                                    >
                                      {item.kind}
                                    </span>
                                    {itemEv?.outcome === 'passed' && (
                                      <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                    )}
                                    {itemEv?.outcome === 'failed' && (
                                      <XCircle className="w-3 h-3 text-red-600" />
                                    )}
                                  </div>
                                  <div className="text-xs font-medium text-slate-900 truncate">
                                    {item.title}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-0.5 shrink-0">
                                <button
                                  type="button"
                                  disabled={idx === 0}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onMoveLoopItem(node.id, item.id, 'up');
                                  }}
                                  className="p-0.5 text-slate-400 hover:text-[#2563EB] disabled:opacity-25"
                                  title="Monter"
                                >
                                  <ArrowUp className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  disabled={
                                    idx === node.loopData!.items.length - 1
                                  }
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onMoveLoopItem(node.id, item.id, 'down');
                                  }}
                                  className="p-0.5 text-slate-400 hover:text-[#2563EB] disabled:opacity-25"
                                  title="Descendre"
                                >
                                  <ArrowDown className="w-3 h-3" />
                                </button>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onDeleteLoopItem(node.id, item.id);
                                  }}
                                  className="p-0.5 text-slate-400 hover:text-red-600"
                                  title="Retirer de la boucle"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              </div>
                            </div>
                          );
                        })
                      )}

                      {/* Quick-add variable gates/actions inside the Zone d'essai */}
                      <div
                        onMouseDown={(e) => e.stopPropagation()}
                        className="flex items-center gap-1 pt-1 flex-wrap"
                      >
                        {(
                          ['Action IA', 'Règle fixe', 'Jugement IA'] as LoopInnerKind[]
                        ).map((k) => (
                          <button
                            key={k}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onAddLoopItem(node.id, k);
                            }}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] font-medium bg-white border border-slate-200 text-slate-600 hover:border-indigo-300 hover:text-indigo-700 transition-colors"
                          >
                            <Plus className="w-2.5 h-2.5" />
                            <span>{k}</span>
                          </button>
                        ))}
                      </div>

                      {!orangeConnected && (
                        <div className="rounded-lg bg-amber-100/90 border border-amber-300 px-2.5 py-1.5 flex items-center gap-1.5 text-[10px] font-medium text-amber-950">
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                          <span>
                            Reliez la sortie orange « Limite atteinte » pour publier.
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Loop Mandatory Output Ports */}
                    <div className="px-3 py-2 border-t border-indigo-200/70 bg-white/90 rounded-b-xl grid grid-cols-2 gap-2">
                      {ports.map((port) => {
                        const isOrange = port.id === 'loop_limit';
                        const isMissing = isOrange && !orangeConnected;
                        return (
                          <button
                            key={port.id}
                            type="button"
                            onMouseDown={(e) => e.stopPropagation()}
                            onClick={(e) =>
                              startWiring(e, node, port.id, port.label)
                            }
                            className={`flex items-center justify-center gap-1 py-1 px-2 rounded-lg text-[11px] font-semibold border transition-colors ${
                              port.id === 'loop_valid'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                                : isMissing
                                  ? 'bg-amber-100 text-amber-950 border-amber-400 hover:bg-amber-200/80'
                                  : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                            }`}
                            title="Cliquez puis sélectionnez une étape cible pour relier cette sortie"
                          >
                            <span>{port.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  /* ==================== STANDARD BRICK NODE ==================== */
                  <div className="flex flex-col">
                    <div className="p-3.5 space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${style.iconBg}`}
                          >
                            <Icon className="w-3.5 h-3.5" />
                          </span>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`text-[10px] font-semibold ${style.labelColor}`}
                              >
                                {node.kind}
                              </span>
                              {isActiveSim && simIsRunning && (
                                <span className="text-[10px] font-semibold text-[#2563EB]">
                                  · En cours
                                </span>
                              )}
                              {!isActiveSim && latestEv?.outcome === 'passed' && (
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              )}
                              {!isActiveSim && latestEv?.outcome === 'failed' && (
                                <XCircle className="w-3 h-3 text-red-600" />
                              )}
                              {!isActiveSim &&
                                latestEv?.outcome === 'escalated' && (
                                  <AlertTriangle className="w-3 h-3 text-amber-600" />
                                )}
                            </div>
                            <h3 className="text-xs font-semibold text-slate-900 truncate">
                              {node.title}
                            </h3>
                          </div>
                        </div>

                        <button
                          type="button"
                          onMouseDown={(e) => e.stopPropagation()}
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteNode(node.id);
                          }}
                          title="Supprimer cette étape"
                          className="p-1 text-slate-300 hover:text-red-600 rounded hover:bg-red-50 transition-colors shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <p className="text-[11px] text-slate-500 line-clamp-2 leading-snug">
                        {node.summary}
                      </p>
                    </div>

                    {/* Explicit Output Port Buttons (Succès/Validé + Erreur/Refus) */}
                    <div className="px-2.5 py-1.5 border-t border-slate-100 bg-slate-50/70 rounded-b-xl grid grid-cols-2 gap-1.5">
                      {ports.map((port) => (
                        <button
                          key={port.id}
                          type="button"
                          onMouseDown={(e) => e.stopPropagation()}
                          onClick={(e) =>
                            startWiring(e, node, port.id, port.label)
                          }
                          className={`py-1 px-1.5 rounded-md text-[10px] font-semibold border text-center transition-colors truncate ${
                            port.tone === 'emerald'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                              : port.tone === 'amber'
                                ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                                : port.tone === 'crimson'
                                  ? 'bg-white text-red-700 border-red-200 hover:bg-red-50'
                                  : 'bg-white text-slate-700 border-slate-200 hover:border-[#2563EB] hover:text-[#2563EB]'
                          }`}
                          title={`Relier « ${port.label} » à une autre étape`}
                        >
                          {port.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
