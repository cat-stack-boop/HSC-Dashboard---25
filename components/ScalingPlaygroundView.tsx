
import React, { useState, useMemo } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine,
  Cell
} from 'recharts';
import { Calculator, Scale, AlertCircle, Plus, Trash2, RotateCcw, TrendingUp } from 'lucide-react';
import { CourseMetric } from '../types';
import { calculateScaledMark, calculateATAR, UserSubject, getScalingFactor } from '../services/scalingService';

interface ScalingPlaygroundViewProps {
  courseMetrics: CourseMetric[];
}

const ScalingPlaygroundView: React.FC<ScalingPlaygroundViewProps> = ({ courseMetrics }) => {
  // --- STATE FOR COMPARISON TAB ---
  const [compSubject1, setCompSubject1] = useState<string>('Mathematics Extension 2');
  const [compSubject2, setCompSubject2] = useState<string>('Business Studies');
  const [compMark, setCompMark] = useState<number>(90);

  // --- STATE FOR ATAR CALCULATOR ---
  const [mySubjects, setMySubjects] = useState<UserSubject[]>([
    { id: '1', name: 'English Advanced', units: 2, rawMark: 85, scaledMark: 0 },
    { id: '2', name: 'Mathematics Advanced', units: 2, rawMark: 88, scaledMark: 0 },
    { id: '3', name: 'Chemistry', units: 2, rawMark: 82, scaledMark: 0 },
    { id: '4', name: 'Economics', units: 2, rawMark: 84, scaledMark: 0 },
    { id: '5', name: 'Modern History', units: 2, rawMark: 90, scaledMark: 0 }
  ]);

  const uniqueCourses = useMemo(() => 
    courseMetrics.map(c => c.course_name).sort(), 
  [courseMetrics]);

  // --- LOGIC FOR COMPARISON ---
  const comparisonData = useMemo(() => {
    const s1 = calculateScaledMark(compMark, compSubject1);
    const s2 = calculateScaledMark(compMark, compSubject2);
    
    return [
      { name: compSubject1, raw: compMark, scaled: s1, fill: '#8B5CF6' },
      { name: compSubject2, raw: compMark, scaled: s2, fill: '#EC4899' }
    ];
  }, [compMark, compSubject1, compSubject2]);

  // --- LOGIC FOR ATAR CALCULATOR ---
  const handleAddSubject = () => {
    if (mySubjects.length >= 8) return;
    const newId = Math.random().toString(36).substr(2, 9);
    setMySubjects([...mySubjects, { 
      id: newId, 
      name: 'Business Studies', 
      units: 2, 
      rawMark: 80, 
      scaledMark: 0 
    }]);
  };

  const handleRemoveSubject = (id: string) => {
    setMySubjects(mySubjects.filter(s => s.id !== id));
  };

  const handleUpdateSubject = (id: string, field: keyof UserSubject, value: any) => {
    setMySubjects(prev => prev.map(s => {
      if (s.id !== id) return s;
      return { ...s, [field]: value };
    }));
  };

  const atarResult = useMemo(() => {
    // 1. Calculate scaled marks for all
    const calculatedSubjects = mySubjects.map(s => ({
      ...s,
      scaledMark: calculateScaledMark(s.rawMark, s.name)
    }));

    // 2. Sort by scaled mark (descending)
    // Note: Extension subjects are 1 unit, but scaled out of 50. 
    // For simplicity in this UI, we treat the 'scaledMark' as the mark per 2 units (out of 100) 
    // unless it's explicitly an extension course (1 unit).
    // HOWEVER, `calculateScaledMark` returns a mark out of 100 (as if 2 units) for standard courses.
    // Let's normalize everything to "Mark per Unit" (out of 50).
    
    let unitsCounted = 0;
    let aggregate = 0;
    
    const unitsList = calculatedSubjects.flatMap(s => {
        // Simple heuristic: Extension subjects in name usually 1 unit, others 2.
        // But for the calculator UI, let's assume the user input 'units' is correct.
        // We split the subject into 1-unit blocks for counting best 10.
        const markPerUnit = s.scaledMark / 2; // scaledMark is out of 100
        const blocks = [];
        for(let i=0; i<s.units; i++) blocks.push({ name: s.name, mark: markPerUnit, isEnglish: s.name.includes('English') });
        return blocks;
    });

    // Sort: English first (mandatory 2 units), then highest scores
    const englishUnits = unitsList.filter(u => u.isEnglish).sort((a,b) => b.mark - a.mark);
    const otherUnits = unitsList.filter(u => !u.isEnglish).sort((a,b) => b.mark - a.mark);

    // Take best 2 english units
    const countingUnits = [];
    if (englishUnits.length >= 2) {
      countingUnits.push(englishUnits[0], englishUnits[1]);
      // Put rest of english back into pool
      for(let i=2; i<englishUnits.length; i++) otherUnits.push(englishUnits[i]);
    } else {
      // Not enough English, take what we have (warning later?)
      countingUnits.push(...englishUnits);
    }

    // Sort remaining pool
    otherUnits.sort((a,b) => b.mark - a.mark);

    // Fill remaining slots up to 10
    const needed = 10 - countingUnits.length;
    for(let i=0; i<needed && i<otherUnits.length; i++) {
        countingUnits.push(otherUnits[i]);
    }

    aggregate = countingUnits.reduce((sum, u) => sum + u.mark, 0); // Out of 500

    return {
      aggregate: aggregate.toFixed(1),
      atar: calculateATAR(aggregate),
      subjects: calculatedSubjects
    };

  }, [mySubjects]);

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-3xl p-8 text-white shadow-xl">
        <div className="flex items-center space-x-3 mb-4">
          <div className="bg-white/10 p-2 rounded-xl">
            <Scale className="w-6 h-6 text-blue-300" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Scaling Simulator</h2>
        </div>
        <p className="text-slate-300 max-w-2xl leading-relaxed">
          The HSC is a rank, not a score. High-scaling subjects (like Math Ext 2) retain or boost their value, while lower-scaling subjects may see raw marks adjusted downwards to ensure fairness across the state.
        </p>
        <div className="mt-6 flex items-center space-x-2 text-xs font-semibold bg-white/5 w-fit px-3 py-1.5 rounded-full border border-white/10 text-amber-300">
          <AlertCircle className="w-3 h-3" />
          <span>Estimates based on historical NESA trends. Not official UAC data.</span>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        
        {/* LEFT COLUMN: COMPARISON PLAYGROUND */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
            <h3 className="font-bold text-slate-800 mb-6 flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-blue-600" />
              Subject Comparison
            </h3>
            
            {/* Controls */}
            <div className="space-y-6 mb-8">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Subject A</label>
                  <select 
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none"
                    value={compSubject1}
                    onChange={(e) => setCompSubject1(e.target.value)}
                  >
                    {uniqueCourses.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-2">Subject B</label>
                  <select 
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-pink-500 outline-none"
                    value={compSubject2}
                    onChange={(e) => setCompSubject2(e.target.value)}
                  >
                    {uniqueCourses.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-bold text-slate-400 uppercase">Hypothetical Raw Mark</label>
                  <span className="text-lg font-black text-slate-800">{compMark}</span>
                </div>
                <input 
                  type="range" 
                  min="50" 
                  max="100" 
                  value={compMark} 
                  onChange={(e) => setCompMark(parseInt(e.target.value))}
                  className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-blue-600"
                />
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>50</span>
                  <span>100</span>
                </div>
              </div>
            </div>

            {/* Comparison Chart */}
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData} layout="vertical" margin={{ left: 40, right: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e2e8f0" />
                  <XAxis type="number" domain={[0, 100]} hide />
                  <YAxis type="category" dataKey="name" hide />
                  <Tooltip 
                    cursor={{fill: 'transparent'}}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        const diff = (data.scaled - data.raw).toFixed(1);
                        const isPos = parseFloat(diff) >= 0;
                        return (
                          <div className="bg-slate-800 text-white text-xs p-3 rounded-xl shadow-xl">
                            <p className="font-bold mb-1">{data.name}</p>
                            <p>Raw: {data.raw}</p>
                            <p>Scaled: {data.scaled}</p>
                            <p className={`${isPos ? 'text-green-400' : 'text-red-400'} font-bold mt-1`}>
                              Effect: {isPos ? '+' : ''}{diff}
                            </p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <ReferenceLine x={compMark} stroke="#94a3b8" strokeDasharray="3 3" />
                  <Bar dataKey="scaled" radius={[0, 4, 4, 0]} barSize={40}>
                    {comparisonData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            
            {/* Legend/Labels for Chart Overlay */}
            <div className="mt-[-180px] relative pointer-events-none space-y-16 px-4">
               {comparisonData.map((d, i) => (
                 <div key={i} className="flex justify-between items-center h-10">
                    <span className="text-xs font-bold bg-white/80 px-2 py-1 rounded shadow-sm backdrop-blur-sm text-slate-700 truncate max-w-[120px]">{d.name}</span>
                    <span className="text-sm font-black bg-white px-2 py-1 rounded shadow text-slate-800">{d.scaled}</span>
                 </div>
               ))}
            </div>
            <div className="mt-24 text-center">
               <p className="text-xs text-slate-400">Dotted line indicates original raw mark ({compMark})</p>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: ATAR CALCULATOR */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col h-full">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-slate-800 flex items-center">
                <Calculator className="w-5 h-5 mr-2 text-emerald-600" />
                ATAR Estimator
              </h3>
              <div className="bg-emerald-50 text-emerald-700 text-xs font-bold px-2 py-1 rounded-lg">
                Aggregate: {atarResult.aggregate}/500
              </div>
            </div>

            {/* ATAR Display */}
            <div className="mb-8 text-center bg-slate-900 rounded-2xl p-8 relative overflow-hidden">
               <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 via-yellow-500 to-green-500"></div>
               <span className="text-slate-400 text-xs font-bold uppercase tracking-widest">Estimated ATAR</span>
               <div className="text-6xl font-black text-white mt-2 tracking-tighter">
                 {atarResult.atar}
               </div>
               <p className="text-slate-500 text-xs mt-2">Based on best 10 units (must incl. 2u English)</p>
            </div>

            {/* Subject List */}
            <div className="flex-1 space-y-3">
              {mySubjects.map((subject, idx) => (
                <div key={subject.id} className="group flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-100 hover:border-slate-200 transition-all">
                  <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center text-xs font-bold text-slate-400 shadow-sm border border-slate-100">
                    {idx + 1}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <select 
                      className="w-full bg-transparent text-sm font-bold text-slate-700 outline-none truncate pr-2 appearance-none"
                      value={subject.name}
                      onChange={(e) => handleUpdateSubject(subject.id, 'name', e.target.value)}
                    >
                      {uniqueCourses.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <div className="flex items-center text-[10px] text-slate-400 mt-0.5 space-x-2">
                       <span>Raw: {subject.rawMark}</span>
                       <span className="text-slate-300">|</span>
                       <span className="text-emerald-600 font-bold">Scaled: {atarResult.subjects[idx].scaledMark}</span>
                    </div>
                  </div>

                  <div className="w-24">
                    <input 
                      type="number" 
                      min="0" max="100"
                      className="w-full bg-white border border-slate-200 rounded-lg px-2 py-1 text-sm font-bold text-center focus:ring-2 focus:ring-blue-500 outline-none"
                      value={subject.rawMark}
                      onChange={(e) => handleUpdateSubject(subject.id, 'rawMark', parseInt(e.target.value) || 0)}
                    />
                  </div>

                  <button 
                    onClick={() => handleRemoveSubject(subject.id)}
                    className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex justify-between">
               <button 
                 onClick={() => setMySubjects([])}
                 className="flex items-center text-xs font-bold text-slate-400 hover:text-slate-600 px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors"
               >
                 <RotateCcw className="w-3 h-3 mr-1.5" />
                 Reset
               </button>
               <button 
                 onClick={handleAddSubject}
                 disabled={mySubjects.length >= 8}
                 className="flex items-center text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-md shadow-slate-200"
               >
                 <Plus className="w-3 h-3 mr-1.5" />
                 Add Subject
               </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScalingPlaygroundView;
