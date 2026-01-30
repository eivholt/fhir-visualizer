import React from 'react';
import { GraphView } from './components/GraphView';
import { SidePanel } from './components/SidePanel';
import { FileUpload } from './components/FileUpload';
import { Controls } from './components/Controls';
import { useStore } from './store/appStore';
import './App.css';

function App() {
  const nodes = useStore(state => state.nodes);
  
  return (
    <div className="app">
      <header className="app-header">
        <h1>FHIR R4 Bundle Visualizer</h1>
        <p>Interactive graph visualization for FHIR resources</p>
      </header>
      
      {nodes.length === 0 && <FileUpload />}
      
      {nodes.length > 0 && (
        <>
          <Controls />
          <GraphView />
        </>
      )}
      
      <SidePanel />
    </div>
  );
}

export default App;
