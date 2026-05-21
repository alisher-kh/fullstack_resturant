import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { MenuItem, Order } from '../mock/database';
import { Play, CheckCircle, Clock, RotateCcw, AlertCircle, Plus, Trash2, Edit2, TrendingUp, ShoppingBag, DollarSign, ListChecks, RefreshCw } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const {
    menu,
    orders,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    updateOrderStatus,
    fetchOrders,
    fetchMenu,
    isLoadingOrders
  } = useApp();

  const [adminTab, setAdminTab] = useState<'orders' | 'inventory'>('orders');
  
  // Inventory Form states
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  
  // Menu Item Form States
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState<'Starters' | 'Mains' | 'Desserts' | 'Beverages'>('Mains');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [isVegetarian, setIsVegetarian] = useState(false);
  const [isVegan, setIsVegan] = useState(false);
  const [isGlutenFree, setIsGlutenFree] = useState(false);
  const [isSpicy, setIsSpicy] = useState(false);

  const [formSubmitting, setFormSubmitting] = useState(false);

  // Statistics calculations
  const totalRevenue = orders
    .filter(o => o.status === 'Completed')
    .reduce((sum, o) => sum + o.totalPrice, 0);
  const pendingOrdersCount = orders.filter(o => o.status === 'Pending').length;
  const preparingOrdersCount = orders.filter(o => o.status === 'Preparing').length;
  const completedOrdersCount = orders.filter(o => o.status === 'Completed').length;

  const handleEditClick = (item: MenuItem) => {
    setEditingItem(item);
    setName(item.name);
    setPrice(item.price.toString());
    setCategory(item.category);
    setDescription(item.description);
    setImage(item.image);
    setIsVegetarian(!!item.isVegetarian);
    setIsVegan(!!item.isVegan);
    setIsGlutenFree(!!item.isGlutenFree);
    setIsSpicy(!!item.isSpicy);
    setShowAddForm(true);
  };

  const handleResetForm = () => {
    setShowAddForm(false);
    setEditingItem(null);
    setName('');
    setPrice('');
    setCategory('Mains');
    setDescription('');
    setImage('');
    setIsVegetarian(false);
    setIsVegan(false);
    setIsGlutenFree(false);
    setIsSpicy(false);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price || !description || !image) return;

    setFormSubmitting(true);
    const itemData = {
      name,
      price: Number(parseFloat(price).toFixed(2)),
      category,
      description,
      image,
      isVegetarian,
      isVegan,
      isGlutenFree,
      isSpicy
    };

    let success = false;
    if (editingItem) {
      success = await updateMenuItem(editingItem._id, itemData);
    } else {
      success = await addMenuItem(itemData);
    }

    setFormSubmitting(false);
    if (success) {
      handleResetForm();
    }
  };

  const handleDeleteItem = async (id: string) => {
    if (confirm('Are you absolutely sure you want to remove this culinary creation from MongoDB database?')) {
      await deleteMenuItem(id);
    }
  };

  // Helper to get relative time
  const getRelativeTime = (isoString: string) => {
    const date = new Date(isoString);
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-zinc-900 text-white rounded-3xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-amber-600/20 to-zinc-900 opacity-90 z-0" />
        
        <div className="relative z-10">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl flex items-center gap-2">
            👨‍🍳 Kitchen Control Dashboard
          </h1>
          <p className="text-zinc-300 text-xs sm:text-sm mt-1 max-w-xl">
            Real-time administrative operations center. Control incoming tickets, dispatch servers, and edit database inventory.
          </p>
        </div>

        {/* Tab Toggle buttons */}
        <div className="relative z-10 flex p-1 bg-zinc-800/80 rounded-xl border border-white/5 self-start">
          <button
            onClick={() => setAdminTab('orders')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              adminTab === 'orders'
                ? 'bg-amber-600 text-white'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <ListChecks className="h-3.5 w-3.5" />
            Active Tickets ({orders.filter(o => o.status !== 'Completed' && o.status !== 'Cancelled').length})
          </button>
          <button
            onClick={() => setAdminTab('inventory')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all ${
              adminTab === 'inventory'
                ? 'bg-amber-600 text-white'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            MongoDB Menu Admin
          </button>
        </div>
      </div>

      {/* Orders Tab */}
      {adminTab === 'orders' && (
        <div className="space-y-8">
          
          {/* Real-time analytical tiles */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            
            <div className="rounded-2xl border border-zinc-150 bg-white p-5 shadow-2xs dark:border-zinc-850 dark:bg-zinc-950">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-400 uppercase">Completed Sales</span>
                <DollarSign className="h-4 w-4 text-emerald-500" />
              </div>
              <p className="mt-2 text-2xl font-black text-zinc-950 dark:text-emerald-400">${totalRevenue.toFixed(2)}</p>
              <p className="text-[10px] text-zinc-400 font-medium mt-1">From {completedOrdersCount} completed tickets</p>
            </div>

            <div className="rounded-2xl border border-zinc-150 bg-white p-5 shadow-2xs dark:border-zinc-850 dark:bg-zinc-950">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-400 uppercase">Incoming Pending</span>
                <Clock className="h-4 w-4 text-amber-500 animate-spin" style={{ animationDuration: '4s' }} />
              </div>
              <p className="mt-2 text-2xl font-black text-zinc-950 dark:text-amber-500">{pendingOrdersCount}</p>
              <p className="text-[10px] text-zinc-400 font-medium mt-1">Awaiting kitchen confirmation</p>
            </div>

            <div className="rounded-2xl border border-zinc-150 bg-white p-5 shadow-2xs dark:border-zinc-850 dark:bg-zinc-950">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-400 uppercase">Currently Cooking</span>
                <Play className="h-4 w-4 text-sky-500" />
              </div>
              <p className="mt-2 text-2xl font-black text-zinc-950 dark:text-sky-400">{preparingOrdersCount}</p>
              <p className="text-[10px] text-zinc-400 font-medium mt-1">Assigned to culinary team</p>
            </div>

            <div className="rounded-2xl border border-zinc-150 bg-white p-5 shadow-2xs dark:border-zinc-850 dark:bg-zinc-950">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-400 uppercase">Total Tickets</span>
                <TrendingUp className="h-4 w-4 text-purple-500" />
              </div>
              <p className="mt-2 text-2xl font-black text-zinc-950 dark:text-purple-400">{orders.length}</p>
              <p className="text-[10px] text-zinc-400 font-medium mt-1">Saved inside database logs</p>
            </div>

          </div>

          {/* Kitchen Tickets List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                <RotateCcw className="h-4 w-4 text-zinc-400" /> Live Kitchen Tickets Board
              </h2>
              <button 
                onClick={() => { fetchOrders(); fetchMenu(); }}
                className="flex items-center gap-1 text-xs font-bold text-zinc-500 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-zinc-900 py-1.5 px-2.5 rounded-lg border border-zinc-200 dark:border-zinc-800 transition-all"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Pull Updates
              </button>
            </div>

            {isLoadingOrders ? (
              <div className="flex h-48 items-center justify-center">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-600 border-t-transparent" />
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-16 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-3xl">
                <AlertCircle className="h-8 w-8 text-zinc-300 mx-auto mb-2" />
                <p className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">No tickets have been submitted yet.</p>
                <p className="text-xs text-zinc-400 mt-1">Open the customer menu, add items to the cart and place a simulated order!</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {orders.map((order: Order) => (
                  <div 
                    key={order._id}
                    className={`rounded-2xl border bg-white dark:bg-zinc-950 shadow-xs flex flex-col overflow-hidden transition-all duration-300 ${
                      order.status === 'Pending' 
                        ? 'border-amber-300 bg-amber-50/15 dark:border-amber-900/50 dark:bg-amber-950/10 ring-2 ring-amber-500/10' 
                        : order.status === 'Preparing'
                        ? 'border-sky-300 bg-sky-50/10 dark:border-sky-950/50 dark:bg-sky-950/10'
                        : order.status === 'Completed'
                        ? 'border-emerald-250 bg-emerald-50/5 dark:border-emerald-950/20'
                        : 'border-zinc-200 opacity-60'
                    }`}
                  >
                    {/* Ticket Header */}
                    <div className="p-4 border-b border-zinc-150 dark:border-zinc-850 flex justify-between items-start gap-2">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-extrabold text-xs text-zinc-400 uppercase">TICKET</span>
                          <span className="font-black text-sm text-zinc-950 dark:text-white uppercase">#{order._id.split('_')[1]}</span>
                        </div>
                        <h3 className="font-bold text-zinc-850 dark:text-zinc-200 text-base mt-0.5">{order.customerName}</h3>
                        <p className="text-[10px] text-zinc-400 font-semibold mt-0.5">{getRelativeTime(order.createdAt)}</p>
                      </div>

                      {/* Ticket Type Status Tag */}
                      <div className="flex flex-col items-end gap-1.5">
                        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          order.orderType === 'Table'
                            ? 'bg-amber-50 text-amber-700 border border-amber-100 dark:bg-amber-950/50 dark:text-amber-400 dark:border-amber-900/50'
                            : 'bg-purple-50 text-purple-700 border border-purple-150 dark:bg-purple-950/50 dark:text-purple-400 dark:border-purple-900/50'
                        }`}>
                          {order.orderType === 'Table' ? order.tableNumber : 'Delivery'}
                        </span>
                        
                        <span className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-extrabold uppercase ${
                          order.status === 'Pending'
                            ? 'bg-amber-100 text-amber-800'
                            : order.status === 'Preparing'
                            ? 'bg-sky-100 text-sky-800'
                            : order.status === 'Completed'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-zinc-100 text-zinc-600'
                        }`}>
                          {order.status}
                        </span>
                      </div>
                    </div>

                    {/* Ticket Food Items */}
                    <div className="p-4 flex-1 space-y-2.5">
                      <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Ordered Culinary Items</p>
                      <div className="space-y-1.5 max-h-48 overflow-y-auto scrollbar-thin">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex justify-between text-xs text-zinc-800 dark:text-zinc-300">
                            <span className="font-semibold flex items-start gap-1">
                              <span className="font-black text-amber-600 dark:text-amber-500 bg-amber-50 dark:bg-amber-950/50 h-5 w-5 flex items-center justify-center rounded-sm text-[10px] border border-amber-100/50">{item.quantity}x</span>
                              <span className="mt-0.5">{item.menuItem.name}</span>
                            </span>
                            <span className="font-bold text-zinc-500 dark:text-zinc-400">${(item.menuItem.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>

                      {/* Ticket Notes */}
                      {order.notes && (
                        <div className="bg-zinc-50 dark:bg-zinc-900/50 rounded-xl p-2.5 text-[11px] border border-zinc-150 dark:border-zinc-850 mt-3 text-zinc-500 dark:text-zinc-400">
                          <strong>Note:</strong> "{order.notes}"
                        </div>
                      )}
                    </div>

                    {/* Ticket Footer / Action Buttons */}
                    <div className="p-4 border-t border-zinc-150 dark:border-zinc-850 bg-zinc-50/50 dark:bg-zinc-950/20 flex items-center justify-between gap-3">
                      <div className="text-xs">
                        <span className="font-bold text-zinc-400 block uppercase text-[9px]">Grand Total</span>
                        <span className="font-black text-zinc-950 dark:text-white text-base">${order.totalPrice.toFixed(2)}</span>
                      </div>

                      {/* State Machine Transition triggers */}
                      {order.status === 'Pending' && (
                        <button
                          onClick={() => updateOrderStatus(order._id, 'Preparing')}
                          className="flex items-center gap-1 rounded-lg bg-sky-600 hover:bg-sky-500 text-white px-3.5 py-2 text-xs font-black shadow-sm hover:shadow-md transition-all active:scale-98 cursor-pointer"
                        >
                          <Play className="h-3.5 w-3.5 fill-white" /> Start Cooking
                        </button>
                      )}

                      {order.status === 'Preparing' && (
                        <button
                          onClick={() => updateOrderStatus(order._id, 'Completed')}
                          className="flex items-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2 text-xs font-black shadow-sm hover:shadow-md transition-all active:scale-98 cursor-pointer"
                        >
                          <CheckCircle className="h-3.5 w-3.5" /> Serve & Complete
                        </button>
                      )}

                      {order.status === 'Completed' && (
                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                          <CheckCircle className="h-4 w-4" /> Served
                        </span>
                      )}
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      )}

      {/* Inventory Management Tab */}
      {adminTab === 'inventory' && (
        <div className="space-y-6">
          
          <div className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 pb-3">
            <h2 className="text-lg font-bold text-zinc-900 dark:text-white">
              Database Inventory (<code>collections.menu</code>)
            </h2>
            
            {!showAddForm && (
              <button
                onClick={() => setShowAddForm(true)}
                className="flex items-center gap-1 rounded-xl bg-amber-600 hover:bg-amber-500 text-white px-4 py-2 text-xs font-black shadow-sm hover:shadow-md transition-all"
              >
                <Plus className="h-4 w-4" /> Add Culinary Item
              </button>
            )}
          </div>

          {/* CRUD Form overlay */}
          {showAddForm && (
            <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-5 shadow-md">
              <div className="flex items-center justify-between border-b border-zinc-150 dark:border-zinc-850 pb-3 mb-4">
                <h3 className="font-extrabold text-zinc-900 dark:text-white text-base">
                  {editingItem ? `Edit Menu Document: ${editingItem._id}` : 'Create New Menu Document'}
                </h3>
                <button
                  onClick={handleResetForm}
                  className="text-xs font-bold text-zinc-400 hover:text-zinc-650"
                >
                  Cancel
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-4 text-xs sm:text-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Name */}
                  <div className="space-y-1">
                    <label className="font-bold text-zinc-600 dark:text-zinc-400">Culinary Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Seared Chilean Sea Bass"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 py-2 px-3 outline-hidden transition-all focus:border-amber-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    />
                  </div>

                  {/* Price */}
                  <div className="space-y-1">
                    <label className="font-bold text-zinc-600 dark:text-zinc-400">Price ($ USD)</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      placeholder="e.g. 28.50"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 py-2 px-3 outline-hidden transition-all focus:border-amber-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    />
                  </div>

                  {/* Category */}
                  <div className="space-y-1">
                    <label className="font-bold text-zinc-600 dark:text-zinc-400">Category Collection</label>
                    <select
                      value={category}
                      onChange={(e: any) => setCategory(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 py-2 px-3 outline-hidden transition-all focus:border-amber-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    >
                      <option value="Starters">Starters (Appetizers)</option>
                      <option value="Mains">Mains (Entrées)</option>
                      <option value="Desserts">Desserts (Sweets)</option>
                      <option value="Beverages">Beverages (Libations)</option>
                    </select>
                  </div>

                  {/* Image URL */}
                  <div className="space-y-1">
                    <label className="font-bold text-zinc-600 dark:text-zinc-400">Image URL (Unsplash or direct URL)</label>
                    <input
                      type="url"
                      required
                      placeholder="https://images.unsplash.com/..."
                      value={image}
                      onChange={(e) => setImage(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 py-2 px-3 outline-hidden transition-all focus:border-amber-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                    />
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-1">
                  <label className="font-bold text-zinc-600 dark:text-zinc-400">Description</label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Enter thorough food description including culinary preparation methods..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 py-2 px-3 outline-hidden transition-all focus:border-amber-500 focus:bg-white dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                  />
                </div>

                {/* Dietary Tags Checkboxes */}
                <div>
                  <label className="font-bold text-zinc-600 dark:text-zinc-400 mb-1.5 block">Dietary Flag Elements (MongoDB Attributes)</label>
                  <div className="flex flex-wrap gap-4 bg-zinc-50 dark:bg-zinc-900 p-3 rounded-xl border border-zinc-150 dark:border-zinc-850">
                    <label className="flex items-center gap-2 font-semibold text-xs cursor-pointer text-zinc-700 dark:text-zinc-300">
                      <input
                        type="checkbox"
                        checked={isVegetarian}
                        onChange={(e) => setIsVegetarian(e.target.checked)}
                        className="rounded border-zinc-300 text-amber-600 focus:ring-amber-550 h-4 w-4"
                      />
                      Vegetarian
                    </label>
                    <label className="flex items-center gap-2 font-semibold text-xs cursor-pointer text-zinc-700 dark:text-zinc-300">
                      <input
                        type="checkbox"
                        checked={isVegan}
                        onChange={(e) => setIsVegan(e.target.checked)}
                        className="rounded border-zinc-300 text-amber-600 focus:ring-amber-550 h-4 w-4"
                      />
                      Vegan
                    </label>
                    <label className="flex items-center gap-2 font-semibold text-xs cursor-pointer text-zinc-700 dark:text-zinc-300">
                      <input
                        type="checkbox"
                        checked={isGlutenFree}
                        onChange={(e) => setIsGlutenFree(e.target.checked)}
                        className="rounded border-zinc-300 text-amber-600 focus:ring-amber-550 h-4 w-4"
                      />
                      Gluten-Free
                    </label>
                    <label className="flex items-center gap-2 font-semibold text-xs cursor-pointer text-zinc-700 dark:text-zinc-300">
                      <input
                        type="checkbox"
                        checked={isSpicy}
                        onChange={(e) => setIsSpicy(e.target.checked)}
                        className="rounded border-zinc-300 text-amber-600 focus:ring-amber-550 h-4 w-4"
                      />
                      Spicy
                    </label>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-zinc-150 dark:border-zinc-850">
                  <button
                    type="button"
                    onClick={handleResetForm}
                    className="rounded-xl border border-zinc-200 px-4 py-2 font-bold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-850 dark:text-zinc-300 dark:hover:bg-zinc-900"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={formSubmitting}
                    className="rounded-xl bg-amber-600 hover:bg-amber-500 text-white px-5 py-2 font-black shadow-sm"
                  >
                    {formSubmitting ? 'Writing to MongoDB...' : editingItem ? 'Save Updates' : 'Insert Document'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* List of current Menu items to Edit/Delete */}
          <div className="overflow-x-auto rounded-2xl border border-zinc-150 dark:border-zinc-850">
            <table className="w-full text-left text-xs sm:text-sm border-collapse bg-white dark:bg-zinc-950">
              <thead>
                <tr className="bg-zinc-50 dark:bg-zinc-900/60 font-bold text-zinc-500 dark:text-zinc-400 border-b border-zinc-150 dark:border-zinc-800">
                  <th className="px-4 py-3">Photo</th>
                  <th className="px-4 py-3">Culinary Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-150 dark:divide-zinc-800">
                {menu.map((item) => (
                  <tr key={item._id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/10">
                    <td className="px-4 py-3">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-10 w-10 rounded-lg object-cover border border-zinc-200 dark:border-zinc-800"
                      />
                    </td>
                    <td className="px-4 py-3 font-semibold text-zinc-900 dark:text-white max-w-xs truncate">
                      <div>
                        <div className="font-bold text-zinc-950 dark:text-white">{item.name}</div>
                        <div className="text-[10px] text-zinc-400 dark:text-zinc-500 mt-0.5 truncate max-w-xs">{item.description}</div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded-md bg-zinc-100 px-2 py-0.5 text-[10px] font-bold text-zinc-650 uppercase dark:bg-zinc-850 dark:text-zinc-400">
                        {item.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-black text-zinc-900 dark:text-amber-400">
                      ${item.price.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleEditClick(item)}
                          className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 transition-colors dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white"
                          title="Edit Document"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteItem(item._id)}
                          className="rounded-lg p-1.5 text-zinc-500 hover:bg-rose-50 hover:text-rose-600 transition-colors dark:text-zinc-400 dark:hover:bg-rose-950/20 dark:hover:text-rose-400"
                          title="Delete Document"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

        </div>
      )}

    </div>
  );
};
