import axios from 'axios';

// Interfaces for our full-stack application
export interface MenuItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: 'Starters' | 'Mains' | 'Desserts' | 'Beverages';
  image: string;
  isVegetarian?: boolean;
  isVegan?: boolean;
  isGlutenFree?: boolean;
  isSpicy?: boolean;
}

export interface OrderItem {
  menuItem: MenuItem;
  quantity: number;
}

export interface Order {
  _id: string;
  customerName: string;
  tableNumber?: string;
  deliveryAddress?: string;
  orderType: 'Table' | 'Delivery';
  items: OrderItem[];
  totalPrice: number;
  status: 'Pending' | 'Preparing' | 'Completed' | 'Cancelled';
  createdAt: string;
  notes?: string;
}

export interface NetworkLog {
  id: string;
  timestamp: string;
  method: string;
  url: string;
  requestBody?: any;
  status: number;
  responseBody?: any;
  latency: number; // in ms
}

// Initial Menu Database (MongoDB Seed Data)
const INITIAL_MENU: MenuItem[] = [
  {
    _id: 'menu_1',
    name: 'Truffle Parmesan Fries',
    description: 'Crispy golden fries tossed in premium white truffle oil, freshly grated parmesan cheese, and chopped rosemary, served with a garlic aioli.',
    price: 11.99,
    category: 'Starters',
    image: 'https://images.unsplash.com/photo-1576107232684-1279f390859f?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    isVegetarian: true,
    isGlutenFree: true
  },
  {
    _id: 'menu_2',
    name: 'Artisanal Caprese Bruschetta',
    description: 'Toasted ciabatta rubbed with garlic, topped with marinated heirloom cherry tomatoes, fresh buffalo mozzarella, basil chiffonade, and aged balsamic glaze.',
    price: 10.49,
    category: 'Starters',
    image: 'https://images.unsplash.com/photo-1572656631137-7935297eff55?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    isVegetarian: true
  },
  {
    _id: 'menu_3',
    name: 'Crispy Lemon Calamari',
    description: 'Tender calamari rings dusted with seasoned flour, golden fried, served with grilled lemon wedges and a zesty house-made caper-aioli.',
    price: 14.49,
    category: 'Starters',
    image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    isGlutenFree: false
  },
  {
    _id: 'menu_4',
    name: 'Spicy Buffalo Cauliflower Wings',
    description: 'Crispy battered cauliflower florets tossed in signature spicy buffalo sauce, served with celery sticks and vegan herb ranch dipping sauce.',
    price: 11.99,
    category: 'Starters',
    image: 'https://images.unsplash.com/photo-1623653387945-2fd25214f8fc?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    isVegetarian: true,
    isVegan: true,
    isSpicy: true
  },
  {
    _id: 'menu_5',
    name: 'Gourmet Wagyu Burger',
    description: 'An 8oz premium Wagyu beef patty, melted sharp white cheddar, caramelized balsamic onions, wild arugula, and truffle mayo on a toasted brioche bun.',
    price: 22.99,
    category: 'Mains',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    isSpicy: false
  },
  {
    _id: 'menu_6',
    name: 'Pan-Seared Atlantic Salmon',
    description: 'Crispy-skin Atlantic salmon fillet over a bed of asparagus spears, roasted baby potatoes, topped with a creamy dill lemon-butter sauce.',
    price: 26.99,
    category: 'Mains',
    image: 'https://images.unsplash.com/photo-1485921325814-a53413d41d88?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    isGlutenFree: true
  },
  {
    _id: 'menu_7',
    name: 'Wild Mushroom Risotto',
    description: 'Creamy Arborio rice slow-cooked in a rich vegetable broth with sautéed porcini, shiitake, and oyster mushrooms, finished with parmesan and white wine.',
    price: 21.99,
    category: 'Mains',
    image: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    isVegetarian: true,
    isGlutenFree: true
  },
  {
    _id: 'menu_8',
    name: 'Signature Prime Filet Mignon',
    description: '8oz center-cut USDA Prime beef tenderloin grilled to your liking, basted with rosemary-garlic compound butter, served with rich potato purée and red wine reduction.',
    price: 36.99,
    category: 'Mains',
    image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'
  },
  {
    _id: 'menu_9',
    name: 'Deconstructed Tiramisu',
    description: 'Espresso-dipped ladyfingers, velvety mascarpone sabayon cream, dusted with organic dark cocoa powder and shaved Belgian chocolate flakes.',
    price: 9.49,
    category: 'Desserts',
    image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    isVegetarian: true
  },
  {
    _id: 'menu_10',
    name: 'Molten Chocolate Lava Cake',
    description: 'Warm, dark chocolate cake with an oozing liquid center, served alongside a scoop of Madagascar vanilla bean gelato and fresh raspberries.',
    price: 10.99,
    category: 'Desserts',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    isVegetarian: true
  },
  {
    _id: 'menu_11',
    name: 'Vanilla Bean Crème Brûlée',
    description: 'Rich, custard base infused with organic bourbon vanilla beans, finished with a brittle layer of fire-torched caramelized turbinado sugar.',
    price: 9.99,
    category: 'Desserts',
    image: 'https://images.unsplash.com/photo-1516685018646-549198525c1b?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    isVegetarian: true,
    isGlutenFree: true
  },
  {
    _id: 'menu_12',
    name: 'Wood-Smoked Old Fashioned',
    description: 'Premium Kentucky straight bourbon, Angostura bitters, pure organic maple syrup, stirred with ice and smoked tableside with white oak wood chips.',
    price: 14.99,
    category: 'Beverages',
    image: 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3'
  },
  {
    _id: 'menu_13',
    name: 'Hibiscus Passionfruit Cooler',
    description: 'An iced, refreshing blend of freshly brewed organic hibiscus tea, passionfruit nectar, hand-torn sweet mint leaves, fresh lime juice, and carbonated soda.',
    price: 6.99,
    category: 'Beverages',
    image: 'https://images.unsplash.com/photo-1536935338788-846bb9981813?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    isVegetarian: true,
    isVegan: true,
    isGlutenFree: true
  },
  {
    _id: 'menu_14',
    name: 'Ceremonial Organic Matcha Latte',
    description: 'Whisked premium stone-ground Uji matcha green tea, sweetened with organic wildflower honey, poured over creamy hot or iced barista oat milk.',
    price: 6.49,
    category: 'Beverages',
    image: 'https://images.unsplash.com/photo-1536256263959-770b48d82b0a?w=600&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    isVegetarian: true,
    isGlutenFree: true
  }
];

