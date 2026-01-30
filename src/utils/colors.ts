// Consistent pastel colors for each FHIR resource type
export const RESOURCE_COLORS: Record<string, string> = {
  // Core resources
  Patient: '#FFE4E1',           // Misty Rose
  Practitioner: '#E6E6FA',      // Lavender
  Organization: '#F0E68C',      // Khaki
  Location: '#DDA0DD',          // Plum
  
  // Clinical resources
  EpisodeOfCare: '#B0E0E6',     // Powder Blue
  Encounter: '#98FB98',         // Pale Green
  ServiceRequest: '#FFDAB9',    // Peach Puff
  Procedure: '#FFB6C1',         // Light Pink
  Observation: '#E0BBE4',       // Mauve
  DiagnosticReport: '#D4A5A5',  // Rosy Brown
  
  // Medications
  Medication: '#FFDEAD',        // Navajo White
  MedicationRequest: '#FFA07A', // Light Salmon
  MedicationAdministration: '#F4A460', // Sandy Brown
  
  // Documents & Communication
  DocumentReference: '#87CEEB', // Sky Blue
  Communication: '#ADD8E6',     // Light Blue
  
  // Orders & Planning
  CarePlan: '#F5DEB3',          // Wheat
  Task: '#D8BFD8',              // Thistle
  
  // Specimens & Devices
  Specimen: '#AFEEEE',          // Pale Turquoise
  Device: '#C0C0C0',            // Silver
  
  // Default for unknown types
  default: '#E8E8E8',           // Light Gray
};

export function getResourceColor(resourceType: string): string {
  return RESOURCE_COLORS[resourceType] || RESOURCE_COLORS.default;
}
