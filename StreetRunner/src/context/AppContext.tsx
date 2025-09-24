import React, { createContext, useContext, useReducer, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, Group, StreetOwnership, BoostedRoad } from '../types';

interface AppState {
  user: User | null;
  currentGroup: Group | null;
  ownedStreets: StreetOwnership[];
  boostedRoads: BoostedRoad[];
  isLoading: boolean;
  isAuthenticated: boolean;
}

type AppAction =
  | { type: 'SET_USER'; payload: User }
  | { type: 'SET_GROUP'; payload: Group }
  | { type: 'UPDATE_OWNED_STREETS'; payload: StreetOwnership[] }
  | { type: 'SET_BOOSTED_ROADS'; payload: BoostedRoad[] }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'LOGOUT' }
  | { type: 'UPDATE_POINTS'; payload: number };

const initialState: AppState = {
  user: null,
  currentGroup: null,
  ownedStreets: [],
  boostedRoads: [],
  isLoading: true,
  isAuthenticated: false,
};

const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
      };
    case 'SET_GROUP':
      return {
        ...state,
        currentGroup: action.payload,
      };
    case 'UPDATE_OWNED_STREETS':
      return {
        ...state,
        ownedStreets: action.payload,
      };
    case 'SET_BOOSTED_ROADS':
      return {
        ...state,
        boostedRoads: action.payload,
      };
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };
    case 'UPDATE_POINTS':
      return {
        ...state,
        user: state.user ? { ...state.user, totalPoints: action.payload } : null,
      };
    case 'LOGOUT':
      return {
        ...initialState,
        isLoading: false,
      };
    default:
      return state;
  }
};

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        const user = JSON.parse(userData);
        dispatch({ type: 'SET_USER', payload: user });
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const saveUserData = async (user: User) => {
    try {
      await AsyncStorage.setItem('user', JSON.stringify(user));
    } catch (error) {
      console.error('Error saving user data:', error);
    }
  };

  useEffect(() => {
    if (state.user) {
      saveUserData(state.user);
    }
  }, [state.user]);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};