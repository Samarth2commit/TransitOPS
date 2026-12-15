import { createContext, useContext } from 'react';

export const AuthContext = createContext(null);
export const FleetContext = createContext(null);
export const useAuth = () => useContext(AuthContext);
export const useFleet = () => useContext(FleetContext);
