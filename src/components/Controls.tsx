import React from 'react';
import { useStore } from '../store/appStore';
import type { DetailLevel } from '../types/fhir';
import './Controls.css';

export const Controls: React.FC = () => {
  const detailLevel = useStore(state => state.detailLevel);
  const setDetailLevel = useStore(state => state.setDetailLevel);
  const stats = useStore(state => state.stats);
  const selectedEncounterId = useStore(state => state.selectedEncounterId);
  const setSelectedEncounterId = useStore(state => state.setSelectedEncounterId);
  const nodes = useStore(state => state.nodes);
  const setNodes = useStore(state => state.setNodes);
  const setEdges = useStore(state => state.setEdges);
  const setStats = useStore(state => state.setStats);
  
  const handleReset = () => {
    setNodes([]);
    setEdges([]);
    setStats(null);
  };
  
  // Get list of encounters for dropdown
  const encounters = nodes.filter(node => node.data.resourceType === 'Encounter');
  
  const handleDetailLevelChange = (level: DetailLevel) => {
    setDetailLevel(level);
    if (level === 'episode') {
      setSelectedEncounterId(undefined);
    }
  };
  
  return (
    <div className="controls-panel">
      <div className="controls-section">
        <h3>File</h3>
        <button className="upload-new-button" onClick={handleReset}>
          📁 Upload New Bundle
        </button>
      </div>
      
      <div className="controls-section">
        <h3>Level of Detail</h3>
        <div className="button-group">
          <button
            className={detailLevel === 'episode' ? 'active' : ''}
            onClick={() => handleDetailLevelChange('episode')}
          >
            Episode of Care
          </button>
          <button
            className={detailLevel === 'encounter' ? 'active' : ''}
            onClick={() => handleDetailLevelChange('encounter')}
          >
            Encounter
          </button>
        </div>
      </div>
      
      {detailLevel === 'encounter' && encounters.length > 0 && (
        <div className="controls-section">
          <h3>Select Encounter</h3>
          <select
            value={selectedEncounterId || ''}
            onChange={(e) => setSelectedEncounterId(e.target.value || undefined)}
          >
            <option value="">All Encounters</option>
            {encounters.map(encounter => (
              <option key={encounter.id} value={encounter.id}>
                {encounter.id}
              </option>
            ))}
          </select>
        </div>
      )}
      
      {stats && (
        <div className="controls-section stats">
          <h3>Statistics</h3>
          <div className="stat-item">
            <span className="stat-label">Total Resources:</span>
            <span className="stat-value">{stats.totalResources}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Nodes Displayed:</span>
            <span className="stat-value">{stats.nodeCount}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Edges:</span>
            <span className="stat-value">{stats.edgeCount}</span>
          </div>
          <div className="stat-item">
            <span className="stat-label">Processing Time:</span>
            <span className="stat-value">{stats.processingTime.toFixed(2)} ms</span>
          </div>
        </div>
      )}
    </div>
  );
};
