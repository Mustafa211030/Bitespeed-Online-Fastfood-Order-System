import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    darkMode: true,
    quickViewItem: null,
    authModal: null, // 'login' | 'register'
    mobileMenuOpen: false,
  },
  reducers: {
    toggleDarkMode: (state) => {
      state.darkMode = !state.darkMode;
      document.documentElement.classList.toggle('dark', state.darkMode);
    },
    setQuickViewItem: (state, { payload }) => { state.quickViewItem = payload; },
    setAuthModal: (state, { payload }) => { state.authModal = payload; },
    toggleMobileMenu: (state) => { state.mobileMenuOpen = !state.mobileMenuOpen; },
    closeMobileMenu: (state) => { state.mobileMenuOpen = false; },
  },
});

export const { toggleDarkMode, setQuickViewItem, setAuthModal, toggleMobileMenu, closeMobileMenu } = uiSlice.actions;
export default uiSlice.reducer;
