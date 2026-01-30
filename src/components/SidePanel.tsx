import React from 'react';
import type { IResource } from 'fhirtypes/dist/r4';
import { useStore } from '../store/appStore';
import './SidePanel.css';

export const SidePanel: React.FC = () => {
  const selectedResource = useStore(state => state.selectedResource);
  const setSelectedResource = useStore(state => state.setSelectedResource);
  
  if (!selectedResource) {
    return null;
  }
  
  return (
    <div className="side-panel">
      <div className="side-panel-header">
        <h2>{selectedResource.resourceType}</h2>
        <button 
          className="close-button"
          onClick={() => setSelectedResource(null)}
        >
          ✕
        </button>
      </div>
      <div className="side-panel-content">
        <pre>{JSON.stringify(selectedResource, null, 2)}</pre>
      </div>
    </div>
  );
};
