import React, { useState } from 'react';
import type { IBundle } from 'fhirtypes/dist/r4';
import { useStore } from '../store/appStore';
import { parseFhirBundle } from '../utils/fhirParser';
import './FileUpload.css';

export const FileUpload: React.FC = () => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const setNodes = useStore(state => state.setNodes);
  const setEdges = useStore(state => state.setEdges);
  const setStats = useStore(state => state.setStats);
  const setCurrentBundle = useStore(state => state.setCurrentBundle);
  const currentBundle = useStore(state => state.currentBundle);
  const detailLevel = useStore(state => state.detailLevel);
  const selectedEncounterId = useStore(state => state.selectedEncounterId);
  
  const processBundle = async (bundle: IBundle) => {
    setIsProcessing(true);
    
    try {
      // Store the bundle for reprocessing
      setCurrentBundle(bundle);
      
      const result = await parseFhirBundle(bundle, detailLevel, selectedEncounterId);
      setNodes(result.nodes);
      setEdges(result.edges);
      setStats(result.stats);
    } catch (error) {
      console.error('Error processing bundle:', error);
      alert('Error processing FHIR Bundle. Please check the console for details.');
    } finally {
      setIsProcessing(false);
    }
  };
  
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    
    try {
      const text = await file.text();
      const bundle = JSON.parse(text) as IBundle;
      
      if (bundle.resourceType !== 'Bundle') {
        alert('Invalid FHIR Bundle: resourceType must be "Bundle"');
        return;
      }
      
      await processBundle(bundle);
    } catch (error) {
      console.error('Error reading file:', error);
      alert('Error reading file. Please ensure it is a valid JSON file.');
    }
  };
  
  const handleDrop = async (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(false);
    
    const file = event.dataTransfer.files[0];
    if (!file) return;
    
    try {
      const text = await file.text();
      const bundle = JSON.parse(text) as IBundle;
      
      if (bundle.resourceType !== 'Bundle') {
        alert('Invalid FHIR Bundle: resourceType must be "Bundle"');
        return;
      }
      
      await processBundle(bundle);
    } catch (error) {
      console.error('Error reading file:', error);
      alert('Error reading file. Please ensure it is a valid JSON file.');
    }
  };
  
  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    setIsDragging(true);
  };
  
  const handleDragLeave = () => {
    setIsDragging(false);
  };
  
  // Re-process when detail level or selected encounter changes
  React.useEffect(() => {
    if (currentBundle) {
      console.log('Reprocessing bundle with new detail level:', detailLevel);
      processBundle(currentBundle);
    }
  }, [detailLevel, selectedEncounterId]);
  
  return (
    <div className="file-upload-container">
      <div
        className={`drop-zone ${isDragging ? 'dragging' : ''} ${isProcessing ? 'processing' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        {isProcessing ? (
          <div className="processing-indicator">
            <div className="spinner"></div>
            <p>Processing FHIR Bundle...</p>
          </div>
        ) : (
          <>
            <div className="upload-icon">📁</div>
            <p className="upload-text">
              Drag & drop a FHIR Bundle JSON file here
            </p>
            <p className="upload-subtext">or</p>
            <label className="upload-button">
              Browse Files
              <input
                type="file"
                accept=".json"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />
            </label>
          </>
        )}
      </div>
    </div>
  );
};
