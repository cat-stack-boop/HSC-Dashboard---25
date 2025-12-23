
export interface StudentRanking {
  course_number: string;
  course_name: string;
  first_name: string;
  last_name: string;
  place: number;
  school_name: string;
}

export interface SchoolMetric {
  school_name: string;
  totalTopAchievers: number;
  firstPlaces: number;
  distinctCourses: number;
  topAchieverScore: number; 
  // New Official Data Fields
  officialRank?: number;
  successRate?: number; // % Band 6
  rankChange?: number; // Change from previous year
  lga?: string;
}

export interface StudentMetric {
  full_name: string;
  school_name: string;
  placements: StudentRanking[];
  totalScore: number;
  firstPlaces: number;
  overallRank?: number;
}

export interface AllRounder {
  first_name: string;
  last_name: string;
  school_name: string;
  rankings?: StudentRanking[]; // Enriched data
}

export interface AllRounderSchoolMetric {
  school_name: string;
  allRounderCount: number; // Students with multiple placements
  totalStudentPower: number; // Sum of student totalScores
  topStudentName: string;
  topStudentScore: number;
  overallRank?: number;
}

export interface RigorSchoolMetric {
  school_name: string;
  totalStemPlacements: number;
  stemSubjects: string[];
  topStemSubject: string;
  rankings: StudentRanking[];
  overallRank?: number;
}

export interface CourseMetric {
  course_name: string;
  course_number: string;
  totalRankings: number;
  topSchool: string;
  rankings: StudentRanking[];
}

export type ViewType = 'overview' | 'schools' | 'courses' | 'all-rounders' | 'scaling';
