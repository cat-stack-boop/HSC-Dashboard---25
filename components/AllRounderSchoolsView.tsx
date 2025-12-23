
import React, { useState, useMemo } from 'react';
import { Search, School, User, Sparkles, TrendingUp, Award } from 'lucide-react';
import { AllRounderSchoolMetric } from '../types';

interface AllRounderSchoolsViewProps {
  allRounderSchoolMetrics: AllRounderSchoolMetric[];
}

const AllRounderSchoolsView: React.FC<AllRounderSchoolsViewProps> = ({ allRounderSchoolMetrics }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filtered = useMemo(() => {
    return allRounderSchoolMetrics.filter(s => 
      s.school_name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [allRounderSchoolMetrics, searchTerm]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Elite Schools Leaderboard</h2>
          <p className="text-slate-500">Schools ranked by the collective Power Score of their Top Achievers</p>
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

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filtered.map((school) => (
          <div key={school.school_name} className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-xl transition-all group flex flex-col">
            <div className="p-6 pb-4">
              <div className="flex items-start justify-between mb-4">
                <div className={`
                  w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg
                  ${school.overallRank === 1 ? 'bg-amber-100 text-amber-700' : 
                    school.overallRank === 2 ? 'bg-slate-100 text-slate-600' : 
                    school.overallRank === 3 ? 'bg-orange-100 text-orange-700' : 
                    'bg-slate-50 text-slate-400'}
                `}>
                  #{school.overallRank}
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Aggregate Power</div>
                  <div className="text-2xl font-black text-blue-600">{school.totalStudentPower}</div>
                </div>
              </div>
              <h3 className="text-lg font-bold text-slate-800 leading-tight mb-2 group-hover:text-blue-600 transition-colors">
                {school.school_name}
              </h3>
            </div>

            <div className="px-6 py-4 bg-slate-50 border-y border-slate-100 flex items-center justify-between">
              <div className="flex items-center text-slate-600 text-sm font-medium">
                <User className="w-4 h-4 mr-2 text-blue-500" />
                <span>{school.allRounderCount} Multi-Achievers</span>
              </div>
              <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
            </div>

            <div className="p-6 mt-auto">
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center">
                <Award className="w-3 h-3 mr-1" />
                Top Performing Student
              </div>
              <div className="flex items-center justify-between bg-blue-50/50 p-3 rounded-2xl border border-blue-100">
                <div className="font-bold text-slate-800 text-sm truncate pr-2">{school.topStudentName}</div>
                <div className="bg-white px-2 py-0.5 rounded-lg text-xs font-black text-blue-700 shadow-sm">
                  {school.topStudentScore} pts
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="p-20 text-center bg-white rounded-3xl border border-dashed border-slate-300">
           <School className="w-12 h-12 text-slate-200 mx-auto mb-4" />
           <p className="text-slate-500 font-medium">No schools match that elite search criteria.</p>
        </div>
      )}
    </div>
  );
};

export default AllRounderSchoolsView;
