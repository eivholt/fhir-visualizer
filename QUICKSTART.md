# Quick Start Guide

## Running the Application

The development server is already running at: **http://localhost:5173**

## Testing the Visualizer

1. Open your browser to http://localhost:5173
2. You'll see a drag-and-drop upload area
3. Upload the sample bundle: `public/sample-bundle.json`

## Features to Try

### 1. Basic Navigation
- **Zoom**: Mouse wheel or pinch gesture
- **Pan**: Click and drag on empty space
- **Click Node**: Click any node to see the raw FHIR JSON in the side panel

### 2. Level of Detail Controls (top-left panel)

#### Episode of Care Level
- Click "Episode of Care" button
- Shows: Episodes, Practitioners, Organizations, Locations, external ServiceRequests
- Hides: Medications, Procedures, Observations, detailed lab work

#### Encounter Level
- Click "Encounter" button
- Select a specific encounter from the dropdown (or view all)
- Shows: Selected encounter with all related details (meds, procedures, observations)

### 3. Processing Statistics
The controls panel displays:
- Total resources in bundle
- Number of nodes displayed
- Number of edges (references)
- Processing time in milliseconds

## Creating Your Own FHIR Bundle

Your bundle must:
1. Be a valid JSON file
2. Have `resourceType: "Bundle"`
3. Contain FHIR R4 resources in the `entry` array
4. Include proper references between resources (e.g., `"reference": "Patient/patient-1"`)

Example structure:
```json
{
  "resourceType": "Bundle",
  "type": "collection",
  "entry": [
    {
      "resource": {
        "resourceType": "Patient",
        "id": "patient-1"
      }
    },
    {
      "resource": {
        "resourceType": "Encounter",
        "id": "encounter-1",
        "subject": {
          "reference": "Patient/patient-1"
        }
      }
    }
  ]
}
```

## Resource Colors

Each resource type has a unique pastel color:
- 🌸 Patient: Misty Rose
- 💜 Practitioner: Lavender
- 💛 Organization: Khaki
- 🌊 EpisodeOfCare: Powder Blue
- 💚 Encounter: Pale Green
- 🍑 ServiceRequest: Peach Puff
- 🔮 Observation: Mauve
- 🐟 MedicationRequest: Light Salmon
- And more...

## Performance Notes

The visualizer is optimized for large datasets:
- Processes resources in parallel batches (100 per batch)
- Uses efficient grid-based layout
- React Flow handles virtual rendering for 1000s of nodes
- Processing time is displayed in the statistics panel

## Troubleshooting

### No nodes appear after upload
- Check browser console for errors
- Verify the JSON is valid
- Ensure resourceType is "Bundle"

### References not showing
- References must use format: `"reference": "ResourceType/id"`
- Both source and target resources must exist in the bundle

### Performance issues
- Try the "Episode of Care" view for large bundles
- Use "Encounter" view to focus on specific encounters
- Check processing time in statistics panel

## Development Commands

```bash
# Start dev server (already running)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Next Steps

Future enhancements to consider:
- Real-time bundle streaming
- Advanced filtering/search
- Export graph as image
- Custom color schemes
- Multiple layout algorithms
- Multi-patient support
