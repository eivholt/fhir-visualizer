# FHIR R4 Bundle Visualizer

An interactive web application for visualizing FHIR R4 Bundles as graphs with support for large datasets and level-of-detail zoom.

## Features

- 📊 **Interactive Graph Visualization**: Renders FHIR resources as nodes with connecting arrows for references
- 🎨 **Color-Coded Resource Types**: Each FHIR resource type has a consistent pastel color
- 🔍 **Level of Detail Zoom**:
  - **Episode of Care Level**: Shows connected Episodes, external ServiceRequests, responsible clinicians, wards (hides medications, procedures, lab-work)
  - **Encounter Level**: Shows selected encounter and all related details
- ⚡ **Optimized for Large Graphs**: Supports rendering 1000s of nodes using parallel processing
- 📋 **Resource Inspection**: Click any node to view the raw FHIR resource as formatted JSON in a side panel
- ⏱️ **Processing Time Display**: Shows bundle processing statistics
- 🎯 **Patient-Focused**: Excludes Patient node from visualization to reduce clutter

## Technology Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **React Flow** - Graph visualization library
- **Zustand** - State management
- **FHIR R4 Types** - Type definitions for FHIR resources

## Getting Started

### Prerequisites

- Node.js 16+ and npm

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

## Usage

1. **Upload a FHIR Bundle**: Drag and drop a FHIR R4 Bundle JSON file or click "Browse Files"
2. **View the Graph**: The application will parse and render the bundle as an interactive graph
3. **Choose Detail Level**:
   - Select "Episode of Care" for a high-level overview
   - Select "Encounter" to focus on specific encounter details
4. **Inspect Resources**: Click on any node to view the raw JSON in the side panel
5. **Navigate**: Use mouse wheel to zoom, click and drag to pan
6. **View Statistics**: Check the controls panel for processing time and node/edge counts

## Sample Data

A sample FHIR Bundle is provided in `public/sample-bundle.json` for testing purposes.

## Architecture

### Key Components

- **GraphView**: Main visualization component using React Flow
- **SidePanel**: Displays selected resource as formatted JSON
- **Controls**: Level-of-detail selector and statistics display
- **FileUpload**: Handles file upload and bundle processing

### Parser Features

- **Parallel Processing**: Processes resources in batches of 100 for optimal performance
- **Reference Extraction**: Automatically extracts all references between resources
- **Smart Filtering**: Applies different filtering strategies based on detail level
- **Grid Layout**: Uses grid-based positioning grouped by resource type

### Color Scheme

Resources are color-coded with pastel colors for easy identification:
- Patient: Misty Rose
- Practitioner: Lavender  
- Organization: Khaki
- EpisodeOfCare: Powder Blue
- Encounter: Pale Green
- ServiceRequest: Peach Puff
- Observation: Mauve
- MedicationRequest: Light Salmon
- And more...

## Performance

The visualizer is optimized for large datasets:
- Parallel batch processing (100 resources per batch)
- Efficient reference extraction using recursion
- Grid-based layout algorithm for fast positioning
- React Flow's virtual rendering for smooth performance with 1000s of nodes

## Future Enhancements

- [ ] Real-time bundle streaming support
- [ ] Advanced filtering options
- [ ] Export graph as image
- [ ] Search functionality
- [ ] Custom layout algorithms
- [ ] Multi-patient support

## License

MIT

import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
