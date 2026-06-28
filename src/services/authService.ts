export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'guest' | 'concierge';
  avatar: string;
  vipStatus?: boolean;
}

interface StoredCustomer extends User {
  password: string;
  phone?: string;
}

const SESSION_KEY = 'snp_current_user';
const CUSTOMERS_KEY = 'snp_registered_customers';

const ADMIN_EMAIL = 'adminsrinirvana@gmail.com';
const ADMIN_PASSWORD = 'admin@123';

function getCustomers(): StoredCustomer[] {
  try {
    return JSON.parse(localStorage.getItem(CUSTOMERS_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveCustomers(customers: StoredCustomer[]) {
  localStorage.setItem(CUSTOMERS_KEY, JSON.stringify(customers));
}

export const authService = {
  registerCustomer(payload: { name: string; email: string; password: string; phone?: string }): User {
    const customers = getCustomers();
    const exists = customers.some(c => c.email.toLowerCase() === payload.email.toLowerCase());
    if (exists) throw new Error('This email is already registered. Please login instead.');

    const customer: StoredCustomer = {
      id: `guest-${Date.now()}`,
      name: payload.name,
      email: payload.email,
      password: payload.password,
      phone: payload.phone,
      role: 'guest',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      vipStatus: false
    };

    saveCustomers([customer, ...customers]);
    const { password: _password, ...safeUser } = customer;
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    return safeUser;
  },

  loginCustomer(email: string, password: string): User {
    const customer = getCustomers().find(c => c.email.toLowerCase() === email.toLowerCase() && c.password === password);
    if (!customer) throw new Error('Invalid customer email or password. Register first if you do not have an account.');
    const { password: _password, ...safeUser } = customer;
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));
    return safeUser;
  },

  loginAdmin(email: string, password: string): User {
    if (email.toLowerCase() !== ADMIN_EMAIL || password !== ADMIN_PASSWORD) {
      throw new Error('Invalid admin credentials.');
    }

    const admin: User = {
      id: 'admin-sri-nirvana',
      name: 'Sri Nirvana Admin',
      email: ADMIN_EMAIL,
      role: 'admin',
      avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=300&q=80',
      vipStatus: true
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(admin));
    return admin;
  },

  loginWithGoogle(): User {
    const demoUser: User = {
      id: 'guest-google-demo',
      name: 'Demo Guest',
      email: 'demo@srinirvanaplaza.com',
      role: 'guest',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      vipStatus: false
    };
    localStorage.setItem(SESSION_KEY, JSON.stringify(demoUser));
    return demoUser;
  },

  getCurrentUser(): User | null {
    const stored = localStorage.getItem(SESSION_KEY);
    if (stored) return JSON.parse(stored);
    return null;
  },

  logout(): void {
    localStorage.removeItem(SESSION_KEY);
  }
};