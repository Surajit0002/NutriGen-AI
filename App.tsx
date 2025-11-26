import React, { useState } from 'react';
import { AppMode } from './types';
import RecipeGenerator from './components/RecipeGenerator';
import DietPlanner from './components/DietPlanner';
import ChefChat from './components/ChefChat';
import { ChefHat, Calendar, MessageSquare, Menu, X, Leaf, User } from 'lucide-react';

const App: React.FC = () => {
  const [mode, setMode] = useState<AppMode>(AppMode.RECIPE);
  
  return (
    <div className="min-h-screen text-slate-900 font-sans selection:bg-primary/20 pb-20 md:pb-0">
      
      {/* Desktop Header */}
      <nav className="hidden md:block fixed top-6 left-1/2 -translate-x-1/2 w-[95%] max-w-5xl bg-white/90 backdrop-blur-xl z-50 rounded-full shadow-lg border border-white/50 px-6 py-3 transition-all">
        <div className="flex justify-between items-center">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-tr from-primary to-green-400 p-2 rounded-full shadow-lg shadow-primary/20">
                <Leaf className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold tracking-tight text-slate-800">
                NutriGen AI
              </span>
            </div>

            <div className="flex bg-slate-100/50 p-1 rounded-full gap-1">
              <button 
                onClick={() => setMode(AppMode.RECIPE)}
                className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-300 ${mode === AppMode.RECIPE ? 'bg-white text-primary shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Studio
              </button>
              <button 
                onClick={() => setMode(AppMode.DIET)}
                className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-300 ${mode === AppMode.DIET ? 'bg-white text-primary shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Planner
              </button>
              <button 
                onClick={() => setMode(AppMode.CHAT)}
                className={`px-5 py-2 rounded-full text-sm font-semibold transition-all duration-300 ${mode === AppMode.CHAT ? 'bg-white text-primary shadow-md' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Chef Chat
              </button>
            </div>

            <button className="p-2 bg-slate-100 rounded-full text-slate-400 hover:bg-slate-200 transition-colors">
                <User className="w-5 h-5" />
            </button>
        </div>
      </nav>

      {/* Mobile Header */}
      <div className="md:hidden pt-6 px-6 pb-2 flex justify-between items-center">
         <div className="flex items-center gap-2">
            <div className="bg-primary p-1.5 rounded-lg">
               <Leaf className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg text-slate-800">NutriGen</span>
         </div>
         <div className="w-8 h-8 bg-slate-200 rounded-full overflow-hidden">
             <User className="w-full h-full p-1.5 text-slate-500" />
         </div>
      </div>

      {/* Main Content */}
      <main className="pt-4 md:pt-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto min-h-[calc(100vh-100px)]">
        <div className="animate-fade-in">
          {mode === AppMode.RECIPE && <RecipeGenerator />}
          {mode === AppMode.DIET && <DietPlanner />}
          {mode === AppMode.CHAT && <div className="pt-4"><ChefChat /></div>}
        </div>
      </main>
      
      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 w-full bg-white border-t border-slate-200 z-50 pb-safe">
        <div className="grid grid-cols-3 h-16">
            <button 
                onClick={() => setMode(AppMode.RECIPE)}
                className={`flex flex-col items-center justify-center gap-1 ${mode === AppMode.RECIPE ? 'text-primary' : 'text-slate-400'}`}
            >
                <div className={`p-1 rounded-xl transition-all ${mode === AppMode.RECIPE ? 'bg-primary/10 translate-y-[-2px]' : ''}`}>
                    <ChefHat className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-medium">Recipes</span>
            </button>
            <button 
                onClick={() => setMode(AppMode.DIET)}
                className={`flex flex-col items-center justify-center gap-1 ${mode === AppMode.DIET ? 'text-primary' : 'text-slate-400'}`}
            >
                <div className={`p-1 rounded-xl transition-all ${mode === AppMode.DIET ? 'bg-primary/10 translate-y-[-2px]' : ''}`}>
                    <Calendar className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-medium">Plans</span>
            </button>
            <button 
                onClick={() => setMode(AppMode.CHAT)}
                className={`flex flex-col items-center justify-center gap-1 ${mode === AppMode.CHAT ? 'text-primary' : 'text-slate-400'}`}
            >
                <div className={`p-1 rounded-xl transition-all ${mode === AppMode.CHAT ? 'bg-primary/10 translate-y-[-2px]' : ''}`}>
                    <MessageSquare className="w-6 h-6" />
                </div>
                <span className="text-[10px] font-medium">Chat</span>
            </button>
        </div>
        {/* Safe area spacer for iOS home indicator */}
        <div className="h-5 bg-white w-full"></div>
      </div>

    </div>
  );
};

export default App;