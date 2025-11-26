
import React, { useState, useEffect } from 'react';
import { Recipe } from '../types';
import { Clock, Users, Flame, Image as ImageIcon, Loader2, Heart, Sparkles, ChevronRight } from 'lucide-react';
import { generateFoodImage } from '../services/geminiService';

interface RecipeCardProps {
  recipe: Recipe;
  variant?: 'hero' | 'grid';
  isGeneratingImage?: boolean;
  onClick?: () => void;
}

const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, variant = 'hero', isGeneratingImage = false, onClick }) => {
  const [imageUrl, setImageUrl] = useState<string | null>(recipe.imageUrl || null);
  const [loadingImage, setLoadingImage] = useState(false);
  const [liked, setLiked] = useState(false);

  // Sync local image state with prop when it changes (e.g. auto-generation completes)
  useEffect(() => {
    setImageUrl(recipe.imageUrl || null);
  }, [recipe.imageUrl]);

  const handleGenerateImage = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (imageUrl || !recipe.imagePrompt) return;
    
    setLoadingImage(true);
    try {
        const url = await generateFoodImage(recipe.imagePrompt);
        if (url) setImageUrl(url);
    } catch (err) {
        console.error("Failed to gen image", err);
    } finally {
        setLoadingImage(false);
    }
  };

  const isGrid = variant === 'grid';
  const showLoader = loadingImage || (isGeneratingImage && !imageUrl);

  return (
    <div 
      className={`
        group relative bg-white overflow-hidden transition-all duration-300 ease-out
        ${isGrid 
            ? 'rounded-2xl shadow-sm hover:shadow-xl hover:-translate-y-1 cursor-pointer border border-slate-100' 
            : 'rounded-3xl shadow-xl border border-white/50 w-full'
        }
      `}
      onClick={onClick}
    >
      {/* Image / Header Section */}
      <div className={`relative overflow-hidden bg-slate-100 ${isGrid ? 'aspect-[4/5]' : 'h-64 sm:h-96'}`}>
        {imageUrl ? (
            <img 
              src={imageUrl} 
              alt={recipe.name} 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
            />
        ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 bg-gradient-to-br from-slate-50 to-slate-100">
                 <div className="mb-3 p-4 bg-white/60 backdrop-blur-sm rounded-full shadow-sm">
                    {showLoader ? <Loader2 className="w-8 h-8 animate-spin text-primary" /> : <Sparkles className="w-8 h-8 text-primary/40" />}
                 </div>
                 <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider text-center">
                    {recipe.imagePrompt ? (showLoader ? "AI Painting..." : "No Image") : "No Description"}
                 </p>
                 
                 {!showLoader && !isGrid && (
                    <button 
                        onClick={handleGenerateImage}
                        disabled={!recipe.imagePrompt}
                        className="mt-4 z-10 flex items-center gap-2 bg-white text-primary px-5 py-2 rounded-full text-xs font-bold shadow-lg hover:shadow-xl hover:scale-105 transition-all border border-primary/10"
                    >
                        Visualize Dish
                    </button>
                 )}
            </div>
        )}
        
        {/* Floating Actions */}
        {!isGrid && (
            <div className="absolute top-4 right-4 flex gap-2">
                <button 
                onClick={(e) => { e.stopPropagation(); setLiked(!liked); }}
                className={`p-3 rounded-full backdrop-blur-md transition-all duration-300 ${liked ? 'bg-red-500 text-white shadow-red-500/30 shadow-lg' : 'bg-white/90 text-slate-400 hover:text-red-500 shadow-sm'}`}
                >
                    <Heart className={`w-5 h-5 ${liked ? 'fill-current' : ''}`} />
                </button>
            </div>
        )}

        {/* Grid Overlay Content */}
        {isGrid && (
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-4 text-white">
            <h3 className="font-bold text-lg leading-tight mb-2 line-clamp-2 text-shadow-sm">{recipe.name}</h3>
            <div className="flex items-center justify-between text-xs opacity-90 font-medium">
               <div className="flex items-center gap-3">
                   <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {recipe.cookTime}</span>
                   <span className="flex items-center gap-1"><Flame className="w-3 h-3" /> {recipe.calories}</span>
               </div>
            </div>
          </div>
        )}
      </div>

      {/* Hero Content Section */}
      {!isGrid && (
        <div className="p-6 sm:p-8 bg-white">
            <div className="flex justify-between items-start mb-6">
                <div className="flex-1">
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight mb-2">{recipe.name}</h1>
                    <div className="flex flex-wrap gap-2">
                    {recipe.tags.slice(0, 3).map(tag => (
                        <span key={tag} className="bg-emerald-50 text-emerald-700 text-xs font-bold px-3 py-1 rounded-full border border-emerald-100 uppercase tracking-wide">{tag}</span>
                    ))}
                    </div>
                </div>
            </div>
          
          <p className="text-slate-600 mb-8 leading-relaxed text-lg">{recipe.description}</p>

          {/* Stats Bar */}
          <div className="grid grid-cols-3 gap-3 mb-8">
              <div className="bg-slate-50 p-4 rounded-2xl flex flex-col items-center justify-center border border-slate-100">
                  <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1">Time</span>
                  <div className="flex items-center gap-1.5 text-slate-700 font-bold text-lg">
                    <Clock className="w-5 h-5 text-primary" />
                    {recipe.cookTime}
                  </div>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl flex flex-col items-center justify-center border border-slate-100">
                  <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1">Calories</span>
                  <div className="flex items-center gap-1.5 text-slate-700 font-bold text-lg">
                    <Flame className="w-5 h-5 text-orange-500" />
                    {recipe.calories}
                  </div>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl flex flex-col items-center justify-center border border-slate-100">
                  <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider mb-1">Servings</span>
                  <div className="flex items-center gap-1.5 text-slate-700 font-bold text-lg">
                    <Users className="w-5 h-5 text-blue-500" />
                    {recipe.servings}
                  </div>
              </div>
          </div>
        
          {/* Macros */}
          <div className="mb-8 p-5 bg-white border border-slate-100 rounded-2xl shadow-sm">
              <div className="flex justify-between text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">
                  <span>Protein ({recipe.macros.protein})</span>
                  <span>Carbs ({recipe.macros.carbs})</span>
                  <span>Fats ({recipe.macros.fats})</span>
              </div>
              <div className="flex gap-1 h-3 w-full rounded-full overflow-hidden bg-slate-100">
                  <div className="bg-primary h-full" style={{ width: '35%' }} />
                  <div className="bg-orange-400 h-full" style={{ width: '40%' }} />
                  <div className="bg-blue-400 h-full" style={{ width: '25%' }} />
              </div>
          </div>

          <div className="grid md:grid-cols-2 gap-8 pt-6 border-t border-slate-100">
            <div>
              <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2 text-sm uppercase tracking-wide">
                <span className="w-2 h-2 rounded-full bg-primary"></span> Ingredients
              </h3>
              <ul className="space-y-3">
                {recipe.ingredients.map((ing, i) => (
                  <li key={i} className="text-slate-700 flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors">
                    <div className="w-1.5 h-1.5 rounded-full bg-slate-300 mt-2 flex-shrink-0"></div>
                    <span className="flex-1 font-medium">{ing}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <div>
              <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2 text-sm uppercase tracking-wide">
                 <span className="w-2 h-2 rounded-full bg-orange-500"></span> Instructions
              </h3>
              <div className="space-y-4">
                {recipe.instructions.map((inst, i) => (
                  <div key={i} className="flex gap-4 group">
                    <span className="flex-shrink-0 w-8 h-8 rounded-full bg-slate-50 text-slate-500 text-sm font-bold flex items-center justify-center border border-slate-200 group-hover:border-primary group-hover:text-primary transition-colors">{i + 1}</span>
                    <p className="text-slate-600 leading-relaxed pt-1">{inst}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecipeCard;
