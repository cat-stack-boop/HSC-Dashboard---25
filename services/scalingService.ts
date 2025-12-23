
import { CourseMetric } from "../types";

// A heuristic mapping of subjects to a "Scaling Power" (0.5 to 1.0+)
// 1.0 means the Scaled Mark ~= Raw Mark (Average difficulty)
// > 1.0 means High Scaling (Hard subject)
// < 1.0 means Low Scaling (Easier subject relative to cohort)
const SCALING_FACTORS: Record<string, number> = {
  'Mathematics Extension 2': 1.08,
  'Mathematics Extension 1': 1.04,
  'Classical Greek Extension': 1.05,
  'Latin Extension': 1.05,
  'Physics': 0.98,
  'Chemistry': 0.98,
  'Economics': 0.96,
  'English Advanced': 0.94,
  'English Extension 1': 0.95,
  'English Extension 2': 0.92,
  'Software Engineering': 0.90,
  'Modern History': 0.88,
  'Biology': 0.82,
  'Legal Studies': 0.82,
  'Mathematics Advanced': 0.88,
  'Geography': 0.84,
  'Ancient History': 0.80,
  'Business Studies': 0.75,
  'Studies of Religion II': 0.75,
  'Personal Development, Health and Physical Education': 0.72,
  'Mathematics Standard 2': 0.70,
  'Community and Family Studies': 0.65,
  'Visual Arts': 0.65,
  'Food Technology': 0.60,
  'Industrial Technology': 0.60,
  'Construction Examination': 0.55,
  'Hospitality Examination': 0.55,
  'English Standard': 0.60,
};

// Default factor for subjects not in the list
const DEFAULT_FACTOR = 0.78; 

export const getScalingFactor = (courseName: string): number => {
  // Try exact match
  if (SCALING_FACTORS[courseName]) return SCALING_FACTORS[courseName];
  
  // Try partial match for Languages (usually scale well)
  if (courseName.includes('Extension') && (courseName.includes('Latin') || courseName.includes('Greek') || courseName.includes('Japanese') || courseName.includes('French'))) {
    return 1.02;
  }
  if (courseName.includes('Continuers')) return 0.92;
  if (courseName.includes('Beginners')) return 0.80;
  if (courseName.includes('Extension')) return 0.95; // Generic Extension subject

  return DEFAULT_FACTOR;
};

// Simulates the UAC scaling algorithm curve
// High marks (90+) are preserved better than low marks in high-scaling subjects
export const calculateScaledMark = (rawMark: number, courseName: string): number => {
  const factor = getScalingFactor(courseName);
  
  // Base calculation
  let scaled = rawMark * factor;

  // Curve adjustments:
  // If it's a very high scaling subject (Factor > 1.0), raw 95+ should stay 95+ or even go up
  // If it's a low scaling subject, raw 95 might drop to 85, but raw 50 drops to 30.
  
  if (factor >= 1.0) {
    // Boost the top end for elite subjects
    if (rawMark > 90) scaled = rawMark + (rawMark - 90) * (factor - 0.9); 
    else scaled = rawMark * 0.98; // Slight dampening below Band 6
  } else {
    // Penalty curve for lower scaling subjects
    // A 95 in Standard Math scales better than a 70 in Standard Math relatively
    const penalty = (100 - rawMark) * (1 - factor) * 0.5;
    scaled = rawMark * factor + penalty; 
  }

  // Cap at 50 per unit (so 100 for 2 units)
  return Math.min(100, Math.max(0, Math.round(scaled * 10) / 10));
};

export const calculateATAR = (aggregate: number): string => {
  // Aggregate is out of 500 (10 units * 50)
  // This is a rough approximation of the Aggregate -> ATAR cubic spline
  
  if (aggregate <= 0) return "0.00";
  if (aggregate > 500) aggregate = 500;

  // Real ATAR calc is complex, this is a simplified simulation curve
  let atar = 0;
  
  if (aggregate > 480) {
    // 480 - 500 range (99.00 - 99.95)
    atar = 99.00 + ((aggregate - 480) / 20) * 0.95;
  } else if (aggregate > 400) {
    // 400 - 480 range (90.00 - 99.00)
    atar = 90.00 + ((aggregate - 400) / 80) * 9.0;
  } else if (aggregate > 300) {
    // 300 - 400 range (70.00 - 90.00)
    atar = 70.00 + ((aggregate - 300) / 100) * 20.0;
  } else {
    // Below 300
    atar = (aggregate / 300) * 70.00;
  }

  return Math.min(99.95, atar).toFixed(2);
};

export interface UserSubject {
  id: string;
  name: string;
  units: number;
  rawMark: number;
  scaledMark: number;
}
