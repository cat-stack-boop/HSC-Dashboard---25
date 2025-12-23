
import React, { useState } from 'react';
// Added Users to the imported icons
import { Search, User, Filter, GraduationCap, Users } from 'lucide-react';
import { StudentRanking } from '../types';

interface StudentSearchViewProps {
  rankings: StudentRanking[];
}

const StudentSearchView: React.FC<StudentSearchViewProps> = ({ rankings }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [placeFilter, setPlaceFilter] = useState<string>('all');

  const filtered = rankings.filter(r => {
    const fullName = `${r.first_name} ${r.last_name}`.toLowerCase();
    const matchesSearch = fullName.includes(searchTerm.toLowerCase()) || 
                         r.school_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         r.course_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesPlace = placeFilter === 'all' || 
                         (placeFilter === '1st' && r.place === 1) ||
                         (placeFilter === 'top3' && r.place <= 3) ||
                         (placeFilter === 'top5' && r.place <= 5);

    return matchesSearch && matchesPlace;
  });

  return (
    <div className="space-y-6">
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
        <div className="max-w-3xl">
          <h2 className="text-2xl font-bold text-slate-800 mb-6 flex items-center space-x-2">
            <Search className="text-blue-600" />
            <span>Top Achievers Search</span>
          </h2>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input 
                type="text"
                placeholder="Search by student name, school, or course..."
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all shadow-inner"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <select 
                className="pl-10 pr-8 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none shadow-inner"
                value={placeFilter}
                onChange={(e) => setPlaceFilter(e.target.value)}
              >
                <option value="all">All Rankings</option>
                <option value="1st">State Rank 1 Only</option>
                <option value="top3">Top 3 Rankings</option>
                <option value="top5">Top 5 Rankings</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((r, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group">
            <div className="flex items-start justify-between mb-4">
               <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
                  <User className="w-6 h-6" />
               </div>
               <div className={`text-sm font-black px-3 py-1 rounded-full ${
                 r.place === 1 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-500'
               }`}>
                 RANK #{r.place}
               </div>
            </div>
            <h4 className="text-lg font-bold text-slate-800 mb-1">{r.first_name} {r.last_name}</h4>
            <div className="flex items-center text-sm text-slate-500 mb-4">
              <GraduationCap className="w-4 h-4 mr-1.5" />
              <span className="truncate">{r.school_name}</span>
            </div>
            <div className="mt-auto pt-4 border-t border-slate-50">
              <span className="text-xs font-bold text-blue-600 uppercase tracking-widest bg-blue-50 px-2 py-1 rounded">
                {r.course_name}
              </span>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="py-20 text-center bg-white rounded-3xl border border-dashed border-slate-300">
           <Users className="w-12 h-12 text-slate-300 mx-auto mb-4" />
           <p className="text-slate-500 font-medium">No top achievers match your search criteria.</p>
        </div>
      )}
    </div>
  );
};

export default StudentSearchView;
