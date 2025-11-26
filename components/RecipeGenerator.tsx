
import React, { useState } from 'react';
import { generateRecipe, generateFoodImage } from '../services/geminiService';
import { Recipe } from '../types';
import RecipeCard from './RecipeCard';
import { Loader2, Sparkles, ChefHat, ArrowLeft, Plus } from 'lucide-react';

const RecipeGenerator: React.FC = () => {
  const [ingredients, setIngredients] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [dietary, setDietary] = useState('');
  const [mealType, setMealType] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<Recipe[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [isAutoGeneratingImage, setIsAutoGeneratingImage] = useState(false);

  // Core generation logic
  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setIsAutoGeneratingImage(false);
    
    try {
      const result = await generateRecipe(ingredients, cuisine, dietary, mealType);
      if (result) {
        // Add to history immediately
        const newRecipe = result;
        setHistory(prev => [newRecipe, ...prev]);
        
        // Navigate to details view
        setSelectedRecipe(newRecipe);

        // Automatically trigger image generation
        if (newRecipe.imagePrompt) {
            setIsAutoGeneratingImage(true);
            generateFoodImage(newRecipe.imagePrompt).then(url => {
                if (url) {
                    const recipeWithImage = { ...newRecipe, imageUrl: url };
                    
                    // Update in history list
                    setHistory(prev => prev.map(r => r === newRecipe ? recipeWithImage : r));
                    
                    // Update current details view if user is still looking at it
                    setSelectedRecipe(curr => (curr === newRecipe ? recipeWithImage : curr));
                }
            }).finally(() => {
                setIsAutoGeneratingImage(false);
            });
        }
      }
    } catch (error) {
      alert("Failed to generate recipe. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Switch to Details View
  const handleRecipeClick = (recipe: Recipe) => {
    setSelectedRecipe(recipe);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Switch back to Dashboard
  const handleBack = () => {
    setSelectedRecipe(null);
  };

  // --- VIEW: DETAILS SCREEN ---
  if (selectedRecipe) {
    return (
        <div className="max-w-4xl mx-auto animate-fade-in pb-20">
            <button 
                onClick={handleBack}
                className="mb-4 flex items-center gap-2 text-slate-500 hover:text-slate-800 font-bold transition-colors bg-white px-4 py-2 rounded-full shadow-sm border border-slate-100 w-fit"
            >
                <ArrowLeft className="w-4 h-4" /> Back to Kitchen
            </button>
            <RecipeCard 
                recipe={selectedRecipe} 
                variant="hero" 
                isGeneratingImage={isAutoGeneratingImage && selectedRecipe.imagePrompt === selectedRecipe.imagePrompt}
            />
        </div>
    );
  }

  // --- VIEW: DASHBOARD (Form + Grid) ---
  return (
    <div className="max-w-7xl mx-auto space-y-10 pb-24 animate-slide-up">
      
      {/* Search / Input Section */}
      <div className="glass-panel rounded-[2rem] p-2 shadow-xl bg-white/70 backdrop-blur-md border-white/50">
        <form onSubmit={handleGenerate} className="flex flex-col md:flex-row gap-2 p-2">
            <div className="flex-1 relative">
                <textarea
                    value={ingredients}
                    onChange={(e) => setIngredients(e.target.value)}
                    placeholder="Enter ingredients (e.g., Chicken, Rice, Peppers)..."
                    className="w-full h-full min-h-[120px] md:min-h-[100px] p-5 bg-slate-50/50 rounded-3xl border-2 border-transparent focus:border-primary/20 focus:bg-white focus:ring-0 resize-none text-slate-800 placeholder:text-slate-400 text-lg transition-all"
                />
            </div>
            
            <div className="flex flex-col gap-2 min-w-[180px]">
                 <select 
                    value={cuisine} 
                    onChange={(e) => setCuisine(e.target.value)}
                    className="w-full p-3 rounded-2xl bg-white/50 border border-slate-200 text-sm font-bold text-slate-600 focus:ring-2 focus:ring-primary/20 outline-none hover:bg-white cursor-pointer"
                  >
                    <option value="">Any Cuisine</option>
                    <option value="Italian">Italian</option>
                    <option value="Mexican">Mexican</option>
                    <option value="Asian">Asian</option>
                    <option value="Mediterranean">Mediterranean</option>
                    <option value="Indian">Indian</option>
                  </select>
                  <div className="grid grid-cols-2 gap-2">
                    <select 
                        value={dietary} 
                        onChange={(e) => setDietary(e.target.value)}
                        className="w-full p-3 rounded-2xl bg-white/50 border border-slate-200 text-xs font-bold text-slate-600 focus:ring-2 focus:ring-primary/20 outline-none cursor-pointer"
                    >
                        <option value="">Dietary</option>
                        <option value="Vegetarian">Veg</option>
                        <option value="Vegan">Vegan</option>
                        <option value="Keto">Keto</option>
                    </select>
                    <select 
                        value={mealType} 
                        onChange={(e) => setMealType(e.target.value)}
                        className="w-full p-3 rounded-2xl bg-white/50 border border-slate-200 text-xs font-bold text-slate-600 focus:ring-2 focus:ring-primary/20 outline-none cursor-pointer"
                    >
                        <option value="">Meal</option>
                        <option value="Breakfast">Break.</option>
                        <option value="Lunch">Lunch</option>
                        <option value="Dinner">Dinner</option>
                    </select>
                  </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="md:w-28 bg-primary text-white font-bold rounded-3xl hover:bg-primary/90 transition-all shadow-lg hover:shadow-primary/30 flex flex-col items-center justify-center gap-1 disabled:opacity-70 disabled:cursor-not-allowed p-4 md:p-0 active:scale-95"
            >
              {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Sparkles className="w-6 h-6" />}
              <span className="text-xs font-extrabold tracking-wide">{loading ? 'Cooking...' : 'Create'}</span>
            </button>
        </form>
      </div>

      {/* Cookbook Grid */}
      <div className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <h3 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <ChefHat className="w-6 h-6 text-primary" />
                Recent Creations
            </h3>
            <span className="text-sm font-medium text-slate-400 bg-white px-3 py-1 rounded-full border border-slate-100">{history.length} Recipes</span>
          </div>

          {history.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white/40 border-2 border-dashed border-slate-200 rounded-[2.5rem]">
                <div className="bg-white p-6 rounded-full shadow-sm mb-6">
                    <Plus className="w-10 h-10 text-primary/40" />
                </div>
                <h4 className="text-xl font-bold text-slate-700 mb-2">Your cookbook is empty</h4>
                <p className="text-slate-400 text-center max-w-sm">Enter ingredients above to generate your first AI-powered masterpiece.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
                {history.map((recipe, idx) => (
                    <div key={idx} className="animate-fade-in" style={{ animationDelay: `${idx * 0.05}s` }}>
                        <RecipeCard 
                            recipe={recipe} 
                            variant="grid" 
                            onClick={() => handleRecipeClick(recipe)}
                        />
                    </div>
                ))}
            </div>
          )}
      </div>

    </div>
  );
};

export default RecipeGenerator;
