import type { IBundle, IResource } from 'fhirtypes/dist/r4';

export interface GraphNode {
  id: string;
  type: string;
  data: {
    label: string;
    resource: IResource;
    resourceType: string;
  };
  position: { x: number; y: number };
  style?: {
    background?: string;
    border?: string;
    borderRadius?: string;
    padding?: string;
  };
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  animated?: boolean;
  style?: {
    stroke?: string;
    strokeWidth?: number;
  };
}

export interface ProcessingStats {
  totalResources: number;
  processingTime: number;
  nodeCount: number;
  edgeCount: number;
}

export type DetailLevel = 'episode' | 'encounter';

export interface EpisodeOfCareReference {
  episodeId: string;
  encounters: string[];
}

export type { IBundle as Bundle, IResource as Resource };
