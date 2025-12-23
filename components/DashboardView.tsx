
import React, { useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell
} from 'recharts';
import { 
  Trophy, 
  School, 
  BookOpen, 
  Users,
  Medal,
  ArrowRight
} from 'lucide-react';
import { StudentRanking, SchoolMetric, CourseMetric } from '../types';

interface DashboardViewProps {
  rankings: StudentRanking[];
  schoolMetrics: SchoolMetric[];
  courseMetrics: CourseMetric[];
}

const COLORS = ['#3B82F6', '#22C55E', '#EAB308', '#EF4444', '#8B5CF6', '#F97316', '#06B6D4', '#EC4899'];

const DashboardView: React.FC<DashboardViewProps> = ({ rankings, schoolMetrics, courseMetrics }) => {
  // Explicitly select schools with an official rank and sort by it
  const top10Schools = useMemo(() => {
    const officialSchools = schoolMetrics.filter(s => s.officialRank !== undefined);
    
    // Sort by official rank (1, 2, 3...)
    officialSchools.sort((a, b) => (a.officialRank || 999) - (b.officialRank || 999));
    
    // Take top 10 and add a display label with the rank
    return officialSchools.slice(0, 10).map(s => ({
      ...s,
      chartLabel: `#${s.officialRank} ${s.school_name}`
    }));
  }, [schoolMetrics]);

  // Fallback if no official ranks are found (e.g. data error), though parser handles this now
  const displayData = top10Schools.length > 0 
    ? top10Schools 
    : schoolMetrics.slice(0, 10).map((s, i) => ({ ...s, chartLabel: s.school_name }));
  
  const firstPlaceRankings = useMemo(() => 
    rankings.filter(r => r.place === 1).sort((a, b) => a.course_name.localeCompare(b.course_name)),
  [rankings]);

  const stats = [
    { label: 'Total Rankings', value: rankings.length, icon: <Trophy className="text-blue-600" />, bg: 'bg-blue-50' },
    { label: 'Schools Ranked', value: schoolMetrics.length, icon: <School className="text-green-600" />, bg: 'bg-green-50' },
    { label: 'Unique Courses', value: courseMetrics.length, icon: <BookOpen className="text-amber-600" />, bg: 'bg-amber-50' },
    { label: 'Top Achieving Students', value: new Set(rankings.map(r => `${r.first_name}${r.last_name}`)).size, icon: <Users className="text-purple-600" />, bg: 'bg-purple-50' },
  ];

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-4">
              <div className={`${stat.bg} p-3 rounded-xl`}>
                {stat.icon}
              </div>
              <span className="text-xs font-bold text-slate-400 bg-slate-100 px-2 py-1 rounded-full uppercase tracking-wider">Stats</span>
            </div>
            <div className="text-2xl font-extrabold text-slate-800 mb-1">{stat.value.toLocaleString()}</div>
            <div className="text-sm text-slate-500 font-medium">{stat.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Top 10 Schools Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold flex items-center space-x-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <span>Official Top 10 Schools (Success Rate)</span>
            </h3>
          </div>
          {/* Fixed height to ensure rendering */}
          <div className="h-[500px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={displayData} layout="vertical" margin={{ left: 0, right: 30, top: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                <XAxis type="number" hide />
                <YAxis 
                  type="category" 
                  dataKey="chartLabel" 
                  width={260} 
                  tick={{ fontSize: 11, fontWeight: 700, fill: '#475569' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number) => [`${value}%`, 'Success Rate']}
                />
                <Bar dataKey="successRate" radius={[0, 4, 4, 0]} barSize={24}>
                  {displayData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* First Place List */}
        <div className="lg:col-span-1 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[600px]">
          <div className="p-6 border-b border-slate-100">
            <h3 className="text-lg font-bold flex items-center space-x-2">
              <Medal className="w-5 h-5 text-amber-500" />
              <span>First in Course</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1">Students who achieved State Rank 1</p>
          </div>
          <div className="flex-1 overflow-y-auto custom-scrollbar p-2">
             {firstPlaceRankings.map((rank, idx) => (
               <div key={idx} className="p-3 mb-1 hover:bg-slate-50 rounded-xl transition-colors border border-transparent hover:border-slate-100 group">
                 <div className="flex items-center justify-between mb-1">
                   <div className="text-[10px] font-bold uppercase tracking-widest text-blue-600 truncate max-w-[200px]" title={rank.course_name}>
                     {rank.course_name}
                   </div>
                   <div className="text-amber-500 opacity-0 group-hover:opacity-100 transition-opacity">
                     <Medal className="w-3 h-3" />
                   </div>
                 </div>
                 <div className="font-bold text-slate-800 text-sm">{rank.first_name} {rank.last_name}</div>
                 <div className="text-xs text-slate-500 flex items-center mt-1 truncate">
                   <School className="w-3 h-3 mr-1.5 text-slate-400" />
                   <span className="truncate">{rank.school_name}</span>
                 </div>
               </div>
             ))}
          </div>
        </div>
      </div>

      {/* Featured Metric: Diversity */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-8 text-white shadow-xl shadow-blue-200 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2">
          <h3 className="text-2xl font-extrabold tracking-tight">Academic Versatility</h3>
          <p className="text-blue-100 max-w-lg">
            Highlighting schools that achieved top rankings across the widest variety of disciplines. 
            Broad academic excellence indicates strong cross-faculty performance.
          </p>
        </div>
        <div className="flex -space-x-4">
          {schoolMetrics.sort((a,b) => b.distinctCourses - a.distinctCourses).slice(0, 4).map((m, i) => (
            <div key={i} className="w-16 h-16 rounded-full bg-white border-4 border-blue-700 flex flex-col items-center justify-center shadow-lg transform hover:-translate-y-2 transition-transform cursor-help group relative">
               <span className="text-blue-700 font-extrabold text-xl">{m.distinctCourses}</span>
               <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] px-2 py-1 rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity z-10">
                {m.school_name}
               </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