// Helper to initialize local storage
const initializeDB = () => {
  if (!localStorage.getItem('mongodb_menu')) {
    localStorage.setItem('mongodb_menu', JSON.stringify(INITIAL_MENU));
  }
  if (!localStorage.getItem('mongodb_orders')) {
    localStorage.setItem('mongodb_orders', JSON.stringify([]));
  }
  if (!localStorage.getItem('express_network_logs')) {
    localStorage.setItem('express_network_logs', JSON.stringify([]));
  }
};

initializeDB();

// Database operations
export const db = {
  // Menu Collections
  getMenu: (): MenuItem[] => {
    initializeDB();
    return JSON.parse(localStorage.getItem('mongodb_menu') || '[]');
  },
  saveMenu: (menu: MenuItem[]) => {
    localStorage.setItem('mongodb_menu', JSON.stringify(menu));
  },
  addMenuItem: (item: Omit<MenuItem, '_id'>): MenuItem => {
    const menu = db.getMenu();
    const newItem = { ...item, _id: `menu_${Date.now()}` };
    menu.push(newItem);
    db.saveMenu(menu);
    return newItem;
  },
  updateMenuItem: (id: string, updatedItem: Partial<MenuItem>): MenuItem | null => {
    const menu = db.getMenu();
    const index = menu.findIndex(i => i._id === id);
    if (index === -1) return null;
    menu[index] = { ...menu[index], ...updatedItem } as MenuItem;
    db.saveMenu(menu);
    return menu[index];
  },
  deleteMenuItem: (id: string): boolean => {
    const menu = db.getMenu();
    const filtered = menu.filter(i => i._id !== id);
    if (filtered.length === menu.length) return false;
    db.saveMenu(filtered);
    return true;
  },

  // Orders Collections
  getOrders: (): Order[] => {
    initializeDB();
    return JSON.parse(localStorage.getItem('mongodb_orders') || '[]');
  },
  saveOrders: (orders: Order[]) => {
    localStorage.setItem('mongodb_orders', JSON.stringify(orders));
  },
  addOrder: (orderData: Omit<Order, '_id' | 'status' | 'createdAt'>): Order => {
    const orders = db.getOrders();
    const newOrder: Order = {
      ...orderData,
      _id: `order_${Math.floor(1000 + Math.random() * 9000)}`, // Standard 4-digit order tag
      status: 'Pending',
      createdAt: new Date().toISOString()
    };
    orders.unshift(newOrder); // Add to beginning (newest first)
    db.saveOrders(orders);
    return newOrder;
  },
  updateOrderStatus: (id: string, status: Order['status']): Order | null => {
    const orders = db.getOrders();
    const index = orders.findIndex(o => o._id === id);
    if (index === -1) return null;
    orders[index].status = status;
    db.saveOrders(orders);
    return orders[index];
  },

  // Network logs collections
  getLogs: (): NetworkLog[] => {
    initializeDB();
    return JSON.parse(localStorage.getItem('express_network_logs') || '[]');
  },
  addLog: (log: Omit<NetworkLog, 'id' | 'timestamp'>) => {
    const logs = db.getLogs();
    const newLog: NetworkLog = {
      ...log,
      id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      timestamp: new Date().toISOString()
    };
    logs.unshift(newLog); // Show latest logs first
    if (logs.length > 100) logs.pop(); // Cap at 100 logs
    localStorage.setItem('express_network_logs', JSON.stringify(logs));
    
    // Dispatch custom event to notify React components to re-render logs
    window.dispatchEvent(new CustomEvent('mongodb_log_added', { detail: newLog }));
  },
  clearLogs: () => {
    localStorage.setItem('express_network_logs', JSON.stringify([]));
    window.dispatchEvent(new CustomEvent('mongodb_log_added', { detail: null }));
  },
  resetDatabase: () => {
    localStorage.setItem('mongodb_menu', JSON.stringify(INITIAL_MENU));
    localStorage.setItem('mongodb_orders', JSON.stringify([]));
    localStorage.setItem('express_network_logs', JSON.stringify([]));
    window.dispatchEvent(new CustomEvent('database_reset'));
  }
};

