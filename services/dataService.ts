
import { StudentRanking, SchoolMetric, CourseMetric, StudentMetric, AllRounder, AllRounderSchoolMetric, RigorSchoolMetric } from '../types';
import { RANKINGS_CSV, OFFICIAL_RANKINGS_TSV, ALL_ROUNDERS_CSV } from '../constants';

export const parseRankings = (): StudentRanking[] => {
  const lines = RANKINGS_CSV.split('\n');
  const results: StudentRanking[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;

    const parts: string[] = [];
    let currentPart = '';
    let inQuotes = false;
    for (let charIndex = 0; charIndex < line.length; charIndex++) {
      const char = line[charIndex];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        parts.push(currentPart.trim());
        currentPart = '';
      } else {
        currentPart += char;
      }
    }
    parts.push(currentPart.trim());

    if (parts.length >= 6) {
      results.push({
        course_number: parts[0],
        course_name: parts[1],
        first_name: parts[2],
        last_name: parts[3],
        place: parseInt(parts[4], 10),
        school_name: parts[5],
      });
    }
  }
  return results;
};

export const parseAllRounders = (): AllRounder[] => {
  const lines = ALL_ROUNDERS_CSV.split('\n');
  const results: AllRounder[] = [];
  
  // Skip header (i=1)
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    // Simple CSV parse, assuming no complex quotes in names based on provided data
    const parts = line.split(',');
    if (parts.length >= 3) {
      // Handle potential quotes in school name if necessary, 
      // but provided format looks like: First,Last,School or "School, Suburb"
      // Basic split might break on "Amity College, Prestons".
      // Let's use a smarter regex split or reuse the logic above.
      
      const partsSmart: string[] = [];
      let currentPart = '';
      let inQuotes = false;
      for (let charIndex = 0; charIndex < line.length; charIndex++) {
        const char = line[charIndex];
        if (char === '"') {
          inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
          partsSmart.push(currentPart.trim());
          currentPart = '';
        } else {
          currentPart += char;
        }
      }
      partsSmart.push(currentPart.trim());
      
      if (partsSmart.length >= 3) {
        results.push({
          first_name: partsSmart[0],
          last_name: partsSmart[1],
          school_name: partsSmart[2]
        });
      }
    }
  }
  return results;
};

export const enrichAllRounders = (allRounders: AllRounder[], rankings: StudentRanking[]): AllRounder[] => {
  // Create a lookup map for efficiency
  // Key: "FirstName LastName SchoolName" -> Rankings[]
  const rankingMap = new Map<string, StudentRanking[]>();
  
  rankings.forEach(r => {
    // Normalization helps matching
    const key = `${r.first_name.toLowerCase()} ${r.last_name.toLowerCase()} ${r.school_name.toLowerCase()}`;
    if (!rankingMap.has(key)) {
      rankingMap.set(key, []);
    }
    rankingMap.get(key)!.push(r);
  });

  return allRounders.map(ar => {
    const key = `${ar.first_name.toLowerCase()} ${ar.last_name.toLowerCase()} ${ar.school_name.toLowerCase()}`;
    const matchedRankings = rankingMap.get(key) || [];
    return {
      ...ar,
      rankings: matchedRankings
    };
  });
};

// Normalize school names for matching (e.g. remove suburb brackets)
const normalizeSchoolName = (name: string): string => {
  // Remove trailing content in parenthesis, e.g. "James Ruse (Carlingford)" -> "James Ruse"
  return name.replace(/\s*\(.*?\)\s*$/, '').trim();
};

