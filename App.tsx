
import React, { useState, useMemo } from 'react';
import { 
  LayoutDashboard, 
  School, 
  BookOpen, 
  GraduationCap, 
  Trophy, 
  TrendingUp,
  ChevronRight,
  Menu,
  Star,
  Scale
} from 'lucide-react';
import { ViewType, StudentRanking, SchoolMetric, CourseMetric } from './types';
import { 
  parseRankings, 
  calculateSchoolMetrics, 
  calculateCourseMetrics, 
  calculateStudentMetrics, 
  calculateRigorMetrics,
  parseAllRounders,
  enrichAllRounders
} from './services/dataService';
import DashboardView from './components/DashboardView';
import SchoolRankingsView from './components/SchoolRankingsView';
import CourseRankingsView from './components/CourseRankingsView';
import AllRoundersView from './components/AllRoundersView';
import ScalingPlaygroundView from './components/ScalingPlaygroundView';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<ViewType>('overview');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const rankings = useMemo(() => parseRankings(), []);
  const schoolMetrics = useMemo(() => calculateSchoolMetrics(rankings), [rankings]);
  const courseMetrics = useMemo(() => calculateCourseMetrics(rankings), [rankings]);
  // We still calculate student metrics for internal logic but primary view uses official all rounders now
  const studentMetrics = useMemo(() => calculateStudentMetrics(rankings), [rankings]);
  const rigorMetrics = useMemo(() => calculateRigorMetrics(rankings), [rankings]);
  
  // Official All Rounders
  const rawAllRounders = useMemo(() => parseAllRounders(), []);
  const enrichedAllRounders = useMemo(() => enrichAllRounders(rawAllRounders, rankings), [rawAllRounders, rankings]);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const renderContent = () => {
    switch (activeView) {
      case 'overview':
        return <DashboardView rankings={rankings} schoolMetrics={schoolMetrics} courseMetrics={courseMetrics} />;
      case 'schools':
        return <SchoolRankingsView 
          schoolMetrics={schoolMetrics} 
          rigorMetrics={rigorMetrics}
        />;
      case 'courses':
        return <CourseRankingsView courseMetrics={courseMetrics} />;
      case 'all-rounders':
        return <AllRoundersView allRounders={enrichedAllRounders} />;
      case 'scaling':
        return <ScalingPlaygroundView courseMetrics={courseMetrics} />;
      default:
        return <DashboardView rankings={rankings} schoolMetrics={schoolMetrics} courseMetrics={courseMetrics} />;
    }
  };

  const NavItem: React.FC<{ 
    view: ViewType; 
    icon: React.ReactNode; 
    label: string 
  }> = ({ view, icon, label }) => (
    <button
      onClick={() => {
        setActiveView(view);
        setIsSidebarOpen(false);
      }}
      className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
        activeView === view 
          ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
          : 'text-slate-600 hover:bg-slate-100 hover:text-blue-600'
      }`}
    >
      {icon}
      <span className="font-medium">{label}</span>
      {activeView === view && <ChevronRight className="ml-auto w-4 h-4" />}
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex text-slate-900 font-sans">
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/50 z-40 lg:hidden" 
          onClick={toggleSidebar}
        />
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-slate-200 transform transition-transform duration-300 lg:relative lg:translate-x-0
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="h-full flex flex-col p-6">
          <div className="flex items-center space-x-3 mb-10 px-2">
            <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-100">
              <Trophy className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">HSC Insights</h1>
              <p className="text-xs text-slate-500 font-medium uppercase tracking-widest">Merit Dashboard</p>
            </div>
          </div>

          <nav className="flex-1 space-y-2">
            <NavItem view="overview" icon={<LayoutDashboard className="w-5 h-5" />} label="Overview" />
            <NavItem view="schools" icon={<School className="w-5 h-5" />} label="School Rankings" />
            <NavItem view="courses" icon={<BookOpen className="w-5 h-5" />} label="Course Rankings" />
            <NavItem view="all-rounders" icon={<Star className="w-5 h-5" />} label="All-Round Achievers" />
            <NavItem view="scaling" icon={<Scale className="w-5 h-5" />} label="Scaling Simulator" />
          </nav>

          <div className="mt-auto p-4 bg-slate-50 rounded-xl border border-slate-100">
            <div className="flex items-center space-x-3 mb-2">
              <div className="bg-blue-100 p-1.5 rounded-lg">
                <TrendingUp className="text-blue-600 w-4 h-4" />
              </div>
              <span className="text-sm font-semibold text-slate-700">Data Source</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Based on the latest Top Achievers & All Rounders list release.
            </p>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center space-x-4">
            <button 
              onClick={toggleSidebar}
              className="p-2 hover:bg-slate-100 rounded-lg lg:hidden"
            >
              <Menu className="w-6 h-6 text-slate-600" />
            </button>
            <h2 className="text-lg font-semibold text-slate-800 capitalize">
              {activeView.replace('-', ' ')}
            </h2>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200">
              <GraduationCap className="text-slate-600 w-5 h-5" />
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-7xl mx-auto space-y-8">
            {renderContent()}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
