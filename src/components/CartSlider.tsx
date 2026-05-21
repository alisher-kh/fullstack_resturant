import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Trash2, Plus, Minus, MapPin, Utensils, Clipboard, Loader2, CheckCircle2, ShoppingBag } from 'lucide-react';

export const CartSlider: React.FC = () => {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    cartTotal,
    cartCount,
    updateCartQuantity,
    removeFromCart,
    placeOrder,
    setActiveTab
  } = useApp();

  // Checkout Form States
  const [step, setStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [orderType, setOrderType] = useState<'Table' | 'Delivery'>('Table');
  const [customerName, setCustomerName] = useState('');
  const [tableNumber, setTableNumber] = useState('Table 5');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [notes, setNotes] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<any>(null);

  if (!isCartOpen) return null;

  // Pricing calculations
  const taxAmount = Number((cartTotal * 0.08).toFixed(2));
  const serviceFee = cartTotal > 0 ? 3.99 : 0;
  const grandTotal = Number((cartTotal + taxAmount + serviceFee).toFixed(2));

  // Form validation
  const isFormValid = () => {
    if (!customerName.trim()) return false;
    if (orderType === 'Table' && !tableNumber.trim()) return false;
    if (orderType === 'Delivery' && !deliveryAddress.trim()) return false;
    return true;
  };

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid()) return;

    setIsSubmitting(true);
    const locationInfo = orderType === 'Table' ? tableNumber : deliveryAddress;
    
    // Call Context API which executes the Axios POST /api/orders
    const order = await placeOrder(customerName, orderType, locationInfo, notes);
    
    setIsSubmitting(false);
    if (order) {
      setCreatedOrder(order);
      setStep('success');
    }
  };

  const handleClose = () => {
    setIsCartOpen(false);
    // Reset state after close if it was successful
    if (step === 'success') {
      setStep('cart');
      setCustomerName('');
      setDeliveryAddress('');
      setNotes('');
      setCreatedOrder(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden animate-fadeIn">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-zinc-950/65 backdrop-blur-xs transition-opacity"
        onClick={handleClose}
      />

      <div className="absolute inset-y-0 right-0 flex max-w-full pl-10">
        <div className="w-screen max-w-md transform bg-white dark:bg-zinc-950 shadow-2xl transition-all flex flex-col h-full border-l border-zinc-150 dark:border-zinc-800">
          
          {/* Slider Header */}
          <div className="flex items-center justify-between border-b border-zinc-150 dark:border-zinc-800 px-6 py-5">
            <h2 className="text-lg font-bold text-zinc-950 dark:text-white flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-amber-600 dark:text-amber-500" />
              {step === 'cart' && 'Your Culinary Basket'}
              {step === 'checkout' && 'Finalize Gourmet Order'}
              {step === 'success' && 'Order Authenticated'}
            </h2>
            <button
              onClick={handleClose}
              className="rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-950 transition-colors dark:hover:bg-zinc-900 dark:hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Slider Body */}
          <div className="flex-1 overflow-y-auto px-6 py-4 scrollbar-thin">
            
            {/* Step 1: Cart Items Review */}
            {step === 'cart' && (
              <>
                {cart.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-80 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 dark:bg-amber-950/20 text-amber-600 mb-4">
                      <ShoppingBag className="h-8 w-8" />
                    </div>
                    <h3 className="font-bold text-zinc-900 dark:text-white">Your basket is empty</h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 max-w-xs">
                      Explore our menu and select prepared food creations to add them here.
                    </p>
                    <button
                      onClick={() => { setIsCartOpen(false); setActiveTab('menu'); }}
                      className="mt-6 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-zinc-800 transition-all dark:bg-amber-600 dark:hover:bg-amber-500"
                    >
                      Browse Exquisite Menu
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Selected Culinary Items</p>
                    <div className="divide-y divide-zinc-150 dark:divide-zinc-800">
                      {cart.map((item) => (
                        <div key={item.menuItem._id} className="flex gap-4 py-4.5 group">
                          <img
                            src={item.menuItem.image}
                            alt={item.menuItem.name}
                            className="h-14 w-14 rounded-xl object-cover border border-zinc-150 dark:border-zinc-850"
                          />
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-bold text-zinc-900 dark:text-white truncate group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
                              {item.menuItem.name}
                            </h4>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                              {item.menuItem.category}
                            </p>
                            <span className="text-sm font-black text-zinc-900 dark:text-amber-400 block mt-1.5">
                              ${item.menuItem.price.toFixed(2)}
                            </span>
                          </div>
                          
                          {/* Item Quantity Controller / Trash */}
                          <div className="flex flex-col items-end justify-between">
                            <button
                              onClick={() => removeFromCart(item.menuItem._id)}
                              className="text-zinc-400 hover:text-rose-500 rounded-lg p-1 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                              title="Remove item"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                            
                            <div className="flex items-center gap-2 rounded-lg bg-zinc-100 p-0.5 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 mt-2">
                              <button
                                onClick={() => updateCartQuantity(item.menuItem._id, item.quantity - 1)}
                                className="h-6 w-6 rounded-md flex items-center justify-center text-zinc-500 hover:text-zinc-900 hover:bg-white dark:hover:bg-zinc-800 dark:hover:text-white"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="text-xs font-bold text-zinc-900 dark:text-white px-1">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateCartQuantity(item.menuItem._id, item.quantity + 1)}
                                className="h-6 w-6 rounded-md flex items-center justify-center text-zinc-500 hover:text-zinc-900 hover:bg-white dark:hover:bg-zinc-800 dark:hover:text-white"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Step 2: Checkout Form */}
            {step === 'checkout' && (
              <form onSubmit={handleCheckoutSubmit} className="space-y-6">
                
                {/* Order Type Toggle Selector */}
                <div>
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2 block">Service Type</label>
                  <div className="grid grid-cols-2 gap-2 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                    <button
                      type="button"
                      onClick={() => setOrderType('Table')}
                      className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold transition-all ${
                        orderType === 'Table'
                          ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-white'
                          : 'text-zinc-500 hover:text-zinc-850 dark:hover:text-zinc-200'
                      }`}
                    >
                      <Utensils className="h-3.5 w-3.5" />
                      Table Service
                    </button>
                    <button
                      type="button"
                      onClick={() => setOrderType('Delivery')}
                      className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold transition-all ${
                        orderType === 'Delivery'
                          ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-white'
                          : 'text-zinc-500 hover:text-zinc-850 dark:hover:text-zinc-200'
                      }`}
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      Home Delivery
                    </button>
                  </div>
                </div>

                {/* Customer Name */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 block">Your Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Alexander Hamilton"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 py-2.5 px-3.5 text-sm outline-hidden transition-all focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/15 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:focus:bg-zinc-950"
                  />
                </div>

                {/* Conditional Field: Table Number */}
                {orderType === 'Table' && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 block">Select Table Number</label>
                    <select
                      value={tableNumber}
                      onChange={(e) => setTableNumber(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 py-2.5 px-3.5 text-sm outline-hidden transition-all focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/15 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:focus:bg-zinc-950"
                    >
                      <option value="Table 1">Table 1 (Window Side)</option>
                      <option value="Table 2">Table 2 (Patio Lounge)</option>
                      <option value="Table 3">Table 3 (Cozy Booth)</option>
                      <option value="Table 4">Table 4 (Bar Lounge)</option>
                      <option value="Table 5">Table 5 (Main Room)</option>
                      <option value="Table 6">Table 6 (Private Suite)</option>
                    </select>
                  </div>
                )}

                {/* Conditional Field: Address */}
                {orderType === 'Delivery' && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 block">Delivery Address</label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Enter full physical address and gate codes..."
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 py-2.5 px-3.5 text-sm outline-hidden transition-all focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/15 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:focus:bg-zinc-950"
                    />
                  </div>
                )}

                {/* Special Culinary Instructions */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 block flex items-center gap-1">
                    <Clipboard className="h-3.5 w-3.5 text-zinc-450" /> Special Requests (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Allergies, dressings on the side, extra spicy..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50/50 py-2.5 px-3.5 text-sm outline-hidden transition-all focus:border-amber-500 focus:bg-white focus:ring-4 focus:ring-amber-500/15 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white dark:focus:bg-zinc-950"
                  />
                </div>

                {/* Brief disclaimer of mock system */}
                <div className="rounded-xl bg-amber-50 border border-amber-100 p-3.5 dark:bg-amber-950/20 dark:border-amber-900/30">
                  <p className="text-[11px] font-medium leading-relaxed text-amber-800 dark:text-amber-400">
                    💡 This app is running a live in-browser Node & MongoDB simulated cluster. Placing this order will trigger a real <code>POST /api/orders</code> call, logged live in the Server Monitor terminal!
                  </p>
                </div>

                {/* Back / Submit buttons */}
                <div className="flex gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setStep('cart')}
                    className="flex-1 rounded-xl border border-zinc-200 py-3 text-center text-sm font-bold text-zinc-700 hover:bg-zinc-50 transition-colors dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
                  >
                    Back to Basket
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting || !isFormValid()}
                    className="flex-[2] flex items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-center text-sm font-black text-white hover:bg-emerald-500 shadow-sm hover:shadow-md transition-all active:scale-98 disabled:opacity-50 disabled:pointer-events-none"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Writing to DB...
                      </>
                    ) : (
                      'Dispatch Order'
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* Step 3: Success Screen */}
            {step === 'success' && createdOrder && (
              <div className="flex flex-col items-center justify-center h-full text-center py-8 space-y-5 animate-scaleIn">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 text-emerald-500">
                  <CheckCircle2 className="h-10 w-10 animate-bounce" />
                </div>
                
                <div className="space-y-2">
                  <h3 className="text-xl font-black text-zinc-900 dark:text-white">Gourmet Order Authenticated!</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Your request was successfully saved in MongoDB via <code>POST /api/orders</code>.
                  </p>
                </div>

                <div className="w-full bg-zinc-50 dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-150 dark:border-zinc-800 space-y-3.5 text-left">
                  <div className="flex justify-between items-center pb-2.5 border-b border-zinc-200 dark:border-zinc-800">
                    <span className="text-xs font-bold text-zinc-400">ORDER TAG</span>
                    <span className="text-sm font-black text-amber-600 dark:text-amber-500 uppercase">#{createdOrder._id?.split('_')[1] || createdOrder._id}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-zinc-500 dark:text-zinc-400">Customer:</span>
                    <span className="font-bold text-zinc-900 dark:text-white">{createdOrder.customerName}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-zinc-500 dark:text-zinc-400">Destination:</span>
                    <span className="font-bold text-zinc-900 dark:text-white">
                      {createdOrder.orderType === 'Table' ? createdOrder.tableNumber : 'Delivery'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-zinc-500 dark:text-zinc-400">Amount Processed:</span>
                    <span className="font-extrabold text-zinc-950 dark:text-amber-400">${createdOrder.totalPrice.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-zinc-500 dark:text-zinc-400">Status:</span>
                    <span className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 font-bold text-amber-700 dark:bg-amber-950/40 dark:text-amber-400">
                      {createdOrder.status}
                    </span>
                  </div>
                </div>

                <div className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed bg-zinc-50 dark:bg-zinc-900 p-3 rounded-xl border border-zinc-150 dark:border-zinc-800">
                  🔊 <strong>Kitchen Alerted!</strong> A synthetic tone was sent to the kitchen computer. You can switch to the Kitchen Dashboard to view, accept, and prepare this live order!
                </div>

                <div className="flex gap-2 w-full pt-4">
                  <button
                    onClick={() => { handleClose(); setActiveTab('admin'); }}
                    className="flex-1 rounded-xl bg-zinc-900 py-3 text-center text-sm font-bold text-white hover:bg-zinc-850 dark:bg-amber-600 dark:hover:bg-amber-500"
                  >
                    View in Kitchen
                  </button>
                  <button
                    onClick={() => setStep('cart')}
                    className="flex-1 rounded-xl border border-zinc-200 py-3 text-center text-sm font-bold text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
                  >
                    Order More Food
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* Slider Footer: Display total summary if in review or form step */}
          {step !== 'success' && cart.length > 0 && (
            <div className="border-t border-zinc-150 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-950/50 px-6 py-5 space-y-4">
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between font-medium text-zinc-500 dark:text-zinc-400">
                  <span>Subtotal:</span>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">${cartTotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-medium text-zinc-500 dark:text-zinc-400">
                  <span>State Tax (8%):</span>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">${taxAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-medium text-zinc-500 dark:text-zinc-400">
                  <span>{orderType === 'Table' ? 'Service Charge' : 'Delivery Fee'}:</span>
                  <span className="font-semibold text-zinc-800 dark:text-zinc-200">${serviceFee.toFixed(2)}</span>
                </div>
                <div className="h-[1px] bg-zinc-200 dark:bg-zinc-800 my-2" />
                <div className="flex justify-between text-sm font-black text-zinc-950 dark:text-white">
                  <span>Final Total:</span>
                  <span className="text-lg text-amber-600 dark:text-amber-400">${grandTotal.toFixed(2)}</span>
                </div>
              </div>

              {step === 'cart' && (
                <button
                  onClick={() => setStep('checkout')}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-950 py-3.5 text-sm font-black text-white hover:bg-zinc-850 dark:bg-amber-600 dark:hover:bg-amber-500 shadow-sm transition-all"
                >
                  Proceed to Checkout ({cartCount} items)
                </button>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
};
