import type { IBundle, IResource } from 'fhirtypes/dist/r4';
import type { GraphNode, GraphEdge, ProcessingStats, DetailLevel } from '../types/fhir';
import { getResourceColor } from './colors';

// Resource types that should be shown at Episode level
const EPISODE_LEVEL_TYPES = new Set([
  'EpisodeOfCare',
  'Practitioner',
  'Organization',
  'Location',
  'ServiceRequest', // External service requests only
]);

/**
 * Extract all references from a FHIR resource
 */
function extractReferences(resource: IResource): string[] {
  const references: string[] = [];
  
  function traverse(obj: any) {
    if (!obj || typeof obj !== 'object') return;
    
    if (obj.reference && typeof obj.reference === 'string') {
      references.push(obj.reference);
    }
    
    if (Array.isArray(obj)) {
      obj.forEach(item => traverse(item));
    } else {
      Object.values(obj).forEach(value => traverse(value));
    }
  }
  
  traverse(resource);
  return references;
}

/**
 * Parse reference string to extract resource type and ID
 * Handles both standard (Patient/123) and URN (urn:uuid:Patient-123) formats
 */
function parseReference(ref: string): { resourceType: string; id: string; fullRef: string } | null {
  // Handle URN format: urn:uuid:Patient-cdp86
  const urnMatch = ref.match(/^urn:uuid:(\w+)-(.+)$/);
  if (urnMatch) {
    return { 
      resourceType: urnMatch[1], 
      id: urnMatch[2],
      fullRef: ref
    };
  }
  
  // Handle standard format: Patient/patient-1
  const standardMatch = ref.match(/^(\w+)\/(.+)$/);
  if (standardMatch) {
    return { 
      resourceType: standardMatch[1], 
      id: standardMatch[2],
      fullRef: ref
    };
  }
  
  // If no pattern matches, return null
  console.warn('Could not parse reference:', ref);
  return null;
}

/**
 * Check if a ServiceRequest is external (not part of current encounter)
 */
function isExternalServiceRequest(resource: IResource, encounterIds: Set<string>): boolean {
  if (resource.resourceType !== 'ServiceRequest') return false;
  
  const sr = resource as any;
  const encounterRef = sr.encounter?.reference;
  
  if (!encounterRef) return true; // No encounter = external
  
  const parsed = parseReference(encounterRef);
  return !parsed || !encounterIds.has(parsed.id);
}

/**
 * Calculate position for nodes using force-directed layout simulation
 * For large graphs, we use a grid-based approach with clustering
 */
function calculateNodePositions(
  nodes: Map<string, IResource>,
  _edges: [string, string][],
  patientId?: string
): Map<string, { x: number; y: number }> {
  const positions = new Map<string, { x: number; y: number }>();
  const nodeIds = Array.from(nodes.keys()).filter(id => id !== patientId);
  
  // Group nodes by resource type for better layout
  const typeGroups = new Map<string, string[]>();
  nodeIds.forEach(id => {
    const resource = nodes.get(id)!;
    const type = resource.resourceType || 'Unknown';
    if (!typeGroups.has(type)) {
      typeGroups.set(type, []);
    }
    typeGroups.get(type)!.push(id);
  });
  
  // Calculate positions in grid layout
  const nodeSpacing = 200;
  const groupSpacing = 300;
  let currentX = 0;
  let maxY = 0;
  
  typeGroups.forEach((ids, _type) => {
    const nodesPerColumn = 5;
    
    ids.forEach((id, index) => {
      const col = Math.floor(index / nodesPerColumn);
      const row = index % nodesPerColumn;
      
      positions.set(id, {
        x: currentX + col * nodeSpacing,
        y: row * nodeSpacing,
      });
      
      maxY = Math.max(maxY, row * nodeSpacing);
    });
    
    const cols = Math.ceil(ids.length / nodesPerColumn);
    currentX += cols * nodeSpacing + groupSpacing;
  });
  
  return positions;
}

/**
 * Parse FHIR Bundle and create graph structure with parallel processing
 */
