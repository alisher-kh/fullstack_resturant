import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { MenuItem, Order, OrderItem, NetworkLog, db } from '../mock/database';

interface AppContextType {
  menu: MenuItem[];
  cart: OrderItem[];
  orders: Order[];
  logs: NetworkLog[];
  cartCount: number;
  cartTotal: number;
  activeTab: 'menu' | 'cart' | 'admin' | 'db-monitor' | 'p2p-cdn';
  setActiveTab: (tab: 'menu' | 'cart' | 'admin' | 'db-monitor' | 'p2p-cdn') => void;
  activeCategory: string;
  setActiveCategory: (category: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isCartOpen: boolean;
  setIsCartOpen: (isOpen: boolean) => void;
  isLoadingMenu: boolean;
  isLoadingOrders: boolean;
  
  // Menu APIs
  fetchMenu: () => Promise<void>;
  addMenuItem: (item: Omit<MenuItem, '_id'>) => Promise<boolean>;
  updateMenuItem: (id: string, updated: Partial<MenuItem>) => Promise<boolean>;
  deleteMenuItem: (id: string) => Promise<boolean>;

  // Cart actions
  addToCart: (item: MenuItem, quantity?: number) => void;
  removeFromCart: (itemId: string) => void;
  updateCartQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;

  // Order APIs
  placeOrder: (customerName: string, orderType: 'Table' | 'Delivery', addressOrTable: string, notes?: string) => Promise<Order | null>;
  fetchOrders: () => Promise<void>;
  updateOrderStatus: (id: string, status: Order['status']) => Promise<boolean>;

  // Utility Actions
  clearLogs: () => void;
  resetDatabase: () => void;
  playAudio: (type: 'cart' | 'checkout' | 'ping' | 'complete') => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<OrderItem[]>(() => {
    const saved = localStorage.getItem('restaurant_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [orders, setOrders] = useState<Order[]>([]);
  const [logs, setLogs] = useState<NetworkLog[]>([]);
  
  const [activeTab, setActiveTab] = useState<'menu' | 'cart' | 'admin' | 'db-monitor' | 'p2p-cdn'>('menu');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);
  
  const [isLoadingMenu, setIsLoadingMenu] = useState<boolean>(false);
  const [isLoadingOrders, setIsLoadingOrders] = useState<boolean>(false);

  // Audio Feedback Synthesizer using Web Audio API
  const playAudio = useCallback((type: 'cart' | 'checkout' | 'ping' | 'complete') => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      if (type === 'cart') {
        // Quick subtle click-pop on adding to cart
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.frequency.setValueAtTime(350, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(700, ctx.currentTime + 0.08);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.08);
        osc.start();
        osc.stop(ctx.currentTime + 0.08);
      } else if (type === 'checkout') {
        // Joyful chord sound
        const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.08);
          gain.gain.setValueAtTime(0.05, ctx.currentTime + i * 0.08);
          gain.gain.linearRampToValueAtTime(0, ctx.currentTime + i * 0.08 + 0.2);
          osc.start(ctx.currentTime + i * 0.08);
          osc.stop(ctx.currentTime + i * 0.08 + 0.2);
        });
      } else if (type === 'ping') {
        // Classic pleasant ding-dong for kitchen alerts
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain1 = ctx.createGain();
        const gain2 = ctx.createGain();
        
        osc1.connect(gain1);
        gain1.connect(ctx.destination);
        osc2.connect(gain2);
        gain2.connect(ctx.destination);
        
        osc1.type = 'sine';
        osc2.type = 'sine';
        
        // High note
        osc1.frequency.setValueAtTime(880, ctx.currentTime);
        gain1.gain.setValueAtTime(0.12, ctx.currentTime);
        gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
        osc1.start();
        osc1.stop(ctx.currentTime + 0.5);
        
        // Harmonizing note shortly after
        osc2.frequency.setValueAtTime(659.25, ctx.currentTime + 0.12);
        gain2.gain.setValueAtTime(0.12, ctx.currentTime + 0.12);
        gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12 + 0.6);
        osc2.start(ctx.currentTime + 0.12);
        osc2.stop(ctx.currentTime + 0.12 + 0.6);
      } else if (type === 'complete') {
        // Modern swift accomplishment ring
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
        osc.frequency.setValueAtTime(783.99, ctx.currentTime + 0.06); // G5
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
      }
    } catch {
      // Fail silently if browser blocks sound or is unsupported
    }
  }, []);

  // Fetch menu from "backend" GET /api/menu
  const fetchMenu = useCallback(async () => {
    setIsLoadingMenu(true);
    try {
      const response = await axios.get('/api/menu');
      setMenu(response.data);
    } catch (err) {
      console.error('Error fetching menu items:', err);
    } finally {
      setIsLoadingMenu(false);
    }
  }, []);

  // Fetch orders from "backend" GET /api/orders
  const fetchOrders = useCallback(async () => {
    setIsLoadingOrders(true);
    try {
      const response = await axios.get('/api/orders');
      setOrders(response.data);
    } catch (err) {
      console.error('Error fetching orders:', err);
    } finally {
      setIsLoadingOrders(false);
    }
  }, []);

  // Sync logs initially and setup listeners
  const refreshLogs = useCallback(() => {
    setLogs(db.getLogs());
  }, []);

  useEffect(() => {
    fetchMenu();
    fetchOrders();
    refreshLogs();

    // Event listener for backend logs updates
    const handleLogAdded = () => {
      refreshLogs();
    };

    // Listen to real-time events triggered by the simulation
    const handleNewOrder = () => {
      playAudio('ping');
      fetchOrders(); // Refresh orders state immediately
    };

    const handleOrderUpdated = () => {
      fetchOrders();
    };

    const handleDatabaseReset = () => {
      fetchMenu();
      fetchOrders();
      refreshLogs();
    };

    window.addEventListener('mongodb_log_added', handleLogAdded);
    window.addEventListener('new_order_placed', handleNewOrder);
    window.addEventListener('order_updated', handleOrderUpdated);
    window.addEventListener('database_reset', handleDatabaseReset);

    return () => {
      window.removeEventListener('mongodb_log_added', handleLogAdded);
      window.removeEventListener('new_order_placed', handleNewOrder);
      window.removeEventListener('order_updated', handleOrderUpdated);
      window.removeEventListener('database_reset', handleDatabaseReset);
    };
  }, [fetchMenu, fetchOrders, refreshLogs, playAudio]);

  // Sync Cart to LocalStorage
  useEffect(() => {
    localStorage.setItem('restaurant_cart', JSON.stringify(cart));
  }, [cart]);

  // Cart totals
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const cartTotal = cart.reduce((total, item) => total + (item.menuItem.price * item.quantity), 0);

  // Cart Operations
  const addToCart = (item: MenuItem, quantity: number = 1) => {
    playAudio('cart');
    setCart(prevCart => {
      const existingIdx = prevCart.findIndex(i => i.menuItem._id === item._id);
      if (existingIdx !== -1) {
        const updated = [...prevCart];
        updated[existingIdx].quantity += quantity;
        return updated;
      } else {
        return [...prevCart, { menuItem: item, quantity }];
      }
    });
  };

  const removeFromCart = (itemId: string) => {
    setCart(prevCart => prevCart.filter(item => item.menuItem._id !== itemId));
  };

  const updateCartQuantity = (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCart(prevCart => prevCart.map(item => 
      item.menuItem._id === itemId ? { ...item, quantity } : item
    ));
  };

  const clearCart = () => {
    setCart([]);
  };

  // POST /api/orders
  const placeOrder = async (
    customerName: string, 
    orderType: 'Table' | 'Delivery', 
    addressOrTable: string, 
    notes?: string
  ): Promise<Order | null> => {
    try {
      const orderData = {
        customerName,
        orderType,
        tableNumber: orderType === 'Table' ? addressOrTable : undefined,
        deliveryAddress: orderType === 'Delivery' ? addressOrTable : undefined,
        items: cart,
        totalPrice: Number((cartTotal * 1.08 + 3.99).toFixed(2)), // subtotal + tax + service fee
        notes
      };

      const response = await axios.post('/api/orders', orderData);
      
      // Clean state
      clearCart();
      playAudio('checkout');
      
      // Refresh local orders list
      fetchOrders();
      
      return response.data as Order;
    } catch (err) {
      console.error('Error placing order:', err);
      return null;
    }
  };

  // PUT /api/orders/:id/status
  const updateOrderStatus = async (id: string, status: Order['status']): Promise<boolean> => {
    try {
      await axios.put(`/api/orders/${id}/status`, { status });
      if (status === 'Completed') {
        playAudio('complete');
      }
      fetchOrders();
      return true;
    } catch (err) {
      console.error(`Error updating order status for ${id}:`, err);
      return false;
    }
  };

  // POST /api/menu
  const addMenuItem = async (item: Omit<MenuItem, '_id'>): Promise<boolean> => {
    try {
      await axios.post('/api/menu', item);
      fetchMenu();
      return true;
    } catch (err) {
      console.error('Error adding menu item:', err);
      return false;
    }
  };

  // PUT /api/menu/:id
  const updateMenuItem = async (id: string, updated: Partial<MenuItem>): Promise<boolean> => {
    try {
      await axios.put(`/api/menu/${id}`, updated);
      fetchMenu();
      return true;
    } catch (err) {
      console.error(`Error updating menu item ${id}:`, err);
      return false;
    }
  };

  // DELETE /api/menu/:id
  const deleteMenuItem = async (id: string): Promise<boolean> => {
    try {
      await axios.delete(`/api/menu/${id}`);
      fetchMenu();
      return true;
    } catch (err) {
      console.error(`Error deleting menu item ${id}:`, err);
      return false;
    }
  };

  // Database monitor utilities
  const clearLogs = () => {
    db.clearLogs();
  };

  const resetDatabase = () => {
    db.resetDatabase();
  };

  return (
    <AppContext.Provider value={{
      menu,
      cart,
      orders,
      logs,
      cartCount,
      cartTotal,
      activeTab,
      setActiveTab,
      activeCategory,
      setActiveCategory,
      searchQuery,
      setSearchQuery,
      isCartOpen,
      setIsCartOpen,
      isLoadingMenu,
      isLoadingOrders,
      fetchMenu,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      addToCart,
      removeFromCart,
      updateCartQuantity,
      clearCart,
      placeOrder,
      fetchOrders,
      updateOrderStatus,
      clearLogs,
      resetDatabase,
      playAudio
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
