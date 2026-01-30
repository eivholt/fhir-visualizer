import { create } from 'zustand';
import type { IResource, IBundle } from 'fhirtypes/dist/r4';
import type { GraphNode, GraphEdge, ProcessingStats, DetailLevel } from '../types/fhir';

interface AppState {
  nodes: GraphNode[];
  edges: GraphEdge[];
  selectedResource: IResource | null;
  stats: ProcessingStats | null;
  detailLevel: DetailLevel;
  selectedEncounterId: string | undefined;
  currentBundle: IBundle | null;
  
  setNodes: (nodes: GraphNode[]) => void;
  setEdges: (edges: GraphEdge[]) => void;
  setSelectedResource: (resource: IResource | null) => void;
  setStats: (stats: ProcessingStats | null) => void;
  setDetailLevel: (level: DetailLevel) => void;
  setSelectedEncounterId: (id: string | undefined) => void;
  setCurrentBundle: (bundle: IBundle | null) => void;
}

export const useStore = create<AppState>((set) => ({
  nodes: [],
  edges: [],
  selectedResource: null,
  stats: null,
  detailLevel: 'encounter',
  selectedEncounterId: undefined,
  currentBundle: null,
  
  setNodes: (nodes) => set({ nodes }),
  setEdges: (edges) => set({ edges }),
  setSelectedResource: (resource) => set({ selectedResource: resource }),
  setStats: (stats) => set({ stats }),
  setDetailLevel: (level) => set({ detailLevel: level }),
  setSelectedEncounterId: (id) => set({ selectedEncounterId: id }),
  setCurrentBundle: (bundle) => set({ currentBundle: bundle }),
}));
