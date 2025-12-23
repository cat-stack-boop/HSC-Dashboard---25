
import React, { useState } from 'react';
// Added Users to the imported icons
import { BookOpen, MapPin, Award, ArrowRight, Users, Search } from 'lucide-react';
import { CourseMetric } from '../types';

interface CourseRankingsViewProps {
  courseMetrics: CourseMetric[];
}

const CourseRankingsView: React.FC<CourseRankingsViewProps> = ({ courseMetrics }) => {
  const [selectedCourse, setSelectedCourse] = useState<CourseMetric | null>(courseMetrics[0]);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCourses = courseMetrics.filter(course => 
    course.course_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    course.course_number.includes(searchQuery)
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Course List Sidebar */}
      <div className="lg:col-span-1 space-y-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm sticky top-24">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 px-2">Select Subject</h3>
          
          <div className="relative mb-4 px-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text"
              placeholder="Search subjects..."
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="space-y-1 max-h-[calc(100vh-250px)] overflow-y-auto pr-2 custom-scrollbar">
            {filteredCourses.length > 0 ? (
              filteredCourses.map(course => (
                <button
                  key={course.course_number}
                  onClick={() => setSelectedCourse(course)}
                  className={`w-full text-left px-4 py-3 rounded-xl transition-all flex items-center justify-between group ${
                    selectedCourse?.course_number === course.course_number 
                      ? 'bg-blue-600 text-white shadow-md' 
                      : 'hover:bg-slate-100 text-slate-700'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold truncate">{course.course_name}</div>
                    <div className={`text-[10px] uppercase font-bold ${selectedCourse?.course_number === course.course_number ? 'text-blue-100' : 'text-slate-400'}`}>
                      ID: {course.course_number}
                    </div>
                  </div>
                  <ArrowRight className={`w-4 h-4 transition-transform group-hover:translate-x-1 ${selectedCourse?.course_number === course.course_number ? 'opacity-100' : 'opacity-0'}`} />
                </button>
              ))
            ) : (
              <div className="p-4 text-center text-sm text-slate-500">
                No subjects found.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Course Detail View */}
      <div className="lg:col-span-2">
        {selectedCourse ? (
          <div className="space-y-6">
            <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden">
               <div className="absolute top-0 right-0 p-8 opacity-5">
                  <BookOpen className="w-32 h-32" />
               </div>
               <div className="relative z-10">
                <div className="inline-block bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-bold mb-4 uppercase tracking-wider">
                  Subject Analysis
                </div>
                <h2 className="text-3xl font-black text-slate-800 mb-2">{selectedCourse.course_name}</h2>
                <p className="text-slate-500 mb-8 max-w-md">Detailed breakdown of the top achievers and the most successful school for this course.</p>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                   <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <div className="text-xs font-bold text-slate-400 uppercase mb-1">Top Performing School</div>
                      <div className="flex items-center space-x-2">
                        <Award className="text-amber-500 w-5 h-5 shrink-0" />
                        <span className="font-bold text-slate-800">{selectedCourse.topSchool}</span>
                      </div>
                   </div>
                   <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                      <div className="text-xs font-bold text-slate-400 uppercase mb-1">Total Placements</div>
                      <div className="flex items-center space-x-2">
                        <Users className="text-blue-600 w-5 h-5" />
                        <span className="font-bold text-slate-800">{selectedCourse.totalRankings} Achievers</span>
                      </div>
                   </div>
                </div>
               </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
               <div className="px-8 py-6 border-b border-slate-100">
                  <h3 className="font-bold text-slate-800">Honor Roll</h3>
               </div>
               <div className="divide-y divide-slate-100">
                  {selectedCourse.rankings.map((student, idx) => (
                    <div key={idx} className="px-8 py-5 flex items-center justify-between hover:bg-slate-50 transition-colors">
                        <div className="flex items-center space-x-6">
                           <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg ${
                             student.place === 1 ? 'bg-amber-100 text-amber-700 border-2 border-amber-200' : 
                             student.place === 2 ? 'bg-slate-100 text-slate-600' :
                             student.place === 3 ? 'bg-orange-100 text-orange-700' :
                             'bg-slate-50 text-slate-400'
                           }`}>
                             {student.place}
                           </div>
                           <div>
                              <div className="font-bold text-slate-900 text-lg">{student.first_name} {student.last_name}</div>
                              <div className="flex items-center text-sm text-slate-500 mt-1">
                                 <MapPin className="w-3 h-3 mr-1" />
                                 <span>{student.school_name}</span>
                              </div>
                           </div>
                        </div>
                        {student.place === 1 && (
                          <div className="hidden sm:block">
                             <span className="bg-amber-100 text-amber-700 text-[10px] font-black uppercase px-2.5 py-1 rounded-full">State Rank 1</span>
                          </div>
                        )}
                    </div>
                  ))}
               </div>
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-slate-400 p-20">
            <BookOpen className="w-16 h-16 mb-4 opacity-20" />
            <p className="font-medium">Select a subject to view performance details</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CourseRankingsView;
