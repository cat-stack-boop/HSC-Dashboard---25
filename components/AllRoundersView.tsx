
import React, { useState, useMemo, useEffect } from 'react';
import { Search, GraduationCap, Medal, Star, BadgeCheck, Trophy, ChevronDown } from 'lucide-react';
import { AllRounder } from '../types';

interface AllRoundersViewProps {
  allRounders: AllRounder[];
}

const AllRoundersView: React.FC<AllRoundersViewProps> = ({ allRounders }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'state-ranked'>('all');
  const [displayCount, setDisplayCount] = useState(50);

  const filteredStudents = useMemo(() => {
    return allRounders.filter(s => {
      const matchesSearch = 
        s.first_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        s.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.school_name.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesMode = filterMode === 'all' || (filterMode === 'state-ranked' && s.rankings && s.rankings.length > 0);

      return matchesSearch && matchesMode;
    });
  }, [allRounders, searchTerm, filterMode]);

  // Reset display count when filters change to prevent showing empty space or confusion
  useEffect(() => {
    setDisplayCount(50);
  }, [searchTerm, filterMode]);

  const displayedStudents = filteredStudents.slice(0, displayCount);
  const hasMore = filteredStudents.length > displayedStudents.length;

  const handleLoadMore = () => {
    setDisplayCount(prev => prev + 50);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
              <Star className="w-6 h-6 text-amber-500 fill-amber-500" />
              Official All-Round Achievers
            </h2>
            <p className="text-slate-500 max-w-2xl">
              Students who achieved the highest band (Band 6 or E4) in 10 or more units of study in the 2024 HSC.
              <br/>
              <span className="text-xs text-slate-400 mt-1 block">
                Total All-Rounders: <span className="font-bold text-slate-600">{allRounders.length}</span>
              </span>
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
             <div className="flex bg-slate-100 p-1 rounded-xl">
               <button 
                 onClick={() => setFilterMode('all')}
                 className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${filterMode === 'all' ? 'bg-white shadow-sm text-slate-800' : 'text-slate-500 hover:bg-slate-200'}`}
               >
                 All
               </button>
               <button 
                 onClick={() => setFilterMode('state-ranked')}
                 className={`px-4 py-2 rounded-lg text-sm font-bold transition-all flex items-center gap-2 ${filterMode === 'state-ranked' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500 hover:bg-slate-200'}`}
               >
                 <Trophy className="w-3 h-3" />
                 State Ranked
               </button>
             </div>
             <div className="relative flex-1 sm:flex-none">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search name or school..."
                className="pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all w-full sm:w-64"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {displayedStudents.map((student, idx) => (
          <div key={`${student.first_name}-${student.last_name}-${idx}`} className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-md transition-shadow group">
            <div className="flex items-start justify-between mb-2">
              <div className="font-bold text-lg text-slate-800 group-hover:text-blue-600 transition-colors">
                {student.first_name} {student.last_name}
              </div>
              {student.rankings && student.rankings.length > 0 && (
                <div className="bg-amber-100 text-amber-700 p-1.5 rounded-lg" title={`${student.rankings.length} State Rankings`}>
                  <Trophy className="w-4 h-4" />
                </div>
              )}
            </div>
            
            <div className="flex items-center text-sm text-slate-500 mb-4">
              <GraduationCap className="w-4 h-4 mr-2 shrink-0" />
              <span className="truncate">{student.school_name}</span>
            </div>

            {student.rankings && student.rankings.length > 0 ? (
               <div className="space-y-2 mt-4 pt-4 border-t border-slate-50">
                 <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">State Rankings</div>
                 <div className="flex flex-wrap gap-2">
                   {student.rankings.map((r, i) => (
                     <div key={i} className={`text-xs px-2 py-1 rounded border font-medium flex items-center gap-1.5 ${
                       r.place === 1 ? 'bg-amber-50 border-amber-100 text-amber-700' : 'bg-slate-50 border-slate-100 text-slate-600'
                     }`}>
                        <span className={`font-black ${r.place === 1 ? 'text-amber-600' : 'text-slate-400'}`}>#{r.place}</span>
                        <span className="truncate max-w-[120px]">{r.course_name}</span>
                     </div>
                   ))}
                 </div>
               </div>
            ) : (
              <div className="mt-4 pt-4 border-t border-slate-50">
                <div className="inline-flex items-center text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded">
                  <BadgeCheck className="w-3 h-3 mr-1" />
                  All-Rounder Achiever
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      
      {hasMore && (
         <div className="flex flex-col items-center justify-center pt-8 pb-4 space-y-3">
            <button 
              onClick={handleLoadMore}
              className="flex items-center space-x-2 px-6 py-3 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 hover:text-blue-600 hover:border-blue-200 transition-all shadow-sm"
            >
              <span>Show More Results</span>
              <ChevronDown className="w-4 h-4" />
            </button>
            <div className="text-xs text-slate-400">
              Showing {displayedStudents.length} of {filteredStudents.length} matches
            </div>
         </div>
      )}

      {displayedStudents.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <Star className="w-12 h-12 text-slate-200 mx-auto mb-4" />
          <h3 className="font-bold text-slate-800">No students found</h3>
          <p className="text-slate-500">Try searching for a different name or school.</p>
        </div>
      )}
    </div>
  );
};

export default AllRoundersView;