// Override standard Axios request behavior using custom interceptors or a custom adapter!
// This makes sure standard `axios.get`, `axios.post`, `axios.put`, etc. work perfectly.
// Since axios adapter can intercept all requests and return a mock promise:
axios.defaults.adapter = function (config: any) {
  return new Promise((resolve, reject) => {
    const url = config.url || '';
    const method = (config.method || 'GET').toUpperCase();
    const data = config.data ? (typeof config.data === 'string' ? JSON.parse(config.data) : config.data) : undefined;
    
    const startTime = performance.now();
    
    // Set a small simulated server network lag
    setTimeout(() => {
      let status = 404;
      let responseBody: any = { message: 'Not Found' };
      
      // Routing Logic
      try {
        if (url === '/api/menu') {
          if (method === 'GET') {
            status = 200;
            responseBody = db.getMenu();
          } else if (method === 'POST') {
            status = 201;
            responseBody = db.addMenuItem(data);
          }
        } else if (url.startsWith('/api/menu/')) {
          const id = url.split('/').pop();
          if (method === 'PUT' && id) {
            const updated = db.updateMenuItem(id, data);
            if (updated) {
              status = 200;
              responseBody = updated;
            } else {
              status = 404;
              responseBody = { message: `Menu item with ID ${id} not found` };
            }
          } else if (method === 'DELETE' && id) {
            const success = db.deleteMenuItem(id);
            if (success) {
              status = 200;
              responseBody = { message: 'Menu item deleted successfully', id };
            } else {
              status = 404;
              responseBody = { message: `Menu item with ID ${id} not found` };
            }
          }
        } else if (url === '/api/orders') {
          if (method === 'GET') {
            status = 200;
            responseBody = db.getOrders();
          } else if (method === 'POST') {
            if (!data.customerName || (!data.tableNumber && !data.deliveryAddress) || !data.items || data.items.length === 0) {
              status = 400;
              responseBody = { message: 'Bad Request: Missing customer name, items, or table/address.' };
            } else {
              status = 201;
              responseBody = db.addOrder(data);
              
              // Trigger a audio ping event or visual alert on active clients
              window.dispatchEvent(new CustomEvent('new_order_placed', { detail: responseBody }));
            }
          }
        } else if (url.startsWith('/api/orders/')) {
          const parts = url.split('/');
          const id = parts[3]; // /api/orders/:id/status or /api/orders/:id
          const action = parts[4]; // e.g. 'status'
          
          if (id) {
            if (method === 'PUT' && action === 'status') {
              const updated = db.updateOrderStatus(id, data.status);
              if (updated) {
                status = 200;
                responseBody = updated;
                window.dispatchEvent(new CustomEvent('order_updated', { detail: updated }));
              } else {
                status = 404;
                responseBody = { message: `Order with ID ${id} not found` };
              }
            } else if (method === 'GET') {
              const orders = db.getOrders();
              const order = orders.find(o => o._id === id);
              if (order) {
                status = 200;
                responseBody = order;
              } else {
                status = 404;
                responseBody = { message: `Order with ID ${id} not found` };
              }
            }
          }
        } else {
          // Unrecognized endpoint
          status = 404;
          responseBody = { message: `Route not found: ${method} ${url}` };
        }
      } catch (err: any) {
        status = 500;
        responseBody = { message: 'Internal Server Error', error: err.message };
      }
      
      const endTime = performance.now();
      const latency = Math.round(endTime - startTime);
      
      // Log this request to our simulated Express.js HTTP logs
      db.addLog({
        method,
        url,
        requestBody: data,
        status,
        responseBody,
        latency
      });
      
      // Construct Axios response format
      const response = {
        data: responseBody,
        status,
        statusText: status >= 200 && status < 300 ? 'OK' : 'Error',
        headers: { 'content-type': 'application/json' },
        config,
        request: {}
      };
      
      if (status >= 200 && status < 300) {
        resolve(response);
      } else {
        const error = new Error(`Request failed with status code ${status}`) as any;
        error.response = response;
        error.config = config;
        reject(error);
      }
    }, 250); // simulated network latency of 250ms
  });
};