export const calculateSchoolMetrics = (rankings: StudentRanking[]): SchoolMetric[] => {
  const schoolMap = new Map<string, SchoolMetric>();

  // 1. Process Top Achievers Data
  rankings.forEach(r => {
    // We use the raw name from the rankings CSV for the key initially
    if (!schoolMap.has(r.school_name)) {
      schoolMap.set(r.school_name, {
        school_name: r.school_name,
        totalTopAchievers: 0,
        firstPlaces: 0,
        distinctCourses: 0,
        topAchieverScore: 0,
      });
    }

    const metric = schoolMap.get(r.school_name)!;
    metric.totalTopAchievers += 1;
    if (r.place === 1) metric.firstPlaces += 1;
    
    const weight = r.place === 1 ? 10 : r.place === 2 ? 8 : r.place === 3 ? 6 : r.place === 4 ? 4 : r.place === 5 ? 2 : 1;
    metric.topAchieverScore += weight;
  });

  // Calculate distinct courses for existing entries
  schoolMap.forEach((metric, schoolName) => {
    const schoolRankings = rankings.filter(r => r.school_name === schoolName);
    const distinct = new Set(schoolRankings.map(r => r.course_name)).size;
    metric.distinctCourses = distinct;
  });

  // 2. Process Official Rankings Data
  const officialLines = OFFICIAL_RANKINGS_TSV.split('\n');
  
  officialLines.forEach(line => {
    let rank: number | undefined;
    let rawOfficialName = '';
    let successRate = 0;
    let rankChange = 0;
    let lga: string | undefined;

    // Try tab split first (standard TSV)
    const parts = line.split('\t');
    if (parts.length >= 3 && !parts[0].includes('RANK')) {
       rank = parseInt(parts[0], 10);
       rawOfficialName = parts[1].trim();
       successRate = parseFloat(parts[2].replace('%', '').trim());
       rankChange = parseInt(parts[4], 10) || 0;
       lga = parts[5]?.trim();
    } else if (!line.includes('RANK') && line.trim().length > 0) {
       // Fallback regex for potential space-converted data or messy copy-paste
       // Matches: Start -> Rank -> Spaces -> Name (greedy until rate) -> Spaces -> Rate%
       const match = line.match(/^(\d+)\s+(.+?)\s+(\d+(?:\.\d+)?)%\s+/);
       if (match) {
         rank = parseInt(match[1], 10);
         rawOfficialName = match[2].trim();
         successRate = parseFloat(match[3]);
       }
    }

    if (rank === undefined || isNaN(rank)) return;

    // Normalize name to match existing map keys
    const normalizedName = normalizeSchoolName(rawOfficialName);
    
    // Try to find matching school in existing map
    let matchKey = '';
    
    // Direct match check
    if (schoolMap.has(normalizedName)) {
      matchKey = normalizedName;
    } else {
      // Check if any key in map is a substring of normalized name or vice versa
      for (const key of schoolMap.keys()) {
        if (normalizeSchoolName(key) === normalizedName) {
           matchKey = key;
           break;
        }
      }
    }

    if (matchKey) {
       // Update existing
       const metric = schoolMap.get(matchKey)!;
       metric.officialRank = rank;
       metric.successRate = successRate;
       metric.rankChange = rankChange;
       metric.lga = lga;
    } else {
       // Add new school from official list (even if 0 top achievers)
       schoolMap.set(normalizedName, {
         school_name: normalizedName, // Use the clean name
         totalTopAchievers: 0,
         firstPlaces: 0,
         distinctCourses: 0,
         topAchieverScore: 0,
         officialRank: rank,
         successRate: successRate,
         rankChange: rankChange,
         lga: lga
       });
    }
  });

  return Array.from(schoolMap.values()).sort((a, b) => {
     // Default sort: Official Rank if available, otherwise push to bottom
     if (a.officialRank && b.officialRank) return a.officialRank - b.officialRank;
     if (a.officialRank) return -1;
     if (b.officialRank) return 1;
     return b.topAchieverScore - a.topAchieverScore;
  });
};

export const calculateStudentMetrics = (rankings: StudentRanking[]): StudentMetric[] => {
  const studentMap = new Map<string, StudentMetric>();

  rankings.forEach(r => {
    const key = `${r.first_name} ${r.last_name} @ ${r.school_name}`;
    if (!studentMap.has(key)) {
      studentMap.set(key, {
        full_name: `${r.first_name} ${r.last_name}`,
        school_name: r.school_name,
        placements: [],
        totalScore: 0,
        firstPlaces: 0,
      });
    }

    const metric = studentMap.get(key)!;
    metric.placements.push(r);
    if (r.place === 1) metric.firstPlaces += 1;
    
    const weight = r.place === 1 ? 10 : r.place === 2 ? 8 : r.place === 3 ? 6 : r.place === 4 ? 4 : r.place === 5 ? 2 : 1;
    metric.totalScore += weight;
  });

  return Array.from(studentMap.values())
    .sort((a, b) => b.totalScore - a.totalScore)
    .map((s, idx) => ({ ...s, overallRank: idx + 1 }));
};

