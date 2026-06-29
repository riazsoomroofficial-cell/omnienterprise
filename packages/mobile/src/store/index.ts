import { configureStore, createSlice, PayloadAction } from '@reduxjs/toolkit';

interface CartItem {
  productId: string;
  productCode: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

interface POSState {
  cart: CartItem[];
  isOnline: boolean;
  lastSyncTime: string | null;
  pendingSyncCount: number;
}

const initialState: POSState = {
  cart: [],
  isOnline: true,
  lastSyncTime: null,
  pendingSyncCount: 0,
};

const posSlice = createSlice({
  name: 'pos',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<CartItem>) => {
      const existing = state.cart.find(item => item.productId === action.payload.productId);
      if (existing) {
        existing.quantity += action.payload.quantity;
        existing.lineTotal = existing.unitPrice * existing.quantity;
      } else {
        state.cart.push(action.payload);
      }
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.cart = state.cart.filter(item => item.productId !== action.payload);
    },
    updateQuantity: (state, action: PayloadAction<{ productId: string; quantity: number }>) => {
      const item = state.cart.find(i => i.productId === action.payload.productId);
      if (item) {
        item.quantity = action.payload.quantity;
        item.lineTotal = item.unitPrice * item.quantity;
      }
    },
    clearCart: (state) => {
      state.cart = [];
    },
    setOnlineStatus: (state, action: PayloadAction<boolean>) => {
      state.isOnline = action.payload;
    },
    setLastSync: (state, action: PayloadAction<string>) => {
      state.lastSyncTime = action.payload;
    },
    setPendingSyncCount: (state, action: PayloadAction<number>) => {
      state.pendingSyncCount = action.payload;
    },
  },
});

export const { 
  addToCart, removeFromCart, updateQuantity, clearCart,
  setOnlineStatus, setLastSync, setPendingSyncCount,
} = posSlice.actions;

export const store = configureStore({
  reducer: {
    pos: posSlice.reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;