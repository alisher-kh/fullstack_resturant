import React from 'react';
import { useApp } from '../context/AppContext';
import { Search, Plus, Minus, Flame, Leaf, Wheat, Sparkles, Check } from 'lucide-react';

export const CustomerMenu: React.FC = () => {
  const {
    menu,
    cart,
    addToCart,
    updateCartQuantity,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    isLoadingMenu
  } = useApp();

  const categories = ['All', 'Starters', 'Mains', 'Desserts', 'Beverages'];

  // Filter and search logic
  const filteredMenu = menu.filter(item => {
    const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          item.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Helper to find quantity of item in cart
  const getItemQuantityInCart = (itemId: string): number => {
    const cartItem = cart.find(i => i.menuItem._id === itemId);
    return cartItem ? cartItem.quantity : 0;
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Welcome Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-zinc-900 text-white shadow-xl">
        {/* Background Decorative Overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-amber-600/30 via-zinc-900/90 to-zinc-950 opacity-95" />
        
        {/* Decorative Grid Patterns */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] opacity-20" />

        <div className="relative mx-auto max-w-4xl px-6 py-12 text-center sm:px-12 sm:py-16">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-semibold text-amber-400 border border-amber-500/20 mb-4 animate-bounce">
            <Sparkles className="h-3.5 w-3.5" />
            Gastronomic Dining Experience
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl bg-clip-text text-transparent bg-gradient-to-r from-white via-amber-100 to-amber-300">
            Crafted Culinary Masterpieces
          </h1>
          <p className="mt-4 text-base sm:text-lg text-zinc-300 max-w-xl mx-auto font-medium">
            Browse our artisanal menu featuring gourmet local ingredients prepared with technical precision by our master chefs.
          </p>

          {/* Integrated Modern Search Bar */}
          <div className="mx-auto mt-8 max-w-md">
            <div className="relative flex items-center">
              <Search className="absolute left-4 h-5 w-5 text-zinc-400" />
              <input
                type="text"
                placeholder="Search savory appetizers, prime cuts, or rich desserts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-2xl bg-white/10 py-3.5 pl-12 pr-4 text-sm text-white placeholder-zinc-400 border border-white/15 outline-hidden transition-all focus:border-amber-500 focus:bg-white focus:text-zinc-950 focus:placeholder-zinc-500 focus:ring-4 focus:ring-amber-500/15"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 text-xs font-semibold text-zinc-400 hover:text-zinc-600 dark:hover:text-white"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Category Tabs Filter */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-4">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-2 sm:pb-0 scrollbar-none">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`rounded-full px-5 py-2 text-sm font-semibold transition-all whitespace-nowrap ${
                activeCategory === category
                  ? 'bg-zinc-900 text-white dark:bg-amber-500 dark:text-zinc-950 shadow-md shadow-zinc-900/10 dark:shadow-amber-500/20'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
        
        {/* Results Info */}
        <div className="text-xs sm:text-sm font-semibold text-zinc-500 dark:text-zinc-400 self-start sm:self-center">
          Showing {filteredMenu.length} exquisite culinary {filteredMenu.length === 1 ? 'item' : 'items'}
        </div>
      </div>

      {/* Loading state */}
      {isLoadingMenu ? (
        <div className="flex h-64 items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-amber-600 border-t-transparent" />
            <span className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">Connecting to database & loading menu...</span>
          </div>
        </div>
      ) : filteredMenu.length === 0 ? (
        <div className="text-center py-16 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl">
          <p className="text-base font-semibold text-zinc-500 dark:text-zinc-400">No delicious items match your search.</p>
          <button 
            onClick={() => { setSearchQuery(''); setActiveCategory('All'); }}
            className="mt-4 inline-flex items-center text-sm font-bold text-amber-600 hover:text-amber-500 dark:text-amber-400 dark:hover:text-amber-300"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        /* Responsive Grid of Food Cards */
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredMenu.map((item) => {
            const qty = getItemQuantityInCart(item._id);
            return (
              <div 
                key={item._id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-150 bg-white shadow-xs transition-all duration-300 hover:border-amber-200 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-amber-950/50"
              >
                {/* Food Image Wrapper */}
                <div className="relative aspect-video w-full overflow-hidden bg-zinc-100">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  
                  {/* Floating Dietary Badges */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
                    {item.isVegetarian && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-900/50">
                        <Leaf className="h-3 w-3" /> Veg
                      </span>
                    )}
                    {item.isVegan && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-[10px] font-bold text-green-700 border border-green-200 dark:bg-green-950/60 dark:text-green-400 dark:border-green-900/50">
                        <Leaf className="h-3 w-3" /> Vegan
                      </span>
                    )}
                    {item.isGlutenFree && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-yellow-50 px-2 py-0.5 text-[10px] font-bold text-yellow-700 border border-yellow-200 dark:bg-yellow-950/60 dark:text-yellow-400 dark:border-yellow-900/50">
                        <Wheat className="h-3 w-3" /> GF
                      </span>
                    )}
                    {item.isSpicy && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700 border border-rose-200 dark:bg-rose-950/60 dark:text-rose-400 dark:border-rose-900/50">
                        <Flame className="h-3 w-3" /> Spicy
                      </span>
                    )}
                  </div>

                  {/* Category Pill Tag */}
                  <span className="absolute bottom-3 right-3 rounded-md bg-zinc-950/75 backdrop-blur-xs px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    {item.category}
                  </span>
                </div>

                {/* Card Info Content */}
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-zinc-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors text-lg leading-snug">
                      {item.name}
                    </h3>
                    <span className="text-xl font-black text-zinc-900 dark:text-amber-400 whitespace-nowrap">
                      ${item.price.toFixed(2)}
                    </span>
                  </div>
                  
                  <p className="mt-2 text-xs font-normal text-zinc-500 dark:text-zinc-400 line-clamp-3 leading-relaxed">
                    {item.description}
                  </p>

                  {/* Interactive Button / Quantity Counter */}
                  <div className="mt-auto pt-5">
                    {qty > 0 ? (
                      <div className="flex items-center justify-between rounded-xl bg-zinc-100 p-1 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                        <button
                          onClick={() => updateCartQuantity(item._id, qty - 1)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white text-zinc-500 hover:text-zinc-900 transition-all shadow-2xs hover:shadow-xs dark:hover:bg-zinc-800 dark:hover:text-white"
                          title="Decrease Quantity"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="text-sm font-black text-zinc-900 dark:text-white flex items-center gap-1">
                          <Check className="h-3.5 w-3.5 text-emerald-500 font-bold" /> {qty} in cart
                        </span>
                        <button
                          onClick={() => addToCart(item, 1)}
                          className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white text-zinc-500 hover:text-zinc-900 transition-all shadow-2xs hover:shadow-xs dark:hover:bg-zinc-800 dark:hover:text-white"
                          title="Increase Quantity"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => addToCart(item, 1)}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-amber-500 hover:shadow-md transition-all active:scale-98 dark:bg-amber-600 dark:hover:bg-amber-500"
                      >
                        <Plus className="h-4 w-4" />
                        Add to Order
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