export async function parseFhirBundle(
  bundle: IBundle,
  detailLevel: DetailLevel = 'encounter',
  selectedEncounterId?: string
): Promise<{ nodes: GraphNode[]; edges: GraphEdge[]; stats: ProcessingStats }> {
  const startTime = performance.now();
  
  console.log('Parsing bundle with', bundle.entry?.length || 0, 'entries');
  console.log('Detail level:', detailLevel);
  
  if (!bundle.entry || bundle.entry.length === 0) {
    return {
      nodes: [],
      edges: [],
      stats: {
        totalResources: 0,
        processingTime: 0,
        nodeCount: 0,
        edgeCount: 0,
      },
    };
  }
  
  // Build resource map for quick lookup
  const resourceMap = new Map<string, IResource>();
  const patientId = bundle.entry?.find((e: any) => e.resource?.resourceType === 'Patient')?.fullUrl;
  
  // Process resources in parallel batches
  const batchSize = 100;
  const entries = (bundle.entry?.filter((e: any) => e.resource) || []) as { resource: IResource; fullUrl?: string }[];
  
  for (let i = 0; i < entries.length; i += batchSize) {
    const batch = entries.slice(i, i + batchSize);
    await Promise.all(
      batch.map(async entry => {
        const resource = entry.resource;
        const key = entry.fullUrl || (resource.id ? String(resource.id) : `${resource.resourceType || 'Unknown'}/${Math.random()}`);
        resourceMap.set(key, resource);
      })
    );
  }
  
  console.log('Built resource map with', resourceMap.size, 'resources');
  console.log('Resource keys:', Array.from(resourceMap.keys()).slice(0, 5));
  
  // Extract encounters for filtering
  const encounterIds = new Set<string>();
  resourceMap.forEach((resource, key) => {
    if (resource.resourceType === 'Encounter') {
      encounterIds.add(key);
    }
  });
  
  // Filter resources based on detail level
  const filteredResources = new Map<string, IResource>();
  
  console.log('Filtering with detailLevel:', detailLevel, 'selectedEncounterId:', selectedEncounterId);
  
  if (detailLevel === 'episode') {
    // Episode level: show high-level resources only
    console.log('Episode mode: filtering to episode-level resources only');
    resourceMap.forEach((resource, id) => {
      if (resource.resourceType === 'Patient') return; // Skip patient node
      
      const resourceType = resource.resourceType || '';
      if (EPISODE_LEVEL_TYPES.has(resourceType)) {
        // Include if it's an episode-level type
        if (resource.resourceType === 'ServiceRequest') {
          // Only external service requests
          if (isExternalServiceRequest(resource, encounterIds)) {
            filteredResources.set(id, resource);
          }
        } else {
          filteredResources.set(id, resource);
        }
      } else if (resource.resourceType === 'Encounter') {
        filteredResources.set(id, resource);
      }
    });
  } else if (detailLevel === 'encounter' && selectedEncounterId) {
    // Encounter level: show selected encounter and all related details
    console.log('Encounter mode with specific encounter:', selectedEncounterId);
    const selectedEncounter = resourceMap.get(selectedEncounterId);
    if (selectedEncounter) {
      filteredResources.set(selectedEncounterId, selectedEncounter);
      
      // Find all resources related to this encounter
      resourceMap.forEach((resource, id) => {
        if (resource.resourceType === 'Patient') return;
        
        const refs = extractReferences(resource);
        const isRelated = refs.some(ref => {
          const parsed = parseReference(ref);
          return parsed?.fullRef === selectedEncounterId;
        });
        
        if (isRelated) {
          filteredResources.set(id, resource);
        }
      });
    }
  } else {
    // Encounter mode without specific encounter: show all except Patient
    console.log('Encounter mode: showing all resources');
    resourceMap.forEach((resource, id) => {
      if (resource.resourceType !== 'Patient') {
        filteredResources.set(id, resource);
      }
    });
  }
  
  console.log('Filtered to', filteredResources.size, 'resources');
  console.log('Filtered keys:', Array.from(filteredResources.keys()).slice(0, 5));
  
  // Calculate positions
  const positions = calculateNodePositions(filteredResources, [], patientId);
  
  // Create nodes
  const nodes: GraphNode[] = Array.from(filteredResources.entries()).map(([id, resource]) => {
    const pos = positions.get(id) || { x: 0, y: 0 };
    const resourceType = resource.resourceType || 'Unknown';
    
    return {
      id,
      type: 'default',
      data: {
        label: resourceType,
        resource,
        resourceType: resourceType,
      },
      position: pos,
      style: {
        background: getResourceColor(resourceType),
        border: '2px solid #666',
        borderRadius: '8px',
        padding: '10px',
      },
    };
  });
  
  // Extract edges (references between resources)
  const edges: GraphEdge[] = [];
  const edgeSet = new Set<string>(); // Prevent duplicates
  
  console.log('Creating edges from', filteredResources.size, 'resources');
  
  Array.from(filteredResources.entries()).forEach(([sourceId, resource]) => {
    const refs = extractReferences(resource);
    
    refs.forEach(ref => {
      const parsed = parseReference(ref);
      if (parsed && filteredResources.has(parsed.fullRef)) {
        const edgeId = `${sourceId}-${parsed.fullRef}`;
        if (!edgeSet.has(edgeId)) {
          edgeSet.add(edgeId);
          edges.push({
            id: edgeId,
            source: sourceId,
            target: parsed.fullRef,
            animated: false,
            style: {
              stroke: '#666',
              strokeWidth: 2,
            },
          });
        }
      }
    });
  });
  
  console.log('Created', edges.length, 'edges');
  
  const endTime = performance.now();
  
  return {
    nodes,
    edges,
    stats: {
      totalResources: bundle.entry.length,
      processingTime: endTime - startTime,
      nodeCount: nodes.length,
      edgeCount: edges.length,
    },
  };
}