export const calculateAllRounderSchoolMetrics = (studentMetrics: StudentMetric[]): AllRounderSchoolMetric[] => {
  const schoolMap = new Map<string, AllRounderSchoolMetric>();

  studentMetrics.forEach(sm => {
    if (sm.placements.length > 1) {
      if (!schoolMap.has(sm.school_name)) {
        schoolMap.set(sm.school_name, {
          school_name: sm.school_name,
          allRounderCount: 0,
          totalStudentPower: 0,
          topStudentName: '',
          topStudentScore: -1
        });
      }

      const metric = schoolMap.get(sm.school_name)!;
      
      metric.allRounderCount += 1;
      metric.totalStudentPower += sm.totalScore;

      if (sm.totalScore > metric.topStudentScore) {
        metric.topStudentScore = sm.totalScore;
        metric.topStudentName = sm.full_name;
      }
    }
  });

  return Array.from(schoolMap.values())
    .sort((a, b) => {
      if (b.allRounderCount !== a.allRounderCount) {
        return b.allRounderCount - a.allRounderCount;
      }
      return b.totalStudentPower - a.totalStudentPower;
    })
    .map((s, idx) => ({ ...s, overallRank: idx + 1 }));
};

const HARD_SUBJECTS = [
  'Mathematics Extension 1',
  'Mathematics Extension 2',
  'Physics',
  'Chemistry',
  'Software Engineering',
  'Economics'
];

export const calculateRigorMetrics = (rankings: StudentRanking[]): RigorSchoolMetric[] => {
  const schoolMap = new Map<string, RigorSchoolMetric>();

  rankings.forEach(r => {
    if (HARD_SUBJECTS.includes(r.course_name)) {
       if (!schoolMap.has(r.school_name)) {
          schoolMap.set(r.school_name, {
             school_name: r.school_name,
             totalStemPlacements: 0,
             stemSubjects: [],
             topStemSubject: '',
             rankings: []
          });
       }
       const m = schoolMap.get(r.school_name)!;
       m.totalStemPlacements += 1;
       m.rankings.push(r);
       if (!m.stemSubjects.includes(r.course_name)) {
         m.stemSubjects.push(r.course_name);
       }
    }
  });
  
  schoolMap.forEach(m => {
     const counts: Record<string, number> = {};
     m.rankings.forEach(r => counts[r.course_name] = (counts[r.course_name] || 0) + 1);
     m.topStemSubject = Object.entries(counts).sort((a,b) => b[1] - a[1])[0][0];
  });

  return Array.from(schoolMap.values())
    .sort((a,b) => b.totalStemPlacements - a.totalStemPlacements)
    .map((s, idx) => ({ ...s, overallRank: idx + 1 }));
};

export const calculateCourseMetrics = (rankings: StudentRanking[]): CourseMetric[] => {
  const courseMap = new Map<string, CourseMetric>();

  rankings.forEach(r => {
    if (!courseMap.has(r.course_name)) {
      courseMap.set(r.course_name, {
        course_name: r.course_name,
        course_number: r.course_number,
        totalRankings: 0,
        topSchool: '',
        rankings: [],
      });
    }

    const metric = courseMap.get(r.course_name)!;
    metric.totalRankings += 1;
    metric.rankings.push(r);
  });

  courseMap.forEach(metric => {
    const schoolCounts = new Map<string, number>();
    metric.rankings.forEach(r => {
      schoolCounts.set(r.school_name, (schoolCounts.get(r.school_name) || 0) + 1);
    });
    
    let topS = '';
    let maxCount = -1;
    schoolCounts.forEach((count, name) => {
      if (count > maxCount) {
        maxCount = count;
        topS = name;
      }
    });
    metric.topSchool = topS;
    metric.rankings.sort((a, b) => a.place - b.place);
  });

  return Array.from(courseMap.values()).sort((a, b) => a.course_name.localeCompare(b.course_name));
};
