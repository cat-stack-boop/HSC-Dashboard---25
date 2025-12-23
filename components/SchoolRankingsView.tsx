
import React, { useState, useMemo } from 'react';
import { Search, Award, Users, Zap, HelpCircle, GraduationCap, Microscope, TrendingUp, Crown, Landmark, ArrowUp, ArrowDown, Minus } from 'lucide-react';
import { SchoolMetric, RigorSchoolMetric } from '../types';

interface SchoolRankingsViewProps {
  schoolMetrics: SchoolMetric[];
  rigorMetrics: RigorSchoolMetric[];
}

type RankingMode = 'standard' | 'rigor' | 'private';

const SchoolRankingsView: React.FC<SchoolRankingsViewProps> = ({ 
  schoolMetrics, 
  rigorMetrics
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [rankingMode, setRankingMode] = useState<RankingMode>('standard');

  // Strict Private School Filter
  const isPrivateSchool = (name: string) => {
    const explicitExclusions = [
      'Outside Tutor',
      'Beijing Zhongguancun Foreign Language School',
      'Australian International School Singapore',
      'NSW School of Languages',
      'Saturday School of Community Languages',
      'TAFE NSW',
      'Open High School',
      'Distance Education' 
    ];
    
    if (explicitExclusions.some(ex => name.includes(ex))) return false;

    const publicKeywords = [
      'High School',           
      'Public School',
      'Central School',
      'Secondary College',     
      'Senior College',        
      'Agricultural College'   
    ];

    if (publicKeywords.some(k => name.includes(k))) return false;
    return true;
  };

  // Pre-calculate Official Ranks (Merged Data)
  const rankedStandard = useMemo(() => {
    // Already sorted by official rank in dataService if available
    // But we enforce it here for clarity
    return [...schoolMetrics]
      .filter(s => s.officialRank !== undefined || s.totalTopAchievers > 0)
      .sort((a, b) => {
         if (a.officialRank && b.officialRank) return a.officialRank - b.officialRank;
         if (a.officialRank) return -1;
         if (b.officialRank) return 1;
         return b.topAchieverScore - a.topAchieverScore;
      });
  }, [schoolMetrics]);

  const rankedPrivate = useMemo(() => {
    return rankedStandard.filter(s => isPrivateSchool(s.school_name));
  }, [rankedStandard]);

  // Use the pre-calculated rank from dataService
  const rankedRigor = useMemo(() => rigorMetrics, [rigorMetrics]);

  // Determine which data to show based on mode and search
  const displayedData = useMemo(() => {
    let source: any[] = [];
    if (rankingMode === 'standard') source = rankedStandard;
    else if (rankingMode === 'rigor') source = rankedRigor;
    else if (rankingMode === 'private') source = rankedPrivate;

    return source.filter(s => s.school_name.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [rankingMode, rankedStandard, rankedRigor, rankedPrivate, searchTerm]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-6">
        <div className="space-y-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">School Leaderboard</h2>
            <p className="text-slate-500">
              {rankingMode === 'standard' && 'Official 2025 Rankings based on Success Rate (% Band 6)'}
              {rankingMode === 'private' && 'Top performing Independent & Catholic schools (Official Rank)'}
              {rankingMode === 'rigor' && 'Ranking schools by placements in Math Ext 1/2, Physics, Chemistry, Economics & Software'}
            </p>
          </div>
          
          {/* Ranking Mode Toggle */}
          <div className="inline-flex p-1 bg-slate-100 rounded-xl border border-slate-200 flex-wrap gap-1">
            <button
              onClick={() => setRankingMode('standard')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                rankingMode === 'standard' 
                  ? 'bg-white text-blue-600 shadow-sm ring-1 ring-black/5' 
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
              }`}
            >
              <TrophyIcon className="w-4 h-4" />
              <span>Official Rankings</span>
            </button>
            <button
              onClick={() => setRankingMode('private')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                rankingMode === 'private' 
                  ? 'bg-white text-emerald-600 shadow-sm ring-1 ring-black/5' 
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
              }`}
            >
              <Crown className="w-4 h-4" />
              <span>Sydney Private Schools</span>
            </button>
            <button
              onClick={() => setRankingMode('rigor')}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                rankingMode === 'rigor' 
                  ? 'bg-white text-purple-600 shadow-sm ring-1 ring-black/5' 
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-200/50'
              }`}
            >
              <Microscope className="w-4 h-4" />
              <span>STEM & Rigor</span>
            </button>
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search school name..."
            className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all w-full md:w-80 shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {rankingMode === 'rigor' && (
        <div className="bg-purple-50 rounded-2xl p-6 border border-purple-100">
           <div className="flex items-center space-x-2 mb-4">
             <TrendingUp className="w-5 h-5 text-purple-600" />
             <h3 className="text-lg font-bold text-slate-800">STEM Analyst Insights</h3>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-4 rounded-xl border border-purple-100 shadow-sm">
                 <div className="text-xs font-bold text-purple-500 uppercase tracking-widest mb-2">The Math King</div>
                 <p className="text-sm text-slate-700 leading-relaxed">
                   <strong>James Ruse</strong> remains the undisputed leader in high-level mathematics. In 2025, they took the <strong>#1 and #2 spots</strong> in the state for Mathematics Extension 2.
                 </p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-purple-100 shadow-sm">
                 <div className="text-xs font-bold text-purple-500 uppercase tracking-widest mb-2">Emerging Trends</div>
                 <p className="text-sm text-slate-700 leading-relaxed">
                   A new trend in 2025 saw <strong>James Ruse</strong> also dominate <strong>Software Engineering</strong>, taking 4 of the top 10 spots in the state.
                 </p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-purple-100 shadow-sm">
                 <div className="text-xs font-bold text-purple-500 uppercase tracking-widest mb-2">Sector Analysis</div>
                 <p className="text-sm text-slate-700 leading-relaxed">
                   While selective public schools dominate the very top of the STEM rankings, <strong>Sydney Grammar</strong> and <strong>Knox Grammar</strong> lead the independent sector.
                 </p>
              </div>
           </div>
        </div>
      )}

      {rankingMode === 'private' && (
        <div className="bg-emerald-50 rounded-2xl p-6 border border-emerald-100">
           <div className="flex items-center space-x-2 mb-4">
             <Landmark className="w-5 h-5 text-emerald-600" />
             <h3 className="text-lg font-bold text-slate-800">Sydney Private Schools Analysis</h3>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white p-4 rounded-xl border border-emerald-100 shadow-sm">
                 <div className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-2">The Leader</div>
                 <p className="text-sm text-slate-700 leading-relaxed">
                   <strong>Sydney Grammar</strong> tops the independent tables, demonstrating exceptional breadth across Languages, Sciences, and Humanities.
                 </p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-emerald-100 shadow-sm">
                 <div className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-2">Rising Stars</div>
                 <p className="text-sm text-slate-700 leading-relaxed">
                   <strong>Reddam House</strong> and <strong>Knox Grammar</strong> continue to perform exceptionally well, challenging traditional heavyweights with strong top-end placements.
                 </p>
              </div>
              <div className="bg-white p-4 rounded-xl border border-emerald-100 shadow-sm">
                 <div className="text-xs font-bold text-emerald-600 uppercase tracking-widest mb-2">Girls' Schools</div>
                 <p className="text-sm text-slate-700 leading-relaxed">
                   <strong>Pymble Ladies' College</strong> and <strong>Abbotsleigh</strong> lead the private girls' sector, showing particular strength in English and Creative Arts.
                 </p>
              </div>
           </div>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider w-24">Rank</th>
                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">School Name</th>
                
                {(rankingMode === 'standard' || rankingMode === 'private') && (
                  <>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Success Rate</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Rank Change</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">1st Places</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Top Achievers</th>
                  </>
                )}
                {rankingMode === 'rigor' && (
                  <>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">
                       <div className="flex items-center justify-center space-x-1" title="Placements in Math Ext 1/2, Physics, Chemistry, Software, Economics">
                         <span>Hard Subject Placements</span>
                       </div>
                    </th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Top Performing Subject</th>
                    <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Notable Results</th>
                  </>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayedData.map((school: any) => {
                const displayRank = school.officialRank || school.globalRank || school.overallRank;
                
                return (
                  <tr key={school.school_name} className="hover:bg-slate-50/80 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`
                        inline-flex items-center justify-center w-8 h-8 rounded-lg font-bold text-sm
                        ${displayRank === 1 ? 'bg-amber-100 text-amber-700' : 
                          displayRank === 2 ? 'bg-slate-200 text-slate-700' : 
                          displayRank === 3 ? 'bg-orange-100 text-orange-700' : 
                          'bg-slate-100 text-slate-600'}
                      `}>
                        {displayRank || '-'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center">
                        <div className="flex flex-col">
                           <span className="text-sm font-bold text-slate-800 group-hover:text-blue-600 transition-colors">{school.school_name}</span>
                           {school.lga && <span className="text-[10px] text-slate-400 uppercase tracking-wide">{school.lga}</span>}
                        </div>
                        {rankingMode === 'private' && (
                           <div className="ml-2 px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-100 self-start mt-0.5">
                             IND
                           </div>
                        )}
                      </div>
                    </td>

                    {(rankingMode === 'standard' || rankingMode === 'private') && (
                      <>
                        <td className="px-6 py-4 text-center">
                          {school.successRate !== undefined ? (
                            <span className="text-sm font-extrabold text-blue-700 bg-blue-50 px-2 py-1 rounded-lg">
                              {school.successRate}%
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">N/A</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-center">
                           {school.rankChange !== undefined && school.rankChange !== 0 ? (
                              <div className={`flex items-center justify-center text-xs font-bold ${school.rankChange > 0 ? 'text-green-600' : 'text-red-500'}`}>
                                 {school.rankChange > 0 ? <ArrowUp className="w-3 h-3 mr-1" /> : <ArrowDown className="w-3 h-3 mr-1" />}
                                 {Math.abs(school.rankChange)}
                              </div>
                           ) : (
                              <div className="flex items-center justify-center text-slate-300">
                                 <Minus className="w-3 h-3" />
                              </div>
                           )}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={`text-sm font-semibold px-2 py-1 rounded-lg ${school.firstPlaces > 0 ? 'text-amber-600 bg-amber-50' : 'text-slate-400'}`}>
                            {school.firstPlaces}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span className={`text-sm font-medium ${school.totalTopAchievers > 0 ? 'text-slate-600' : 'text-slate-300'}`}>
                            {school.totalTopAchievers}
                          </span>
                        </td>
                      </>
                    )}
                    {rankingMode === 'rigor' && (
                       <>
                          <td className="px-6 py-4 text-center">
                             <span className="bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-bold">
                                {school.totalStemPlacements}
                             </span>
                          </td>
                          <td className="px-6 py-4">
                             <div className="flex items-center text-sm font-bold text-slate-700">
                                <GraduationCap className="w-4 h-4 mr-2 text-slate-400" />
                                {school.topStemSubject}
                             </div>
                          </td>
                          <td className="px-6 py-4">
                             <div className="flex flex-wrap gap-1">
                                {school.rankings.filter((r: any) => r.place <= 3).slice(0, 3).map((r: any, idx: number) => (
                                   <span key={idx} className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200 whitespace-nowrap">
                                      #{r.place} {r.course_name.replace('Mathematics', 'Math').replace('Extension', 'Ext').replace('Engineering', 'Eng')}
                                   </span>
                                ))}
                                {school.rankings.filter((r: any) => r.place <= 3).length > 3 && (
                                   <span className="text-[10px] text-slate-400 py-0.5 px-1">+{school.rankings.filter((r: any) => r.place <= 3).length - 3} more</span>
                                )}
                             </div>
                          </td>
                       </>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {displayedData.length === 0 && (
          <div className="p-12 text-center">
            <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-slate-300" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No schools found</h3>
            <p className="text-slate-500">Try adjusting your search criteria</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Internal utility icons
const TrophyIcon = ({ className }: { className: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>
);

export default SchoolRankingsView;
