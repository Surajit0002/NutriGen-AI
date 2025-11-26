import React, { useState } from 'react';
import { generateDietPlan } from '../services/geminiService';
import { DietPlan } from '../types';
import RecipeCard from './RecipeCard';
import { Calendar, Loader2, Target, CheckCircle2, ChevronRight, Apple } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const DietPlanner: React.FC = () => {
  const [goal, setGoal] = useState('Weight Loss');
  const [calories, setCalories] = useState('2000');
  const [dietary, setDietary] = useState('None');
  const [days, setDays] = useState(3);
  const [loading, setLoading] = useState(false);
  const [plan, setPlan] = useState<DietPlan | null>(null);
  const [activeDay, setActiveDay] = useState(0);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setPlan(null);
    setActiveDay(0);
    try {
      const result = await generateDietPlan(goal, calories, dietary, days);
      setPlan(result);
    } catch (error) {
      alert("Failed to generate plan.");
    } finally {
      setLoading(false);
    }
  };

  const chartData = plan?.weeklyPlan.map(day => ({
    name: day.day,
    calories: day.totalCalories
  }));

  return (
    <div className="max-w-6xl mx-auto pb-24">
      
      {/* Input Section */}
      <div className="glass-panel p-6 rounded-3xl shadow-sm mb-8">
        <form onSubmit={handleGenerate} className="flex flex-col lg:flex-row gap-6 items-end">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 flex-1 w-full">
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1">Goal</label>
                    <div className="relative">
                        <select value={goal} onChange={(e) => setGoal(e.target.value)} className="w-full p-4 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-primary/20 outline-none appearance-none font-medium text-slate-700">
                            <option value="Weight Loss">Weight Loss</option>
                            <option value="Muscle Gain">Muscle Gain</option>
                            <option value="Maintenance">Maintenance</option>
                            <option value="Detox">Detox</option>
                        </select>
                        <Target className="absolute right-4 top-4 w-5 h-5 text-slate-400 pointer-events-none" />
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1">Calories</label>
                    <div className="relative">
                        <input type="number" value={calories} onChange={(e) => setCalories(e.target.value)} className="w-full p-4 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-primary/20 outline-none font-medium text-slate-700" />
                        <span className="absolute right-4 top-4 text-slate-400 text-sm font-medium">kcal</span>
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1">Dietary</label>
                    <div className="relative">
                        <select value={dietary} onChange={(e) => setDietary(e.target.value)} className="w-full p-4 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-primary/20 outline-none appearance-none font-medium text-slate-700">
                            <option value="None">Standard</option>
                            <option value="Vegetarian">Vegetarian</option>
                            <option value="Vegan">Vegan</option>
                            <option value="Keto">Keto</option>
                            <option value="Paleo">Paleo</option>
                        </select>
                        <Apple className="absolute right-4 top-4 w-5 h-5 text-slate-400 pointer-events-none" />
                    </div>
                </div>
                <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wide ml-1">Duration</label>
                    <div className="relative">
                         <select value={days} onChange={(e) => setDays(Number(e.target.value))} className="w-full p-4 rounded-xl bg-slate-50 border border-slate-200 focus:ring-2 focus:ring-primary/20 outline-none appearance-none font-medium text-slate-700">
                            <option value="1">1 Day</option>
                            <option value="3">3 Days</option>
                            <option value="5">5 Days</option>
                            <option value="7">7 Days</option>
                        </select>
                        <Calendar className="absolute right-4 top-4 w-5 h-5 text-slate-400 pointer-events-none" />
                    </div>
                </div>
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className="w-full lg:w-auto py-4 px-10 bg-primary text-white font-bold rounded-xl hover:bg-primary/90 transition-all shadow-xl hover:shadow-primary/30 flex items-center justify-center gap-2 hover:-translate-y-0.5 active:translate-y-0"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Target className="w-5 h-5" />}
              {loading ? 'Planning...' : 'Generate'}
            </button>
        </form>
      </div>

      {loading && !plan && (
        <div className="text-center py-20">
             <div className="relative inline-block">
                <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full"></div>
                <Loader2 className="relative w-16 h-16 animate-spin text-primary mb-6" />
             </div>
             <h3 className="text-xl font-bold text-slate-800 mb-2">Analyzing Nutritional Needs</h3>
             <p className="text-slate-500">Creating a perfect balanced schedule for you...</p>
        </div>
      )}

      {plan && (
        <div className="animate-slide-up space-y-8">
            {/* Header Summary */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 flex flex-col md:flex-row gap-8 items-center">
                <div className="flex-1 text-center md:text-left">
                    <h3 className="text-3xl font-extrabold text-slate-900 mb-3">{plan.title}</h3>
                    <p className="text-slate-600 mb-6 leading-relaxed">{plan.description}</p>
                    <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                        <span className="px-4 py-2 bg-green-50 text-green-700 rounded-lg text-sm font-bold flex items-center gap-2 border border-green-100"><CheckCircle2 className="w-4 h-4" /> {goal}</span>
                        <span className="px-4 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-bold flex items-center gap-2 border border-blue-100"><CheckCircle2 className="w-4 h-4" /> {calories} kcal/day</span>
                    </div>
                </div>
                
                {/* Micro Chart */}
                <div className="w-full md:w-64 h-32">
                     <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                            <Bar dataKey="calories" radius={[4, 4, 4, 4]}>
                                {chartData?.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={index === activeDay ? '#10b981' : '#e2e8f0'} />
                                ))}
                            </Bar>
                            <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Day Selector Tabs */}
            <div className="flex overflow-x-auto gap-4 pb-2 no-scrollbar snap-x">
                {plan.weeklyPlan.map((day, idx) => (
                    <button
                        key={idx}
                        onClick={() => setActiveDay(idx)}
                        className={`flex-shrink-0 snap-start px-6 py-4 rounded-2xl transition-all duration-300 border-2 text-left min-w-[140px] group ${
                            activeDay === idx 
                                ? 'bg-primary border-primary text-white shadow-lg shadow-primary/25 scale-100' 
                                : 'bg-white border-transparent text-slate-500 hover:bg-white hover:border-slate-200'
                        }`}
                    >
                        <span className={`text-xs font-bold uppercase tracking-wider block mb-1 ${activeDay === idx ? 'text-primary-100' : 'text-slate-400'}`}>Day {idx + 1}</span>
                        <span className="font-bold text-lg">{day.day}</span>
                    </button>
                ))}
            </div>

            {/* Daily Content */}
            <div className="min-h-[500px]">
                {plan.weeklyPlan.map((day, idx) => (
                    <div key={idx} className={`${activeDay === idx ? 'block animate-fade-in' : 'hidden'}`}>
                        <div className="flex items-center justify-between mb-6 px-2">
                             <h4 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                                <span className="bg-primary/10 text-primary p-2 rounded-lg"><Calendar className="w-5 h-5" /></span>
                                Meal Plan for {day.day}
                             </h4>
                             <span className="font-bold text-slate-500 bg-slate-100 px-4 py-2 rounded-full text-sm">{day.totalCalories} kcal</span>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 text-primary font-bold text-sm uppercase tracking-wide px-1">
                                    <div className="w-2 h-2 rounded-full bg-primary"></div> Breakfast
                                </div>
                                <RecipeCard recipe={day.breakfast} variant="grid" />
                            </div>
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 text-orange-500 font-bold text-sm uppercase tracking-wide px-1">
                                    <div className="w-2 h-2 rounded-full bg-orange-500"></div> Lunch
                                </div>
                                <RecipeCard recipe={day.lunch} variant="grid" />
                            </div>
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 text-blue-500 font-bold text-sm uppercase tracking-wide px-1">
                                    <div className="w-2 h-2 rounded-full bg-blue-500"></div> Dinner
                                </div>
                                <RecipeCard recipe={day.dinner} variant="grid" />
                            </div>
                            <div className="space-y-4">
                                <div className="flex items-center gap-2 text-purple-500 font-bold text-sm uppercase tracking-wide px-1">
                                    <div className="w-2 h-2 rounded-full bg-purple-500"></div> Snack
                                </div>
                                <RecipeCard recipe={day.snack} variant="grid" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      )}
    </div>
  );
};

export default DietPlanner;