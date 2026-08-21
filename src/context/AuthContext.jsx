import React, { createContext, useContext, useState, useEffect } from 'react';
import { initialUsers } from '../data/seedData';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('sl_current_user');
    return saved ? JSON.parse(saved) : initialUsers[0]; // Default to Owner for initial demo
  });

  const [usersList, setUsersList] = useState(() => {
    const saved = localStorage.getItem('sl_users_list');
    return saved ? JSON.parse(saved) : initialUsers;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem('sl_current_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('sl_current_user');
    }
  }, [user]);

  const login = (email, password) => {
    const found = usersList.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (found) {
      setUser(found);
      return { success: true, user: found };
    }
    return { success: false, message: 'Invalid credentials. Try owner@storeledger.com' };
  };

  const logout = () => {
    setUser(null);
  };

  const switchRoleDemo = (roleName) => {
    const target = usersList.find(u => u.role === roleName) || {
      id: `usr_${Date.now()}`,
      name: `Demo ${roleName}`,
      email: `${roleName.toLowerCase()}@storeledger.com`,
      role: roleName
    };
    setUser(target);
  };

  // Role Permissions Logic
  const canAccess = (feature) => {
    if (!user) return false;
    const role = user.role;

    if (role === 'Owner') return true; // Owner has full access to everything

    if (role === 'Manager') {
      // Manager can do everything except global owner security settings & audit log wiping
      const restricted = ['SETTINGS_RESET', 'DELETE_USER', 'EXPORT_AUDIT_KEYS'];
      return !restricted.includes(feature);
    }

    if (role === 'Staff') {
      // Staff can access POS Billing, Product Search, Customer Search, Today's Sales
      const allowed = ['POS_BILLING', 'PRODUCT_VIEW', 'CUSTOMER_VIEW', 'TODAY_SALES', 'QUICK_COLLECTION'];
      return allowed.includes(feature);
    }

    return false;
  };

  return (
    <AuthContext.Provider value={{
      user,
      setUser,
      usersList,
      login,
      logout,
      switchRoleDemo,
      canAccess,
      isOwner: user?.role === 'Owner',
      isManager: user?.role === 'Manager',
      isStaff: user?.role === 'Staff'
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
