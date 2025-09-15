import React, {createContext, useContext, useEffect, useState, ReactNode} from 'react';
import {User, authAPI, getStoredToken, storeToken, removeToken} from '../services/api';
import Toast from 'react-native-toast-message';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  userRole: 'student' | 'faculty' | 'hod' | 'admin' | null;
}

interface AuthContextValue extends AuthState {
  login: (loginData: {
    type: 'student' | 'faculty';
    identifier: string;
    password: string;
  }) => Promise<boolean>;
  logout: () => Promise<void>;
  register: (userData: {
    email: string;
    password: string;
    roll_number: string;
    name: string;
    department: string;
    year?: number;
    phone?: string;
  }) => Promise<boolean>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({children}) => {
  const [state, setState] = useState<AuthState>({
    user: null,
    isLoading: true,
    isAuthenticated: false,
    userRole: null,
  });

  // Check for existing token on app start
  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const token = await getStoredToken();
      if (token) {
        // Verify token by getting user profile
        const response = await authAPI.getProfile();
        const user = response.data.user;
        
        setState({
          user,
          isLoading: false,
          isAuthenticated: true,
          userRole: user.role,
        });
      } else {
        setState(prev => ({
          ...prev,
          isLoading: false,
        }));
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      // Token might be expired, remove it
      await removeToken();
      setState(prev => ({
        ...prev,
        isLoading: false,
      }));
    }
  };

  const login = async (loginData: {
    type: 'student' | 'faculty';
    identifier: string;
    password: string;
  }): Promise<boolean> => {
    try {
      setState(prev => ({...prev, isLoading: true}));

      let response;
      if (loginData.type === 'student') {
        response = await authAPI.studentLogin(loginData.identifier, loginData.password);
      } else {
        response = await authAPI.facultyLogin(loginData.identifier, loginData.password);
      }

      const {access_token, user} = response.data;
      
      // Store token
      await storeToken(access_token);
      
      // Update state
      setState({
        user,
        isLoading: false,
        isAuthenticated: true,
        userRole: user.role,
      });

      Toast.show({
        type: 'success',
        text1: 'Login Successful',
        text2: `Welcome back, ${user.name}!`,
      });

      return true;
    } catch (error: any) {
      console.error('Login failed:', error);
      
      setState(prev => ({
        ...prev,
        isLoading: false,
      }));

      const errorMessage = error.response?.data?.error || 'Login failed. Please try again.';
      Toast.show({
        type: 'error',
        text1: 'Login Failed',
        text2: errorMessage,
      });

      return false;
    }
  };

  const register = async (userData: {
    email: string;
    password: string;
    roll_number: string;
    name: string;
    department: string;
    year?: number;
    phone?: string;
  }): Promise<boolean> => {
    try {
      setState(prev => ({...prev, isLoading: true}));

      const response = await authAPI.registerStudent(userData);
      
      setState(prev => ({
        ...prev,
        isLoading: false,
      }));

      Toast.show({
        type: 'success',
        text1: 'Registration Successful',
        text2: 'You can now login with your credentials.',
      });

      return true;
    } catch (error: any) {
      console.error('Registration failed:', error);
      
      setState(prev => ({
        ...prev,
        isLoading: false,
      }));

      const errorMessage = error.response?.data?.error || 'Registration failed. Please try again.';
      Toast.show({
        type: 'error',
        text1: 'Registration Failed',
        text2: errorMessage,
      });

      return false;
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await removeToken();
      
      setState({
        user: null,
        isLoading: false,
        isAuthenticated: false,
        userRole: null,
      });

      Toast.show({
        type: 'info',
        text1: 'Logged Out',
        text2: 'You have been successfully logged out.',
      });
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const refreshUser = async (): Promise<void> => {
    try {
      const response = await authAPI.getProfile();
      const user = response.data.user;
      
      setState(prev => ({
        ...prev,
        user,
        userRole: user.role,
      }));
    } catch (error) {
      console.error('Failed to refresh user:', error);
      // If refresh fails, logout user
      await logout();
    }
  };

  const contextValue: AuthContextValue = {
    ...state,
    login,
    logout,
    register,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};