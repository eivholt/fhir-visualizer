import React, { useCallback } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
} from 'reactflow';
import type { Node, Edge, NodeMouseHandler } from 'reactflow';
import 'reactflow/dist/style.css';
import { useStore } from '../store/appStore';
import './GraphView.css';

export const GraphView: React.FC = () => {
  const nodes = useStore(state => state.nodes);
  const edges = useStore(state => state.edges);
  const setSelectedResource = useStore(state => state.setSelectedResource);
  
  const [flowNodes, setFlowNodes, onNodesChange] = useNodesState(nodes);
  const [flowEdges, setFlowEdges, onEdgesChange] = useEdgesState(edges);
  
  // Update flow nodes when store nodes change
  React.useEffect(() => {
    setFlowNodes(nodes as Node[]);
  }, [nodes, setFlowNodes]);
  
  // Update flow edges when store edges change
  React.useEffect(() => {
    setFlowEdges(edges as Edge[]);
  }, [edges, setFlowEdges]);
  
  const onNodeClick: NodeMouseHandler = useCallback((_event, node) => {
    const graphNode = node as any;
    if (graphNode.data?.resource) {
      setSelectedResource(graphNode.data.resource);
    }
  }, [setSelectedResource]);
  
  if (nodes.length === 0) {
    return (
      <div className="graph-view-empty">
        <p>Upload a FHIR Bundle to visualize</p>
      </div>
    );
  }
  
  return (
    <div className="graph-view">
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        fitView
        minZoom={0.1}
        maxZoom={4}
        attributionPosition="bottom-left"
      >
        <Background />
        <Controls />
        <MiniMap 
          nodeColor={(node: any) => node.style?.background || '#e0e0e0'}
          maskColor="rgba(0, 0, 0, 0.1)"
        />
      </ReactFlow>
    </div>
  );
};
