import React, { useState, useRef } from 'react';
import { Doughnut, Bar, Pie, Line } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement } from 'chart.js';
import html2pdf from 'html2pdf.js';

// Register Chart.js components
ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement);

// Material database
const materialDatabase = {
  puf: {
    name: 'Polyurethane Foam (PUF)',
    values: { 25: 0.16, 50: 0.08, 75: 0.055, 100: 0.04, 125: 0.032, 150: 0.027, 200: 0.02 }
  },
  polystyrene: {
    name: 'Polystyrene Foam',
    values: { 25: 0.20, 50: 0.10, 75: 0.07, 100: 0.05, 125: 0.04, 150: 0.035, 175: 0.025 }
  },
  pir: {
    name: 'PIR (Polyisocyanurate)',
    values: { 25: 0.16, 50: 0.08, 75: 0.053, 100: 0.04, 125: 0.032, 150: 0.027, 200: 0.02 }
  },
  glassfiber: {
    name: 'Glass Fiber Batts',
    values: { 25: 0.33, 65: 0.15, 90: 0.10, 150: 0.07 }
  },
  cork: {
    name: 'Cork Board',
    values: { 25: 0.30, 50: 0.18, 75: 0.10, 150: 0.06, 250: 0.01 }
  }
};

// Product database (expanded with ASHRAE reference data)
const productDatabase = {
  // VEGETABLES
  'artichokes-globe': { name: 'Artichokes, Globe', storageTemp: 32, specificHeatAbove: 0.87, specificHeatBelow: 0.45 },
  'artichokes-jerusalem': { name: 'Artichokes, Jerusalem', storageTemp: 32, specificHeatAbove: 0.83, specificHeatBelow: 0.44 },
  'asparagus': { name: 'Asparagus', storageTemp: 34, specificHeatAbove: 0.94, specificHeatBelow: 0.48 },
  'beans-snap-green': { name: 'Beans, Snap or Green', storageTemp: 42, specificHeatAbove: 0.91, specificHeatBelow: 0.47 },
  'beans-lima': { name: 'Beans, Lima', storageTemp: 38, specificHeatAbove: 0.73, specificHeatBelow: 0.40 },
  'beans-dried': { name: 'Beans, Dried', storageTemp: 50, specificHeatAbove: 0.32, specificHeatBelow: 0.23 },
  'beets-roots': { name: 'Beets, Roots', storageTemp: 32, specificHeatAbove: 0.90, specificHeatBelow: 0.46 },
  'beets-bunch': { name: 'Beets, Bunch', storageTemp: 32, specificHeatAbove: null, specificHeatBelow: null },
  'broccoli': { name: 'Broccoli', storageTemp: 32, specificHeatAbove: 0.92, specificHeatBelow: 0.47 },
  'brussels-sprouts': { name: 'Brussels Sprouts', storageTemp: 32, specificHeatAbove: 0.88, specificHeatBelow: 0.46 },
  'cabbage-late': { name: 'Cabbage, Late', storageTemp: 32, specificHeatAbove: 0.94, specificHeatBelow: 0.47 },
  'carrots-immature': { name: 'Carrots, Topped (Immature)', storageTemp: 32, specificHeatAbove: 0.90, specificHeatBelow: 0.46 },
  'carrots-mature': { name: 'Carrots, Topped (Mature)', storageTemp: 32, specificHeatAbove: 0.90, specificHeatBelow: 0.46 },
  'cauliflower': { name: 'Cauliflower', storageTemp: 32, specificHeatAbove: 0.93, specificHeatBelow: 0.47 },
  'celeriac': { name: 'Celeriac', storageTemp: 32, specificHeatAbove: 0.91, specificHeatBelow: 0.46 },
  'celery': { name: 'Celery', storageTemp: 32, specificHeatAbove: 0.95, specificHeatBelow: 0.48 },
  'collards': { name: 'Collards', storageTemp: 32, specificHeatAbove: 0.90, specificHeatBelow: 0.46 },
  'corn-sweet': { name: 'Corn, Sweet', storageTemp: 32, specificHeatAbove: 0.79, specificHeatBelow: 0.42 },
  'cucumbers': { name: 'Cucumbers', storageTemp: 52, specificHeatAbove: 0.97, specificHeatBelow: 0.49 },
  'eggplant': { name: 'Eggplant', storageTemp: 50, specificHeatAbove: 0.94, specificHeatBelow: 0.48 },
  'endive-escarole': { name: 'Endive (Escarole)', storageTemp: 32, specificHeatAbove: 0.94, specificHeatBelow: 0.48 },
  'garlic-dry': { name: 'Garlic, Dry', storageTemp: 32, specificHeatAbove: 0.69, specificHeatBelow: 0.40 },
  'greens-leafy': { name: 'Greens, Leafy', storageTemp: 32, specificHeatAbove: 0.94, specificHeatBelow: 0.48 },
  'horseradish': { name: 'Horseradish', storageTemp: 31, specificHeatAbove: 0.78, specificHeatBelow: 0.42 },
  'kale': { name: 'Kale', storageTemp: 32, specificHeatAbove: 0.89, specificHeatBelow: 0.46 },
  'kohlrabi': { name: 'Kohlrabi', storageTemp: 32, specificHeatAbove: 0.92, specificHeatBelow: 0.47 },
  'leeks-green': { name: 'Leeks, Green', storageTemp: 32, specificHeatAbove: 0.88, specificHeatBelow: 0.46 },
  'lettuce-head': { name: 'Lettuce, Head', storageTemp: 33, specificHeatAbove: 0.96, specificHeatBelow: 0.48 },
  'mushrooms': { name: 'Mushrooms', storageTemp: 32, specificHeatAbove: 0.93, specificHeatBelow: 0.47 },
  'okra': { name: 'Okra', storageTemp: 50, specificHeatAbove: 0.92, specificHeatBelow: 0.46 },
  'onions-green': { name: 'Onions, Green', storageTemp: 32, specificHeatAbove: 0.91, specificHeatBelow: 0.47 },
  'onions-dry-sets': { name: 'Onions, Dry & Sets', storageTemp: 32, specificHeatAbove: 0.90, specificHeatBelow: 0.46 },
  'parsley': { name: 'Parsley', storageTemp: 32, specificHeatAbove: 0.88, specificHeatBelow: 0.45 },
  'parsnips': { name: 'Parsnips', storageTemp: 32, specificHeatAbove: 0.84, specificHeatBelow: 0.44 },
  'peas-green': { name: 'Peas, Green', storageTemp: 32, specificHeatAbove: 0.79, specificHeatBelow: 0.42 },
  'peas-dried': { name: 'Peas, Dried', storageTemp: 50, specificHeatAbove: 0.30, specificHeatBelow: 0.24 },
  'peppers-dried': { name: 'Peppers, Dried', storageTemp: 41, specificHeatAbove: 0.30, specificHeatBelow: 0.24 },
  'peppers-sweet': { name: 'Peppers, Sweet', storageTemp: 48, specificHeatAbove: 0.94, specificHeatBelow: 0.47 },
  'potatoes-early': { name: 'Potatoes, Early', storageTemp: 52, specificHeatAbove: 0.85, specificHeatBelow: 0.44 },
  'potatoes-main-crop': { name: 'Potatoes, Main Crop', storageTemp: 44, specificHeatAbove: 0.82, specificHeatBelow: 0.43 },
  'potatoes-sweet': { name: 'Potatoes, Sweet', storageTemp: 58, specificHeatAbove: 0.76, specificHeatBelow: 0.41 },
  'pumpkins': { name: 'Pumpkins', storageTemp: 52, specificHeatAbove: 0.92, specificHeatBelow: 0.47 },
  'radishes-spring': { name: 'Radishes, Spring', storageTemp: 32, specificHeatAbove: 0.95, specificHeatBelow: 0.48 },
  'radishes-winter': { name: 'Radishes, Winter', storageTemp: 32, specificHeatAbove: 0.95, specificHeatBelow: 0.48 },
  'rhubarb': { name: 'Rhubarb', storageTemp: 32, specificHeatAbove: 0.95, specificHeatBelow: 0.48 },
  'rutabagas': { name: 'Rutabagas', storageTemp: 32, specificHeatAbove: 0.91, specificHeatBelow: 0.47 },
  'salsify': { name: 'Salsify', storageTemp: 32, specificHeatAbove: 0.83, specificHeatBelow: 0.44 },
  'seed-vegetable': { name: 'Seed, Vegetable', storageTemp: 41, specificHeatAbove: 0.29, specificHeatBelow: 0.23 },
  'spinach': { name: 'Spinach', storageTemp: 32, specificHeatAbove: 0.94, specificHeatBelow: 0.48 },
  'squash-summer': { name: 'Squash, Summer', storageTemp: 83, specificHeatAbove: 0.94, specificHeatBelow: 0.48 },

  // FRUITS & MELONS
  'apples': { name: 'Apples', storageTemp: '30–40°F', specificHeatAbove: 0.87, specificHeatBelow: 0.45 },
  'apples-dried': { name: 'Apples, Dried', storageTemp: '32–41°F', specificHeatAbove: 0.42, specificHeatBelow: 0.27 },
  'apricots': { name: 'Apricots', storageTemp: '32°F', specificHeatAbove: 0.88, specificHeatBelow: 0.46 },
  'avocados': { name: 'Avocados', storageTemp: '40–55°F', specificHeatAbove: 0.72, specificHeatBelow: 0.40 },
  'bananas': { name: 'Bananas', storageTemp: '85–95°F', specificHeatAbove: 0.80, specificHeatBelow: 0.42 },
  'blackberries': { name: 'Blackberries', storageTemp: '31–32°F', specificHeatAbove: 0.88, specificHeatBelow: 0.46 },
  'blueberries': { name: 'Blueberries', storageTemp: '31–32°F', specificHeatAbove: 0.86, specificHeatBelow: 0.45 },
  'cantaloupes': { name: 'Cantaloupes', storageTemp: '36–40°F', specificHeatAbove: 0.93, specificHeatBelow: 0.48 },
  'cherries-sour': { name: 'Cherries, Sour', storageTemp: '31–32°F', specificHeatAbove: 0.87, specificHeatBelow: 0.45 },
  'cherries-sweet': { name: 'Cherries, Sweet', storageTemp: '30–31°F', specificHeatAbove: 0.84, specificHeatBelow: 0.44 },
  'casaba-melons': { name: 'Casaba Melons', storageTemp: '45–50°F', specificHeatAbove: 0.94, specificHeatBelow: 0.48 },
  'cranberries': { name: 'Cranberries', storageTemp: '36–40°F', specificHeatAbove: 0.90, specificHeatBelow: 0.46 },
  'currants': { name: 'Currants', storageTemp: '31–32°F', specificHeatAbove: 0.88, specificHeatBelow: 0.45 },
  'dates-cured': { name: 'Dates, Cured', storageTemp: '0–32°F', specificHeatAbove: 0.36, specificHeatBelow: 0.26 },
  'dewberries': { name: 'Dewberries', storageTemp: '31–32°F', specificHeatAbove: 0.88, specificHeatBelow: 0.45 },
  'figs-dried': { name: 'Figs, Dried', storageTemp: '32–40°F', specificHeatAbove: 0.39, specificHeatBelow: 0.27 },
  'figs-fresh': { name: 'Figs, Fresh', storageTemp: '31–32°F', specificHeatAbove: 0.82, specificHeatBelow: 0.43 },
  'gooseberries': { name: 'Gooseberries', storageTemp: '31–32°F', specificHeatAbove: 0.90, specificHeatBelow: 0.46 },
  'grapefruit': { name: 'Grapefruit', storageTemp: '50–60°F', specificHeatAbove: 0.90, specificHeatBelow: 0.46 },
  'grapes-american': { name: 'Grapes, American', storageTemp: '31–32°F', specificHeatAbove: 0.86, specificHeatBelow: 0.45 },
  'grapes-vinifera': { name: 'Grapes, Vinifera', storageTemp: '31°F', specificHeatAbove: 0.86, specificHeatBelow: 0.45 },
  'guavas': { name: 'Guavas', storageTemp: '41–50°F', specificHeatAbove: 0.86, specificHeatBelow: 0.45 },
  'honeydew-melons': { name: 'Honeydew Melons', storageTemp: '45–50°F', specificHeatAbove: 0.94, specificHeatBelow: 0.48 },
  'lemons': { name: 'Lemons', storageTemp: '32–50°F', specificHeatAbove: 0.91, specificHeatBelow: 0.46 },
  'limes': { name: 'Limes', storageTemp: '48–50°F', specificHeatAbove: 0.89, specificHeatBelow: 0.46 },
  'mangoes': { name: 'Mangoes', storageTemp: '55°F', specificHeatAbove: 0.85, specificHeatBelow: 0.44 },
  'nectarines': { name: 'Nectarines', storageTemp: '31–32°F', specificHeatAbove: 0.86, specificHeatBelow: 0.44 },
  'olives-fresh': { name: 'Olives, Fresh', storageTemp: '41–50°F', specificHeatAbove: 0.80, specificHeatBelow: 0.42 },
  'oranges': { name: 'Oranges', storageTemp: '32–48°F', specificHeatAbove: 0.90, specificHeatBelow: 0.46 },
  'papayas': { name: 'Papayas', storageTemp: '45°F', specificHeatAbove: 0.82, specificHeatBelow: 0.47 },
  'peaches': { name: 'Peaches', storageTemp: '31–32°F', specificHeatAbove: 0.91, specificHeatBelow: 0.46 },
  'peaches-dried': { name: 'Peaches, Dried', storageTemp: '32–41°F', specificHeatAbove: 0.43, specificHeatBelow: 0.28 },
  'pears': { name: 'Pears', storageTemp: '29–31°F', specificHeatAbove: 0.86, specificHeatBelow: 0.45 },
  'persian-melons': { name: 'Persian Melons', storageTemp: '45–50°F', specificHeatAbove: 0.94, specificHeatBelow: 0.48 },
  'persimmons': { name: 'Persimmons', storageTemp: '30°F', specificHeatAbove: 0.84, specificHeatBelow: 0.48 },
  'pineapples-ripe': { name: 'Pineapples, Ripe', storageTemp: '45°F', specificHeatAbove: 0.88, specificHeatBelow: 0.45 },
  'plums': { name: 'Plums', storageTemp: '31–32°F', specificHeatAbove: 0.88, specificHeatBelow: 0.45 },
  'pomegranates': { name: 'Pomegranates', storageTemp: '41°F', specificHeatAbove: 0.86, specificHeatBelow: 0.44 },
  'prunes-fresh': { name: 'Prunes, Fresh', storageTemp: '31–32°F', specificHeatAbove: 0.88, specificHeatBelow: 0.45 },
  'prunes-dried': { name: 'Prunes, Dried', storageTemp: '32–41°F', specificHeatAbove: 0.46, specificHeatBelow: 0.28 },
  'quinces': { name: 'Quinces', storageTemp: '31–32°F', specificHeatAbove: 0.88, specificHeatBelow: 0.45 },
  'raisins': { name: 'Raisins', storageTemp: '-10–0°F', specificHeatAbove: 0.38, specificHeatBelow: 0.25 },
  'raspberries-black': { name: 'Raspberries (Black)', storageTemp: '31–32°F', specificHeatAbove: 0.84, specificHeatBelow: 0.44 },
  'raspberries-red': { name: 'Raspberries (Red)', storageTemp: '31–32°F', specificHeatAbove: 0.87, specificHeatBelow: 0.45 },
  'strawberries': { name: 'Strawberries', storageTemp: '31–32°F', specificHeatAbove: 0.92, specificHeatBelow: 0.47 },
  'tangerines': { name: 'Tangerines', storageTemp: '32–48°F', specificHeatAbove: 0.90, specificHeatBelow: 0.46 },
  'watermelons': { name: 'Watermelons', storageTemp: '50–55°F', specificHeatAbove: 0.97, specificHeatBelow: 0.48 },
  // SEAFOOD (Fish)
  'haddock': { name: 'Haddock, Cod, Perch', storageTemp: '31–34°F', specificHeatAbove: 0.85, specificHeatBelow: 0.44 },
  'hake-whiting': { name: 'Hake, Whiting', storageTemp: '32–34°F', specificHeatAbove: 0.85, specificHeatBelow: 0.44 },
  'halibut': { name: 'Halibut', storageTemp: '31–34°F', specificHeatAbove: 0.80, specificHeatBelow: 0.42 },
  'herring-kippered': { name: 'Herring (Kippered)', storageTemp: '32–36°F', specificHeatAbove: 0.70, specificHeatBelow: 0.38 },
  'herring-smoked': { name: 'Herring (Smoked)', storageTemp: '32–36°F', specificHeatAbove: 0.72, specificHeatBelow: 0.39 },
  'mackerel': { name: 'Mackerel', storageTemp: '32–34°F', specificHeatAbove: 0.73, specificHeatBelow: 0.40 },
  'menhaden': { name: 'Menhaden', storageTemp: '34–41°F', specificHeatAbove: 0.71, specificHeatBelow: 0.39 },
  'salmon': { name: 'Salmon', storageTemp: '31–34°F', specificHeatAbove: 0.72, specificHeatBelow: 0.39 },
  'tuna': { name: 'Tuna', storageTemp: '32–36°F', specificHeatAbove: 0.77, specificHeatBelow: 0.40 },
  'frozen-fish': { name: 'Frozen Fish', storageTemp: '-20–(-4)°F', specificHeatAbove: null, specificHeatBelow: null }
};



function App() {
  // Authentication State
  const [activeTab, setActiveTab] = useState('dashboard');
  const [user, setUser] = useState(null);
  const [authMode, setAuthMode] = useState('login'); // 'login', 'register', 'forgot-password', 'reset-password'
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authMobile, setAuthMobile] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authFullName, setAuthFullName] = useState('');
  const [authError, setAuthError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Forgot Password / Reset State
  const [resetUsername, setResetUsername] = useState('');
  const [resetMobile, setResetMobile] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Admin State
  const [usersList, setUsersList] = useState([]);

  const handleLogout = () => {
    setUser(null);
    setAuthUsername('');
    setAuthPassword('');
    setAuthFullName('');
    setAuthEmail('');
    setAuthMobile('');
    setShowPassword(false);
    setActiveTab('dashboard');
  };

  // History State
  const [history, setHistory] = useState([]);

  // Fetch History from SQL
  const fetchHistory = async (userId) => {
    try {
      const host = await getHost();
      // If user is admin, they might want to see global history or we should provide a way. 
      // For now, if admin, fetch from the admin endpoint to see all records.
      const endpoint = user?.is_admin ? `/api/admin/history` : `/api/history/${userId}`;
      const res = await fetch(`${host}${endpoint}`);
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (err) {
      console.error("Error fetching history:", err);
    }
  };

  // Professional dynamic backend detection - ZERO hardcoded values
  const getHost = async () => {
    // Priority 1: Use environment variable if set
    if (process.env.REACT_APP_API_URL) {
      try {
        const res = await fetch(`${process.env.REACT_APP_API_URL}/api/ping`);
        if (res.ok) return process.env.REACT_APP_API_URL;
      } catch (e) {
        console.warn('Configured API URL not reachable, trying auto-detection...');
      }
    }

    // Priority 2: Auto-detect using current hostname and common ports
    const hostname = window.location.hostname;
    const protocol = window.location.protocol;
    const ports = [5001, 5000, 3001, 3000]; // Common backend ports

    for (const port of ports) {
      try {
        const url = `${protocol}//${hostname}:${port}`;
        const res = await fetch(`${url}/api/ping`, { signal: AbortSignal.timeout(1000) });
        if (res.ok) return url;
      } catch (e) { }
    }

    // Priority 3: Fallback to same origin (for production deployments)
    return window.location.origin;
  };

  // Login/Register Handler
  const handleAuth = async (e) => {
    e.preventDefault();
    if (authMode !== 'login' && authMode !== 'register') return;
    setAuthError('');
    const endpoint = authMode === 'login' ? 'login' : 'register';

    try {
      if (authMode === 'register') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(authEmail)) {
          setAuthError('Please enter a valid email address.');
          return;
        }
      }

      const authData = authMode === 'login'
        ? { username: authUsername, password: authPassword }
        : {
          username: authUsername,
          password: authPassword,
          full_name: authFullName,
          mobile: authMobile,
          email: authEmail
        };

      const host = await getHost();
      console.log(`Using backend host: ${host}`);
      const res = await fetch(`${host}/api/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(authData),
      });

      const data = await res.json();

      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed');
      } else {
        if (authMode === 'register') {
          alert('Registration successful! Please login.');
          setAuthMode('login');
        } else {
          // Login success
          setUser(data.user);
          setActiveTab('dashboard');
          fetchHistory(data.user.id);
          if (data.user.is_admin) {
            fetchUsersList();
          }
        }
      }
    } catch (err) {
      console.error("Auth error:", err);
      setAuthError(`Server connection error: ${err.message}. Check if backend is on port 5000 or 5001.`);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const host = await getHost();
      const res = await fetch(`${host}/api/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: resetUsername, mobile: resetMobile }),
      });
      const data = await res.json();
      if (res.ok) {
        setAuthMode('reset-password');
      } else {
        setAuthError(data.error || 'Identity verification failed');
      }
    } catch (err) {
      setAuthError(`Server connection error: ${err.message}. Check if backend is on port 5000 or 5001.`);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setAuthError('');
    try {
      const host = await getHost();
      const res = await fetch(`${host}/api/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: resetUsername, newPassword: newPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        alert('Password reset successful! Please login with your new password.');
        setAuthMode('login');
        setAuthUsername(resetUsername);
        setAuthPassword(newPassword);
        setResetUsername('');
        setResetMobile('');
        setNewPassword('');
      } else {
        setAuthError(data.error || 'Reset failed');
      }
    } catch (err) {
      setAuthError(`Server connection error: ${err.message}. Check if backend is on port 5000 or 5001.`);
    }
  };

  const fetchUsersList = async () => {
    try {
      const host = await getHost();
      const res = await fetch(`${host}/api/users`);
      if (res.ok) {
        const data = await res.json();
        setUsersList(data);
      }
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  const toggleUserStatus = async (userId, currentStatus) => {
    const newStatus = currentStatus === 'active' ? 'disabled' : 'active';
    try {
      const host = await getHost();
      const res = await fetch(`${host}/api/users/toggle-status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, newStatus }),
      });
      if (res.ok) {
        fetchUsersList(); // Refresh list
      }
    } catch (err) {
      console.error("Error toggling status:", err);
    }
  };

  const reportRef = useRef(null);
  const pdfRef = useRef(null); // Ref for the hidden PDF layout
  const [inputMode, setInputMode] = useState('auto');
  const [selectedEquipment, setSelectedEquipment] = useState(null);

  // Customer Information State
  const [customerName, setCustomerName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [emailAddress, setEmailAddress] = useState('');
  const [projectName, setProjectName] = useState('');
  const [projectLocation, setProjectLocation] = useState('');

  // Site Conditions State
  const [roomName, setRoomName] = useState('');
  const [roomType, setRoomType] = useState('');
  const [length, setLength] = useState('');
  const [width, setWidth] = useState('');
  const [height, setHeight] = useState('');
  const M_TO_FT = 3.28084;
  const [insulationType, setInsulationType] = useState('puf');
  const [insulationThickness, setInsulationThickness] = useState('');
  const [surroundingTemp, setSurroundingTemp] = useState('');
  const [storageTemp, setStorageTemp] = useState('');
  const [pulldownTemp, setPulldownTemp] = useState('');
  const [pulldownTime, setPulldownTime] = useState('');

  // Heat Load Input State


  const [lightLoad, setLightLoad] = useState('');
  const [motorLoad, setMotorLoad] = useState('');
  const [numPeople, setNumPeople] = useState('');
  const [productType, setProductType] = useState('');
  const [productWeight, setProductWeight] = useState('');
  const [dailyLoading, setDailyLoading] = useState('');
  const [specificHeatAbove, setSpecificHeatAbove] = useState('');
  const [specificHeatBelow, setSpecificHeatBelow] = useState('');
  const [IncomingTemperature, setIncomingTemperature] = useState('');
  const [FinalTemperature, setFinalTemp] = useState('');
  const [NoofDoorsOpeningsperDay, setNoofDoorsOpeningsperDay] = useState('');
  const [airChanges, setAirChanges] = useState('');
  const [RoomTempF, setRoomTempF] = useState('');
  const [OutsideAirTempF, setOutsideAirTempF] = useState('');
  const [RelativeHumidityRH, setRelativeHumidityRH] = useState('');
  const [safetyFactor, setSafetyFactor] = useState('');

  // Calculation Results State
  const [calculationData, setCalculationData] = useState(null);




  // History Actions (SQL)
  const saveToHistory = async (results) => {
    if (!user) return;

    const newEntry = {
      timestamp: new Date().toLocaleString(),
      inputs: {
        customerName, companyName, contactNumber, emailAddress, projectName, projectLocation,
        roomName, roomType, length, width, height, insulationType, insulationThickness,
        surroundingTemp, storageTemp, pulldownTemp, pulldownTime,
        lightLoad, motorLoad, numPeople, productType, productWeight, dailyLoading,
        specificHeatAbove, specificHeatBelow, IncomingTemperature, FinalTemperature,
        NoofDoorsOpeningsperDay, airChanges, RoomTempF, OutsideAirTempF, RelativeHumidityRH, safetyFactor
      },
      results
    };

    try {
      const host = await getHost();
      await fetch(`${host}/api/history`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          project_name: projectName || 'Untitled',
          historyData: newEntry
        })
      });
      fetchHistory(user.id); // Refresh
    } catch (err) {
      console.error("Failed to save history:", err);
      alert("Failed to save to database.");
    }
  };

  const loadHistoryItem = (item) => {
    // Restore Customer Info
    const inp = item.inputs || item; // Handle legacy vs new structure if needed, though SQL is new
    setCustomerName(inp.customerName);
    setCompanyName(inp.companyName);
    setContactNumber(inp.contactNumber);
    setEmailAddress(inp.emailAddress);
    setProjectName(inp.projectName);
    setProjectLocation(inp.projectLocation);

    // Restore Site Conditions
    setRoomName(inp.roomName);
    setRoomType(inp.roomType);
    setLength(inp.length);
    setWidth(inp.width);
    setHeight(inp.height);
    setInsulationType(inp.insulationType);
    setInsulationThickness(inp.insulationThickness);
    setSurroundingTemp(inp.surroundingTemp);
    setStorageTemp(inp.storageTemp);
    setPulldownTemp(inp.pulldownTemp);
    setPulldownTime(inp.pulldownTime);

    // Restore Heat Load Inputs
    setLightLoad(inp.lightLoad);
    setMotorLoad(inp.motorLoad);
    setNumPeople(inp.numPeople);
    setProductType(inp.productType);
    setProductWeight(inp.productWeight);
    setDailyLoading(inp.dailyLoading);
    setSpecificHeatAbove(inp.specificHeatAbove);
    setSpecificHeatBelow(inp.specificHeatBelow);
    setIncomingTemperature(inp.IncomingTemperature);
    setFinalTemp(inp.FinalTemperature);
    setNoofDoorsOpeningsperDay(inp.NoofDoorsOpeningsperDay);
    setAirChanges(inp.airChanges);
    setRoomTempF(inp.RoomTempF);
    setOutsideAirTempF(inp.OutsideAirTempF);
    setRelativeHumidityRH(inp.RelativeHumidityRH);
    setSafetyFactor(inp.safetyFactor);

    // Prepare Results
    setCalculationData(item.results);

    // Switch to Calculations
    setActiveTab('calculations');
  };

  const deleteHistoryItem = async (id) => {
    if (!window.confirm('Delete this item?')) return;
    try {
      const host = await getHost();
      await fetch(`${host}/api/history/${id}`, { method: 'DELETE' });
      if (user) fetchHistory(user.id);
    } catch (err) {
      console.error(err);
    }
  };

  const clearHistory = async () => {
    if (!window.confirm('Are you sure you want to clear all history?')) return;
    try {
      const host = await getHost();
      await fetch(`${host}/api/history/clear/${user.id}`, { method: 'DELETE' });
      if (user) fetchHistory(user.id);
    } catch (err) {
      console.error(err);
    }
  };

  // Login Screen Render Check
  if (!user) {
    return (
      <div className="auth-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', background: 'linear-gradient(135deg, #1e3a5f 0%, #0f172a 100%)', padding: '40px' }}>
        <style>
          {`
            @media (max-width: 768px) {
              .auth-container { padding: 15px !important; }
              .auth-card { padding: 25px !important; }
              .auth-grid { grid-template-columns: 1fr !important; gap: 15px !important; }
              .auth-header h2 { font-size: 1.5em !important; }
              .auth-header img { height: 50px !important; }
            }
          `}
        </style>
        <div className="auth-card" style={{ background: 'white', padding: '50px', borderRadius: '15px', width: '100%', maxWidth: authMode === 'register' ? '700px' : '480px', boxShadow: '0 15px 40px rgba(0,0,0,0.5)', transition: 'max-width 0.3s' }}>
          <div className="auth-header" style={{ textAlign: 'center', marginBottom: '40px' }}>
            <img src="/gladminds-logo.png" alt="Logo" style={{ height: '70px', marginBottom: '25px' }} />
            <h2 style={{ color: '#1e3a5f', margin: 0, fontSize: '2em', fontWeight: 800 }}>Heat Load Calculator</h2>
          </div>

          {authError && (
            <div style={{
              background: '#fef2f2',
              color: '#991b1b',
              padding: '16px',
              borderRadius: '12px',
              marginBottom: '30px',
              fontSize: '0.95em',
              border: '1px solid #fee2e2',
              textAlign: 'center',
              fontWeight: 500
            }}>
              {authError}
            </div>
          )}

          <form onSubmit={(e) => {
            e.preventDefault();
            if (authMode === 'login' || authMode === 'register') handleAuth(e);
            else if (authMode === 'forgot-password') handleForgotPassword(e);
            else if (authMode === 'reset-password') handleResetPassword(e);
          }}>
            <div className="auth-grid" style={{
              display: 'grid',
              gridTemplateColumns: authMode === 'register' ? '1fr 1fr' : '1fr',
              gap: '24px',
              marginBottom: '10px'
            }}>
              {/* AUTH MODES: LOGIN & REGISTER */}
              {(authMode === 'login' || authMode === 'register') && (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ color: '#475569', fontWeight: 700, fontSize: '0.85em', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Username</label>
                    <input
                      type="text"
                      value={authUsername}
                      onChange={e => setAuthUsername(e.target.value)}
                      style={inputStyle}
                      required
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ color: '#475569', fontWeight: 700, fontSize: '0.85em', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Password</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type={showPassword ? "text" : "password"}
                        value={authPassword}
                        onChange={e => setAuthPassword(e.target.value)}
                        style={{ ...inputStyle, width: '100%', paddingRight: '45px' }}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        style={{
                          position: 'absolute',
                          right: '10px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          zIndex: 10,
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: '4px',
                          color: '#64748b'
                        }}
                      >
                        {showPassword ? (
                          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
                            <line x1="1" y1="1" x2="23" y2="23"></line>
                          </svg>
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                            <circle cx="12" cy="12" r="3"></circle>
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>
                </>
              )}

              {authMode === 'register' && (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ color: '#475569', fontWeight: 700, fontSize: '0.85em', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Full Name</label>
                    <input
                      type="text"
                      value={authFullName}
                      onChange={e => setAuthFullName(e.target.value)}
                      style={inputStyle}
                      placeholder="e.g. John Doe"
                      required
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ color: '#475569', fontWeight: 700, fontSize: '0.85em', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Mobile Number</label>
                    <input
                      type="text"
                      value={authMobile}
                      onChange={e => setAuthMobile(e.target.value)}
                      style={inputStyle}
                      required
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ color: '#475569', fontWeight: 700, fontSize: '0.85em', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Email Address</label>
                    <input
                      type="email"
                      value={authEmail}
                      onChange={e => setAuthEmail(e.target.value)}
                      style={inputStyle}
                      required
                    />
                  </div>
                </>
              )}

              {/* AUTH MODES: FORGOT PASSWORD */}
              {authMode === 'forgot-password' && (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ color: '#475569', fontWeight: 700, fontSize: '0.85em', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Your Username</label>
                    <input
                      type="text"
                      value={resetUsername}
                      onChange={e => setResetUsername(e.target.value)}
                      style={inputStyle}
                      placeholder="Enter username"
                      required
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <label style={{ color: '#475569', fontWeight: 700, fontSize: '0.85em', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Registered Mobile Number</label>
                    <input
                      type="text"
                      value={resetMobile}
                      onChange={e => setResetMobile(e.target.value)}
                      style={inputStyle}
                      placeholder="Verification mobile"
                      required
                    />
                  </div>
                </>
              )}

              {/* AUTH MODES: RESET PASSWORD */}
              {authMode === 'reset-password' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <label style={{ color: '#475569', fontWeight: 700, fontSize: '0.85em', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Enter New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    style={inputStyle}
                    placeholder="New password"
                    required
                  />
                </div>
              )}
            </div>


            {authMode === 'login' && (
              <div style={{ textAlign: 'right', marginTop: '15px' }}>
                <button
                  type="button"
                  onClick={() => { setAuthMode('forgot-password'); setAuthError(''); }}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    color: '#2d5a8c',
                    fontSize: '0.9em',
                    fontWeight: 600,
                    textDecoration: 'none',
                    transition: 'color 0.2s',
                    cursor: 'pointer',
                    fontFamily: 'inherit'
                  }}
                  onMouseOver={(e) => e.target.style.color = '#1e3a5f'}
                  onMouseOut={(e) => e.target.style.color = '#2d5a8c'}
                >
                  Forgot Password?
                </button>
              </div>
            )}

            <button
              type="submit"
              style={primaryButtonStyle}
            >
              {authMode === 'login' ? 'SIGN IN' :
                authMode === 'register' ? 'CREATE ACCOUNT' :
                  authMode === 'forgot-password' ? 'VERIFY IDENTITY' : 'RESET PASSWORD'}
            </button>

          </form>

          <div style={{
            textAlign: 'center',
            marginTop: '40px',
            paddingTop: '25px',
            borderTop: '1px solid #f1f5f9',
            fontSize: '1em',
            color: '#64748b'
          }}>
            {authMode === 'login' ? (
              <span>
                New user?
                <button
                  onClick={() => { setAuthMode('register'); setAuthError(''); setShowPassword(false); }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#2d5a8c',
                    fontWeight: 800,
                    cursor: 'pointer',
                    marginLeft: '8px',
                    fontSize: '1em'
                  }}
                >
                  Create an account
                </button>
              </span>
            ) : (
              <span>
                {authMode === 'register' ? 'Already have an account?' : 'Remembered your password?'}
                <button
                  onClick={() => { setAuthMode('login'); setAuthError(''); setShowPassword(false); }}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#2d5a8c',
                    fontWeight: 800,
                    cursor: 'pointer',
                    marginLeft: '8px',
                    fontSize: '1em'
                  }}
                >
                  {authMode === 'register' ? 'Login' : 'Back to login'}
                </button>
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Helper functions


  const updateInsulationValues = (type, thickness) => {
    const material = materialDatabase[type];
    if (!material || !material.values[thickness]) return { uValue: 0, rValue: 0, materialName: '' };

    const uValue = material.values[thickness];
    const rValue = (1 / uValue).toFixed(4);
    return { uValue, rValue, materialName: material.name };
  };

  const updateProductProperties = (type) => {
    if (!type || inputMode === 'manual') return;

    const product = productDatabase[type];
    if (!product) return;

    setSpecificHeatAbove(product.specificHeatAbove);
    setSpecificHeatBelow(product.specificHeatBelow);

    // Parse storage temperature (handle numbers and ranges like "30-40")
    let parsedStorageTemp = 0;
    if (typeof product.storageTemp === 'string') {
      const match = product.storageTemp.match(/-?\d+(\.\d+)?/);
      parsedStorageTemp = match ? parseFloat(match[0]) : 32;
    } else {
      parsedStorageTemp = product.storageTemp;
    }

    // Auto-populate Storage Temperature in Site Conditions
    setStorageTemp(parsedStorageTemp);

    let incomingTemp = 77;
    if (parsedStorageTemp < 0) {
      incomingTemp = 45;
    } else if (parsedStorageTemp >= 0 && parsedStorageTemp < 10) {
      incomingTemp = 70;
    } else {
      incomingTemp = 77;
    }
    setIncomingTemperature(incomingTemp);
  };

  const calculateHeatLoad = () => {
    const roomVolume = length * width * height;

    // Get U-value from material database
    const material = materialDatabase[insulationType] || materialDatabase['puf'];
    const uValue = material.values[insulationThickness] || 0;

    // 1. Transmission Load
    const wallArea = 2 * (length * height + width * height);
    const roofFloorArea = length * width * 2;
    const totalArea = wallArea + roofFloorArea;
    const tempDiff = surroundingTemp - storageTemp;
    const transmissionLoad = (uValue * totalArea * tempDiff) / 1000;

    // 2. Internal Load
    const totalElectricalLoad = (lightLoad + motorLoad) / 1000;
    const internalLoad = totalElectricalLoad;

    // 3. Personnel Load
    const personnelLoad = (numPeople * 0.1);

    // 4. Product Load - Heat removed from daily incoming product
    const productSpecificHeat = storageTemp < 0 ? specificHeatBelow : specificHeatAbove;
    const productIncomingDiff = IncomingTemperature - storageTemp;
    // Calculation: Mass (kg) * Specific Heat (converted to kJ/kg.C) * Temp Diff / PullDownTime (s)
    const productLoad = (dailyLoading * (productSpecificHeat * 4.186) * productIncomingDiff) / ((pulldownTime || 24) * 3600);

    // 5. Infiltration Load
    const roomTempDiff = surroundingTemp - storageTemp;
    const infiltrationLoad = (NoofDoorsOpeningsperDay * roomVolume * airChanges * 1.2 * roomTempDiff) / (100 * 3600);

    // Total before safety factor
    const subtotal = transmissionLoad + internalLoad + personnelLoad + productLoad + infiltrationLoad;

    // Apply safety factor
    const safetyLoad = (subtotal * safetyFactor) / 100;
    const totalHeatLoad = subtotal + safetyLoad;

    // Convert to TR
    const coolingCapacity = totalHeatLoad / 3.517;

    // Store calculation data
    const results = {
      transmissionLoad,
      internalLoad,
      personnelLoad,
      productLoad,
      infiltrationLoad,
      safetyLoad,
      totalHeatLoad,
      coolingCapacity,
      roomVolume,
      roomType,
      materialType: material.name,
      thickness: insulationThickness,
      uValue
    };


    setCalculationData(results);
    saveToHistory(results);
    setActiveTab('calculations');
  };

  const generateEquipmentOptions = () => {
    if (!calculationData) return [];

    const coolingCapacity = calculationData.coolingCapacity;
    const totalHeatLoad = calculationData.totalHeatLoad;

    return [
      {
        id: 1,
        name: 'Compact Scroll Refrigeration System',
        compressor: 'Scroll Compressor',
        capacity: coolingCapacity * 0.95,
        power: totalHeatLoad * 0.85,
        condenser: 'Air-Cooled',
        evaporator: 'Plate Fin',
        refrigerant: 'R-452B',
        cost: 4500 * coolingCapacity,
        efficiency: 'A+',
        features: 'Ideal for small to medium cold rooms',
        warranty: '2 Years',
        suitable: coolingCapacity <= 10
      },
      {
        id: 2,
        name: 'Industrial Screw Refrigeration System',
        compressor: 'Screw Compressor',
        capacity: coolingCapacity * 1.0,
        power: totalHeatLoad * 0.78,
        condenser: 'Water-Cooled',
        evaporator: 'Flooded',
        refrigerant: 'R-507A',
        cost: 5500 * coolingCapacity,
        efficiency: 'A++',
        features: 'High capacity, excellent efficiency',
        warranty: '3 Years',
        suitable: true
      },
      {
        id: 3,
        name: 'Eco-Friendly CO2 Cascade System',
        compressor: 'Reciprocating/Screw',
        capacity: coolingCapacity * 1.05,
        power: totalHeatLoad * 0.82,
        condenser: 'Evaporative',
        evaporator: 'Plate Fin',
        refrigerant: 'R-744 (CO2)',
        cost: 6000 * coolingCapacity,
        efficiency: 'A+++',
        features: 'Environmentally friendly solution',
        warranty: '3 Years',
        suitable: true
      }
    ];
  };

  const downloadPDF = async () => {
    const element = pdfRef.current; // Use the hidden PDF layout
    if (!element) return;

    const fileName = customerName ? `Heat_Load_Report_${customerName.replace(/[^a-z0-9]/gi, '_')}.pdf` : 'Heat_Load_Report.pdf';

    const opt = {
      margin: [5, 10, 5, 10], // Reduced top margin to remove gap
      filename: fileName,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, letterRendering: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
    };

    await html2pdf().set(opt).from(element).save();
  };

  const chartData = calculationData ? {
    labels: ['Transmission', 'Internal', 'Personnel', 'Product', 'Infiltration', 'Safety'],
    datasets: [{
      data: [
        calculationData.transmissionLoad,
        calculationData.internalLoad,
        calculationData.personnelLoad,
        calculationData.productLoad,
        calculationData.infiltrationLoad,
        calculationData.safetyLoad
      ],
      backgroundColor: [
        '#1e3a5f', // Transmission (Deep Blue)
        '#f59e0b', // Internal (Amber)
        '#10b981', // Personnel (Emerald)
        '#ef4444', // Product (Red)
        '#8b5cf6', // Infiltration (Purple)
        '#64748b'  // Safety (Slate)
      ],
      borderColor: '#ffffff',
      borderWidth: 2
    }]
  } : null;

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          font: { size: 11, weight: 'bold' },
          padding: 12,
          color: '#333',
          usePointStyle: true
        }
      }
    }
  };

  const { uValue, rValue } = insulationType && insulationThickness
    ? updateInsulationValues(insulationType, insulationThickness)
    : { uValue: 0, rValue: '0' };

  return (
    <div style={{
      fontFamily: "'Segoe UI', 'Helvetica Neue', Arial, sans-serif",
      background: 'linear-gradient(135deg, #f5f7fa 0%, #e8eef5 100%)',
      minHeight: '100vh',
      padding: '20px',
      color: '#333'
    }}>
      <img
        src="/gladminds-logo.png"
        alt="GladMinds Logo"
        style={{
          maxWidth: '200px',
          height: 'auto',
          display: 'block',
          marginLeft: '0 auto'
        }}

      />
      <div style={{ maxWidth: '1600px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{
          position: 'relative',
          textAlign: 'center',
          background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a8c 100%)',
          padding: '15px',
          borderRadius: '7px',
          boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)',
          marginBottom: '30px'
        }}>

          <h1 style={{
            fontSize: '2.8em',
            marginBottom: '10px',
            color: '#ffffff',
            fontWeight: 700
          }}>
            Refrigeration Heat Load Calculator
          </h1>
          <p style={{ fontSize: '1em', color: '#d4d9e0' }}>
            Professional HVAC Cooling Load Calculation & Equipment Selection Tool
          </p>
        </div>

        {/* Global Mode Selector */}
        <div style={{ textAlign: 'right', margin: '10px 0 25px' }}>
          <label htmlFor="modeSelect" style={{ fontWeight: 700, color: '#1e3a5f', marginRight: '10px' }}>
            Input Mode:
          </label>
          <select
            id="modeSelect"
            value={inputMode}
            onChange={(e) => setInputMode(e.target.value)}
            style={{
              padding: '8px 14px',
              borderRadius: '6px',
              border: '1px solid #d0dae8',
              fontWeight: 600,
              color: '#1e3a5f'
            }}
          >
            <option value="auto">Auto Reference Mode</option>
            <option value="manual">Manual Entry Mode</option>
          </select>
        </div>

        {/* Main Layout */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '260px 1fr',
          gap: '25px',
          minHeight: '80vh'
        }}>
          {/* Sidebar */}
          <div style={{
            background: '#ffffff',
            borderRadius: '10px',
            padding: '25px',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
            height: 'fit-content',
            borderLeft: '4px solid #2d5a8c',
            position: 'sticky',
            top: '20px'
          }}>
            <h3 style={{
              color: '#1e3a5f',
              marginBottom: '20px',
              paddingBottom: '12px',
              borderBottom: '2px solid #e0e6f2',
              fontSize: '1.1em',
              fontWeight: 700
            }}>
              Navigation
            </h3>
            {[
              { id: 'dashboard', label: 'Dashboard' },
              { id: 'customerInformation', label: 'Customer Information' },
              ...(String(user.is_admin) === '1' || user.is_admin === true ? [{ id: 'userManagement', label: 'User Management' }] : []),
              { id: 'siteConditions', label: 'Site Conditions' },
              { id: 'heatLoadInput', label: 'Heat Load Input' },
              { id: 'calculations', label: 'Calculations' },
              { id: 'equipment', label: 'Equipment' },
              { id: 'report', label: 'Report' },
              { id: 'reference', label: 'Reference' },
              { id: 'history', label: 'History' },
              { id: 'help', label: 'Help' }
            ].map(tab => (
              <div
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  padding: '12px 16px',
                  marginBottom: '8px',
                  background: activeTab === tab.id ? '#2d5a8c' : '#f8f9fb',
                  borderLeft: activeTab === tab.id ? '3px solid #1e3a5f' : '3px solid transparent',
                  cursor: 'pointer',
                  borderRadius: '6px',
                  transition: 'all 0.3s',
                  fontWeight: 600,
                  color: activeTab === tab.id ? '#ffffff' : '#555',
                  fontSize: '0.95em'
                }}
              >
                {tab.label}
              </div>
            ))}

            <div
              onClick={handleLogout}
              style={{
                marginTop: '30px',
                padding: '12px 16px',
                background: '#fee2e2',
                color: '#dc2626',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 700,
                textAlign: 'center',
                transition: 'all 0.3s',
                border: '1px solid #fecaca'
              }}
              onMouseOver={(e) => { e.currentTarget.style.background = '#fecaca'; }}
              onMouseOut={(e) => { e.currentTarget.style.background = '#fee2e2'; }}
            >
              Logout
            </div>
          </div>

          {/* Content */}
          <div style={{
            background: '#ffffff',
            borderRadius: '15px',
            padding: '50px',
            boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
            overflowY: 'auto',
            maxHeight: '88vh',
            borderTop: '4px solid #2d5a8c',
            flex: 1
          }}>
            {/* Dashboard Analytics & Summary */}
            {activeTab === 'dashboard' && (
              <div>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  marginBottom: '40px',
                  paddingBottom: '20px',
                  borderBottom: '1px solid #edf2f7'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <h2 style={{ color: '#1a365d', margin: 0, fontWeight: 700, fontSize: '2.2em', letterSpacing: '-0.5px' }}>
                      Welcome, {user.username}
                    </h2>
                    {String(user.is_admin) === '1' || user.is_admin === true ? (
                      <span style={{
                        fontSize: '0.7em',
                        background: '#fee2e2',
                        color: '#991b1b',
                        padding: '4px 12px',
                        borderRadius: '20px',
                        fontWeight: 700,
                        border: '1px solid #fecaca',
                        textTransform: 'uppercase'
                      }}>
                        Admin Access
                      </span>
                    ) : null}
                  </div>
                  <button
                    onClick={() => setActiveTab('customerInformation')}
                    style={{
                      backgroundColor: '#2b6cb0',
                      color: 'white',
                      padding: '12px 28px',
                      borderRadius: '8px',
                      border: 'none',
                      fontWeight: 700,
                      cursor: 'pointer',
                      boxShadow: '0 4px 6px rgba(43, 108, 176, 0.2)',
                      transition: 'all 0.2s'
                    }}
                    onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#2c5282'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                    onMouseOut={(e) => { e.currentTarget.style.backgroundColor = '#2b6cb0'; e.currentTarget.style.transform = 'translateY(0)'; }}
                  >
                    + NEW CALCULATION
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '24px', marginBottom: '50px' }}>
                  {(() => {
                    const totalLoading = history.reduce((acc, curr) => acc + (Number(curr.results?.dailyLoading) || 0), 0);
                    const avgTemp = history.length > 0
                      ? (history.reduce((acc, curr) => acc + (Number(curr.results?.requiredRoomTemp) || 0), 0) / history.length).toFixed(1)
                      : '0.0';
                    const activeTR = history.reduce((acc, curr) => acc + (curr.results?.coolingCapacity || 0), 0).toFixed(2);

                    return [
                      {
                        label: 'Total Modules',
                        value: history.length,
                        sub: 'Active Refrigeration Projects',
                        icon: '🧊',
                        textColor: '#2d3748',
                        iconBg: '#ebf8ff',
                        iconColor: '#3182ce'
                      },
                      {
                        label: 'Product Throughput',
                        value: `${totalLoading.toLocaleString()} kg`,
                        sub: 'Total Daily Loading Cargo',
                        icon: '📦',
                        textColor: '#2d3748',
                        iconBg: '#fefcbf',
                        iconColor: '#b7791f'
                      },
                      {
                        label: 'Storage Setpoints',
                        value: `${avgTemp} °C`,
                        sub: 'Mean Operating Temperature',
                        icon: '🌡️',
                        textColor: '#2d3748',
                        iconBg: '#fff5f5',
                        iconColor: '#e53e3e'
                      },
                      {
                        label: 'Thermal Capacity',
                        value: `${activeTR} TR`,
                        sub: 'Aggregated Cooling Load',
                        icon: '❄️',
                        textColor: '#2d3748',
                        iconBg: '#f0fff4',
                        iconColor: '#38a169'
                      }
                    ].map((card, i) => (
                      <div
                        key={i}
                        onMouseEnter={(e) => { e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)'; e.currentTarget.style.borderColor = '#cbd5e0'; }}
                        onMouseLeave={(e) => { e.currentTarget.style.boxShadow = '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)'; e.currentTarget.style.borderColor = '#e2e8f0'; }}
                        style={{
                          background: '#ffffff',
                          color: card.textColor,
                          border: '1px solid #e2e8f0',
                          padding: '24px',
                          borderRadius: '12px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '16px',
                          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)',
                          transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                          cursor: 'default'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '0.8em', fontWeight: 600, color: '#718096', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{card.label}</span>
                          <div style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '10px',
                            backgroundColor: card.iconBg,
                            color: card.iconColor,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1.4em'
                          }}>
                            {card.icon}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: '1.8em', fontWeight: 800, color: '#1a202c', marginBottom: '4px' }}>{card.value}</div>
                          <div style={{ fontSize: '0.85em', color: '#a0aec0', fontWeight: 500 }}>{card.sub}</div>
                        </div>
                      </div>
                    ));
                  })()}
                </div>

                {/* Helper for Dynamic Chart Data */}
                {(() => {
                  const latest = history.length > 0 && history[0].results ? history[0].results : null;

                  // Simulator for Hourly Data based on Peak
                  const getHourlyData = (peakVal) => {
                    const hours = [0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];
                    return hours.map(h => {
                      // Simple bell curve simulation for solar/transmission (peak at 3 PM)
                      const factor = Math.exp(-Math.pow(h - 15, 2) / 50);
                      const base = 0.4 + (0.6 * factor);
                      return Math.round(peakVal * base);
                    });
                  };

                  return (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', marginBottom: '40px' }}>

                      {/* Chart 1: Hourly Cooling Loads (Stacked Bar) */}
                      <div style={{ background: 'white', padding: '25px', borderRadius: '15px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
                        <h3 style={{ color: '#1e3a5f', marginBottom: '10px', fontWeight: 700, fontSize: '1.1em' }}>
                          {latest ? `Hourly Load Profile: ${history[0].project_name || 'Project'}` : 'Cooling Loads Profile'}
                        </h3>
                        <p style={{ color: '#94a3b8', fontSize: '0.85em', marginBottom: '20px' }}>
                          {latest ? 'Projected hourly load distribution based on your latest inputs.' : 'Breakdown of cooling loads by component for each hour.'}
                        </p>
                        <div style={{ height: '350px' }}>
                          <Bar
                            data={{
                              labels: ['12am', '2am', '4am', '6am', '8am', '10am', '12pm', '2pm', '4pm', '6pm', '8pm', '10pm'],
                              datasets: latest ? [
                                { label: 'Transmission', data: getHourlyData(latest.transmissionLoad), backgroundColor: '#3b82f6' },
                                { label: 'Product', data: getHourlyData(latest.productLoad), backgroundColor: '#ef4444' },
                                { label: 'Internal/Lights', data: getHourlyData(latest.internalLoad), backgroundColor: '#f59e0b' },
                                { label: 'Infiltration', data: getHourlyData(latest.infiltrationLoad), backgroundColor: '#10b981' }
                              ] : [
                                { label: 'No Data', data: Array(12).fill(0), backgroundColor: '#cbd5e1' }
                              ]
                            }}
                            options={{
                              maintainAspectRatio: false,
                              plugins: { legend: { position: 'top', labels: { boxWidth: 12, usePointStyle: true } } },
                              scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true, beginAtZero: true, grid: { color: '#f1f5f9' }, title: { display: true, text: 'Load (kW)', font: { weight: 'bold' } } } }
                            }}
                          />
                        </div>
                      </div>

                      {/* Chart 2: Point-in-Time Breakdown (Pie) */}
                      <div style={{ background: 'white', padding: '25px', borderRadius: '15px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
                        <h3 style={{ color: '#1e3a5f', marginBottom: '10px', fontWeight: 700, fontSize: '1.1em' }}>Peak Load Breakdown</h3>
                        <p style={{ color: '#94a3b8', fontSize: '0.85em', marginBottom: '20px' }}>Contribution of individual components to the total peak load.</p>
                        <div style={{ height: '350px', display: 'flex', justifyContent: 'center' }}>
                          {latest ? (
                            <Pie
                              data={{
                                labels: ['Transmission', 'Internal', 'Personnel', 'Product', 'Infiltration', 'Safety'],
                                datasets: [{
                                  data: [
                                    latest.transmissionLoad,
                                    latest.internalLoad,
                                    latest.personnelLoad,
                                    latest.productLoad,
                                    latest.infiltrationLoad,
                                    latest.safetyLoad
                                  ],
                                  backgroundColor: ['#3b82f6', '#f59e0b', '#8b5cf6', '#10b981', '#64748b', '#ef4444']
                                }]
                              }}
                              options={{
                                maintainAspectRatio: false,
                                plugins: { legend: { position: 'right', labels: { boxWidth: 12, padding: 20 } } }
                              }}
                            />
                          ) : (
                            <div style={{ display: 'flex', alignItems: 'center', color: '#94a3b8', fontStyle: 'italic' }}>Please run a calculation to see the breakdown.</div>
                          )}
                        </div>
                      </div>

                      {/* Chart 3: Heatmap (Grid layout based on History) */}
                      <div style={{ background: 'white', padding: '25px', borderRadius: '15px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
                        <h3 style={{ color: '#1e3a5f', marginBottom: '10px', fontWeight: 700, fontSize: '1.1em' }}>Project History Heatmap</h3>
                        <p style={{ color: '#94a3b8', fontSize: '0.85em', marginBottom: '20px' }}>Comparative intensity of total loads across recent calculations.</p>
                        <div style={{ overflowX: 'auto' }}>
                          <table style={{ borderCollapse: 'collapse', fontSize: '0.75em', width: '100%', tableLayout: 'fixed' }}>
                            <thead>
                              <tr>
                                <th style={{ padding: '4px', textAlign: 'left', width: '80px' }}>Project</th>
                                {['T1', 'T2', 'T3', 'T4', 'T5', 'T6'].map(t => <th key={t} style={{ padding: '4px', color: '#64748b' }}>{t}</th>)}
                              </tr>
                            </thead>
                            <tbody>
                              {history.length > 0 ? history.slice(0, 6).map((item, idx) => (
                                <tr key={idx}>
                                  <td style={{ padding: '4px', fontWeight: 700, color: '#1e3a5f', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                    {item.project_name || `Project ${idx + 1}`}
                                  </td>
                                  {[...Array(6)].map((_, i) => {
                                    const total = item.results?.totalHeatLoad || 0;
                                    const factor = 1 - (i * 0.15);
                                    const val = (total * factor).toFixed(1);
                                    const intensity = Math.min(total / 20, 1);
                                    return (
                                      <td key={i} style={{
                                        padding: '8px 4px',
                                        background: `rgba(59, 130, 246, ${(intensity * factor).toFixed(2)})`,
                                        border: '1px solid #fff',
                                        textAlign: 'center',
                                        color: (intensity * factor) > 0.5 ? '#fff' : '#1e3a5f',
                                        borderRadius: '2px',
                                        fontWeight: 600
                                      }}>{val}</td>
                                    );
                                  })}
                                </tr>
                              )) : (
                                <tr><td colSpan="7" style={{ textAlign: 'center', padding: '20px', color: '#94a3b8' }}>No project data available.</td></tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Chart 4: Solar Irradiance (Line) Based on Location/Temp */}
                      <div style={{ background: 'white', padding: '25px', borderRadius: '15px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
                        <h3 style={{ color: '#1e3a5f', marginBottom: '10px', fontWeight: 700, fontSize: '1.1em' }}>Environmental Gains</h3>
                        <p style={{ color: '#94a3b8', fontSize: '0.85em', marginBottom: '20px' }}>Solar intensity projection for the current project site.</p>
                        <div style={{ height: '305px' }}>
                          <Line
                            data={{
                              labels: ['6am', '8am', '10am', '12pm', '2pm', '4pm', '6pm', '8pm'],
                              datasets: [
                                { label: 'East Wall', data: [100, 250, 240, 150, 80, 40, 20, 0], borderColor: '#ef4444', tension: 0.4, fill: false },
                                { label: 'West Wall', data: [0, 20, 40, 80, 150, 240, 250, 100], borderColor: '#10b981', tension: 0.4, fill: false },
                                { label: 'Roof (Peak)', data: [20, 100, 220, 300, 280, 200, 80, 20], borderColor: '#8b5cf6', tension: 0.4, fill: true, backgroundColor: 'rgba(139, 92, 246, 0.1)' }
                              ]
                            }}
                            options={{
                              maintainAspectRatio: false,
                              plugins: { legend: { position: 'top', labels: { boxWidth: 12 } } },
                              scales: {
                                y: { beginAtZero: true, grid: { color: '#f1f5f9' }, title: { display: true, text: 'W/m²' } },
                                x: { grid: { display: false } }
                              }
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* Recent Activities */}
                <div style={{ background: 'white', padding: '25px', borderRadius: '15px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h3 style={{ color: '#1e3a5f', margin: 0, fontWeight: 700 }}>Recently Completed Projects</h3>
                    <button onClick={() => setActiveTab('history')} style={{ background: 'none', border: 'none', color: '#2d5a8c', fontWeight: 600, cursor: 'pointer' }}>View All →</button>
                  </div>
                  <div style={{ display: 'grid', gap: '15px' }}>
                    {history.length > 0 ? (
                      history.slice(0, 3).map((item, i) => (
                        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px', background: '#f8fafc', borderRadius: '10px', border: '1px solid #f1f5f9' }}>
                          <div>
                            <div style={{ fontWeight: 700, color: '#1e3a5f' }}>{item.project_name || 'Untitled Project'}</div>
                            <div style={{ fontSize: '0.85em', color: '#64748b' }}>{item.timestamp}</div>
                          </div>
                          <div style={{ color: '#2d5a8c', fontWeight: 700 }}>{(item.results?.totalHeatLoad || 0).toFixed(2)} kW</div>
                          <button onClick={() => loadHistoryItem(item)} style={{ padding: '6px 14px', background: 'white', border: '1px solid #2d5a8c', color: '#2d5a8c', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, fontSize: '0.85em' }}>Open</button>
                        </div>
                      ))
                    ) : (
                      <div style={{ textAlign: 'center', padding: '20px', color: '#94a3b8' }}>No recent activity found. Start a new project to see it here!</div>
                    )}
                  </div>
                </div>
              </div>
            )}
            {/* Tab: User Management (Admin Only) */}
            {activeTab === 'userManagement' && user.is_admin && (
              <div>
                <h2 style={{ color: '#1e3a5f', fontSize: '2em', marginBottom: '10px', fontWeight: 700, borderBottom: '2px solid #e0e6f2', paddingBottom: '15px' }}>
                  User Management
                </h2>
                <p style={{ color: '#64748b', marginBottom: '30px' }}>Monitor user accounts and manage access permissions (Enable/Disable).</p>

                <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.95em' }}>
                    <thead>
                      <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                        <th style={{ padding: '15px', color: '#1e3a5f', fontWeight: 700 }}>ID</th>
                        <th style={{ padding: '15px', color: '#1e3a5f', fontWeight: 700 }}>Username</th>
                        <th style={{ padding: '15px', color: '#1e3a5f', fontWeight: 700 }}>Full Name</th>
                        <th style={{ padding: '15px', color: '#1e3a5f', fontWeight: 700 }}>Contact info</th>
                        <th style={{ padding: '15px', color: '#1e3a5f', fontWeight: 700 }}>Role</th>
                        <th style={{ padding: '15px', color: '#1e3a5f', fontWeight: 700 }}>Status</th>
                        <th style={{ padding: '15px', color: '#1e3a5f', fontWeight: 700 }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {usersList.length > 0 ? usersList.map((u) => (
                        <tr key={u.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.2s' }}>
                          <td style={{ padding: '15px', color: '#64748b' }}>#{u.id}</td>
                          <td style={{ padding: '15px', fontWeight: 700, color: '#1e3a5f' }}>{u.username}</td>
                          <td style={{ padding: '15px', color: '#334155' }}>{u.full_name || '-'}</td>
                          <td style={{ padding: '15px' }}>
                            <div style={{ fontSize: '0.9em', color: '#334155' }}>📞 {u.mobile || 'N/A'}</div>
                            <div style={{ fontSize: '0.85em', color: '#64748b' }}>📧 {u.email || 'N/A'}</div>
                          </td>
                          <td style={{ padding: '15px' }}>
                            <span style={{
                              padding: '4px 10px',
                              borderRadius: '20px',
                              fontSize: '0.8em',
                              fontWeight: 700,
                              background: u.is_admin ? '#dcfce7' : '#f1f5f9',
                              color: u.is_admin ? '#166534' : '#475569'
                            }}>
                              {u.is_admin ? 'ADMIN' : 'USER'}
                            </span>
                          </td>
                          <td style={{ padding: '15px' }}>
                            <span style={{
                              padding: '4px 10px',
                              borderRadius: '20px',
                              fontSize: '0.8em',
                              fontWeight: 700,
                              background: u.status === 'active' ? '#dcfce7' : '#fee2e2',
                              color: u.status === 'active' ? '#166534' : '#991b1b'
                            }}>
                              {u.status?.toUpperCase() || 'ACTIVE'}
                            </span>
                          </td>
                          <td style={{ padding: '15px' }}>
                            <button
                              onClick={() => toggleUserStatus(u.id, u.status || 'active')}
                              style={{
                                padding: '8px 16px',
                                border: 'none',
                                borderRadius: '6px',
                                background: u.status === 'active' ? '#ef4444' : '#10b981',
                                color: 'white',
                                fontWeight: 700,
                                cursor: 'pointer',
                                fontSize: '0.85em',
                                transition: 'opacity 0.2s'
                              }}
                              onMouseOver={(e) => e.target.style.opacity = '0.9'}
                              onMouseOut={(e) => e.target.style.opacity = '1'}
                            >
                              {u.status === 'active' ? 'Disable' : 'Enable'}
                            </button>
                          </td>
                        </tr>
                      )) : (
                        <tr><td colSpan="7" style={{ padding: '30px', textAlign: 'center', color: '#94a3b8' }}>No users found.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab 1: Customer Information */}
            {activeTab === 'customerInformation' && (
              <div>
                <h2 style={{
                  color: '#1e3a5f',
                  fontSize: '2em',
                  marginBottom: '25px',
                  paddingBottom: '15px',
                  borderBottom: '2px solid #e0e6f2',
                  fontWeight: 700
                }}>
                  Customer Information
                </h2>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                  gap: '20px',
                  marginBottom: '25px'
                }}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={labelStyle}>Customer Name</label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g., John Doe"
                      style={inputStyle}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={labelStyle}>Company Name</label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g., ABC Refrigeration Ltd."
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                  gap: '20px',
                  marginBottom: '25px'
                }}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={labelStyle}>Contact Number</label>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{
                        background: '#f8f9fb',
                        border: '1px solid #d0dae8',
                        padding: '11px 12px',
                        borderRadius: '6px',
                        fontWeight: 600,
                        color: '#1e3a5f'
                      }}>
                        +91
                      </span>
                      <input
                        type="text"
                        value={contactNumber}
                        onChange={(e) => {
                          const val = e.target.value.replace(/[^0-9]/g, '');
                          if (val.length <= 10) setContactNumber(val);
                        }}
                        placeholder="Enter 10-digit number"
                        maxLength={10}
                        style={{ ...inputStyle, flex: 1 }}
                      />
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={labelStyle}>Email Address</label>
                    <input
                      type="email"
                      value={emailAddress}
                      onChange={(e) => setEmailAddress(e.target.value)}
                      placeholder="e.g., john.doe@example.com"
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                  gap: '20px',
                  marginBottom: '25px'
                }}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={labelStyle}>Project Name</label>
                    <input
                      type="text"
                      value={projectName}
                      onChange={(e) => setProjectName(e.target.value)}
                      placeholder="e.g., Cold Storage Project"
                      style={inputStyle}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={labelStyle}>Project Location</label>
                    <input
                      type="text"
                      value={projectLocation}
                      onChange={(e) => setProjectLocation(e.target.value)}
                      placeholder="e.g., New York, USA"
                      style={inputStyle}
                    />
                  </div>
                </div>

                <button
                  onClick={() => {
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (emailAddress && !emailRegex.test(emailAddress)) {
                      alert('Please enter a valid email address.');
                      return;
                    }
                    setActiveTab('siteConditions');
                  }}
                  style={primaryButtonStyle}
                >
                  Next: Site Conditions
                </button>
              </div>
            )}

            {/* Tab 2: Site Conditions */}
            {activeTab === 'siteConditions' && (
              <div>
                <h2 style={sectionTitleStyle}>Site Conditions</h2>

                <div style={formGridStyle}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={labelStyle}>Room Name</label>
                    <input
                      type="text"
                      value={roomName}
                      onChange={(e) => setRoomName(e.target.value)}
                      placeholder="e.g., Cold Storage A"
                      style={inputStyle}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={labelStyle}>Room Type *</label>
                    <select
                      value={roomType}
                      onChange={(e) => setRoomType(e.target.value)}
                      style={inputStyle}
                    >
                      <option value="">Select Room Type</option>
                      <option value="chiller">Chiller (2-8°C)</option>
                      <option value="freezer">Freezer (-18°C)</option>
                      <option value="precool">Precooling</option>
                      <option value="blast-chiller">Blast Chiller</option>
                      <option value="blast-freezer">Blast Freezer</option>
                      <option value="process">Process Hall</option>
                      <option value="packing">Packing Room</option>
                    </select>
                  </div>
                </div>

                <h3 style={subHeadingStyle}>Room Dimensions</h3>
                <div style={{ ...formGridStyle, gridTemplateColumns: 'repeat(3, 1fr)' }}>
                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <label style={labelStyle}>Length</label>

                    {/* Meter input */}
                    <input
                      type="number"
                      placeholder="Meters (m)"
                      value={length}
                      onChange={(e) => setLength(parseFloat(e.target.value) || 0)}
                      min="0.1"
                      step="0.1"
                      style={inputStyle}
                    />

                    {/* Feet auto-converted (read-only) */}
                    <input
                      type="text"
                      placeholder="Feet (ft)"
                      value={(length * M_TO_FT).toFixed(2)}
                      readOnly
                      style={{ ...inputStyle, marginTop: "6px", background: "#f5f5f5" }}
                    />
                  </div>

                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <label style={labelStyle}>Width</label>

                    <input
                      type="number"
                      placeholder="Meters (m)"
                      value={width}
                      onChange={(e) => setWidth(parseFloat(e.target.value) || 0)}
                      min="0.1"
                      step="0.1"
                      style={inputStyle}
                    />

                    <input
                      type="text"
                      placeholder="Feet (ft)"
                      value={(width * M_TO_FT).toFixed(2)}
                      readOnly
                      style={{ ...inputStyle, marginTop: "6px", background: "#f5f5f5" }}
                    />
                  </div>

                  <div style={{ display: "flex", flexDirection: "column" }}>
                    <label style={labelStyle}>Height</label>

                    <input
                      type="number"
                      placeholder="Meters (m)"
                      value={height}
                      onChange={(e) => setHeight(parseFloat(e.target.value) || 0)}
                      min="0.1"
                      step="0.1"
                      style={inputStyle}
                    />

                    <input
                      type="text"
                      placeholder="Feet (ft)"
                      value={(height * M_TO_FT).toFixed(2)}
                      readOnly
                      style={{ ...inputStyle, marginTop: "6px", background: "#f5f5f5" }}
                    />
                  </div>

                </div>

                <h3 style={subHeadingStyle}>Insulation Parameters</h3>
                <div style={{
                  background: '#eef2f8',
                  padding: '18px',
                  borderRadius: '8px',
                  borderLeft: '4px solid #2d5a8c',
                  margin: '15px 0'
                }}>
                  <div style={{ display: 'flex', flexDirection: 'column', marginBottom: '15px' }}>
                    <label style={labelStyle}>Insulation Material Type *</label>
                    <select
                      value={insulationType}
                      onChange={(e) => setInsulationType(e.target.value)}
                      style={inputStyle}
                    >
                      <option value="">Select Material</option>
                      <option value="puf">Polyurethane Foam (PUF)</option>
                      <option value="polystyrene">Polystyrene Foam (Styrofoam)</option>
                      <option value="pir">PIR (Polyisocyanurate)</option>
                      <option value="glassfiber">Glass Fiber Batts</option>
                      <option value="cork">Cork Board</option>
                    </select>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', marginBottom: '15px' }}>
                    <label style={labelStyle}>Insulation Thickness (mm) *</label>
                    <select
                      value={insulationThickness}
                      onChange={(e) => setInsulationThickness(parseInt(e.target.value) || 0)}
                      style={inputStyle}
                      disabled={!insulationType}
                    >
                      <option value="">Select Thickness</option>
                      {insulationType && materialDatabase[insulationType] &&
                        Object.keys(materialDatabase[insulationType].values).map(thickness => (
                          <option key={thickness} value={thickness}>
                            {thickness} mm ({Math.round(thickness / 25)} inch)
                          </option>
                        ))
                      }
                    </select>
                  </div>
                  {insulationType && (
                    <div style={{
                      background: '#eef2f8',
                      padding: '18px',
                      borderRadius: '8px',
                      borderLeft: '4px solid #2d5a8c',
                      fontSize: '0.95em',
                      color: '#333'
                    }}>
                      <strong style={{ color: '#1e3a5f' }}>U-Value (Thermal Transmittance):</strong> {uValue.toFixed(3)} W/m²K
                      <br />
                      <strong style={{ color: '#1e3a5f' }}>R-Value (Thermal Resistance):</strong> {rValue} m²K/W
                    </div>
                  )}
                </div>

                <h3 style={subHeadingStyle}>Temperature Conditions</h3>
                <div style={formGridStyle}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={labelStyle}>Surrounding Temperature (°C) *</label>
                    <input
                      type="number"
                      value={surroundingTemp}
                      onChange={(e) => setSurroundingTemp(parseFloat(e.target.value) || 0)}
                      step="0.1"
                      style={inputStyle}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={labelStyle}>Storage Temperature (°C) *</label>
                    <input
                      type="number"
                      value={storageTemp}
                      onChange={(e) => setStorageTemp(parseFloat(e.target.value) || 0)}
                      step="0.1"
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div style={formGridStyle}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={labelStyle}>Pull-down Temperature (°C)</label>
                    <input
                      type="number"
                      value={pulldownTemp}
                      onChange={(e) => setPulldownTemp(parseFloat(e.target.value) || 0)}
                      step="0.1"
                      style={inputStyle}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={labelStyle}>Pull-down Time (hours)</label>
                    <input
                      type="number"
                      value={pulldownTime}
                      onChange={(e) => setPulldownTime(parseInt(e.target.value) || 0)}
                      min="1"
                      style={inputStyle}
                    />
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab('heatLoadInput')}
                  style={primaryButtonStyle}
                >
                  Next: Heat Load Input
                </button>
              </div>
            )}

            {/* Tab 3: Heat Load Input */}
            {activeTab === 'heatLoadInput' && (
              <div>
                <h2 style={sectionTitleStyle}>Heat Load Input Parameters</h2>

                <h3 style={subHeadingStyle}>Electrical & Personnel Load</h3>
                <div style={formGridStyle}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={labelStyle}>Electrical Load - Lights (W)</label>
                    <input
                      type="number"
                      value={lightLoad}
                      onChange={(e) => setLightLoad(parseFloat(e.target.value) || 0)}
                      min="0"
                      style={inputStyle}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={labelStyle}>Electrical Load - Motors (W)</label>
                    <input
                      type="number"
                      value={motorLoad}
                      onChange={(e) => setMotorLoad(parseFloat(e.target.value) || 0)}
                      min="0"
                      style={inputStyle}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={labelStyle}>Number of People Occupying</label>
                    <input
                      type="number"
                      value={numPeople}
                      onChange={(e) => setNumPeople(parseInt(e.target.value) || 0)}
                      min="0"
                      style={inputStyle}
                    />
                  </div>
                </div>

                <h3 style={subHeadingStyle}>Product Load</h3>
                <div style={formGridStyle}>

                  <div style={{ display: 'flex', flexDirection: 'column', position: 'relative' }}>
                    <label style={labelStyle}>Product Type</label>
                    <select
                      value={productType}
                      onChange={(e) => {
                        setProductType(e.target.value);
                        updateProductProperties(e.target.value);
                      }}
                      style={inputStyle}
                    >
                      <option value="">Select Product Type</option>
                      <optgroup label="Vegetables">
                        <option value="artichokes-globe">Artichokes, Globe</option>
                        <option value="artichokes-jerusalem">Artichokes, Jerusalem</option>
                        <option value="asparagus">Asparagus</option>
                        <option value="beans-snap-green">Beans, Snap or Green</option>
                        <option value="beans-lima">Beans, Lima</option>
                        <option value="beans-dried">Beans, Dried</option>
                        <option value="beets-roots">Beets, Roots</option>
                        <option value="beets-bunch">Beets, Bunch</option>
                        <option value="broccoli">Broccoli</option>
                        <option value="brussels-sprouts">Brussels Sprouts</option>
                        <option value="cabbage-late">Cabbage, Late</option>
                        <option value="carrots-immature">Carrots, Topped (Immature)</option>
                        <option value="carrots-mature">Carrots, Topped (Mature)</option>
                        <option value="cauliflower">Cauliflower</option>
                        <option value="celeriac">Celeriac</option>
                        <option value="celery">Celery</option>
                        <option value="collards">Collards</option>
                        <option value="corn-sweet">Corn, Sweet</option>
                        <option value="cucumbers">Cucumbers</option>
                        <option value="eggplant">Eggplant</option>
                        <option value="endive-escarole">Endive (Escarole)</option>
                        <option value="garlic-dry">Garlic, Dry</option>
                        <option value="greens-leafy">Greens, Leafy</option>
                        <option value="horseradish">Horseradish</option>
                        <option value="kale">Kale</option>
                        <option value="kohlrabi">Kohlrabi</option>
                        <option value="leeks-green">Leeks, Green</option>
                        <option value="lettuce-head">Lettuce, Head</option>
                        <option value="mushrooms">Mushrooms</option>
                        <option value="okra">Okra</option>
                        <option value="onions-green">Onions, Green</option>
                        <option value="onions-dry-sets">Onions, Dry & Sets</option>
                        <option value="parsley">Parsley</option>
                        <option value="parsnips">Parsnips</option>
                        <option value="peas-green">Peas, Green</option>
                        <option value="peas-dried">Peas, Dried</option>
                        <option value="peppers-dried">Peppers, Dried</option>
                        <option value="peppers-sweet">Peppers, Sweet</option>
                        <option value="potatoes-early">Potatoes, Early</option>
                        <option value="potatoes-main-crop">Potatoes, Main Crop</option>
                        <option value="potatoes-sweet">Potatoes, Sweet</option>
                        <option value="pumpkins">Pumpkins</option>
                        <option value="radishes-spring">Radishes, Spring</option>
                        <option value="radishes-winter">Radishes, Winter</option>
                        <option value="rhubarb">Rhubarb</option>
                        <option value="rutabagas">Rutabagas</option>
                        <option value="salsify">Salsify</option>
                        <option value="seed-vegetable">Seed, Vegetable</option>
                        <option value="spinach">Spinach</option>
                        <option value="squash-summer">Squash, Summer</option>
                      </optgroup>
                      <optgroup label="Fruits & Melons">
                        <option value="apples">Apples</option>
                        <option value="apples-dried">Apples, Dried</option>
                        <option value="apricots">Apricots</option>
                        <option value="avocados">Avocados</option>
                        <option value="bananas">Bananas</option>
                        <option value="blackberries">Blackberries</option>
                        <option value="blueberries">Blueberries</option>
                        <option value="cantaloupes">Cantaloupes</option>
                        <option value="cherries-sour">Cherries, Sour</option>
                        <option value="cherries-sweet">Cherries, Sweet</option>
                        <option value="casaba-melons">Casaba Melons</option>
                        <option value="cranberries">Cranberries</option>
                        <option value="currants">Currants</option>
                        <option value="dates-cured">Dates, Cured</option>
                        <option value="dewberries">Dewberries</option>
                        <option value="figs-dried">Figs, Dried</option>
                        <option value="figs-fresh">Figs, Fresh</option>
                        <option value="gooseberries">Gooseberries</option>
                        <option value="grapefruit">Grapefruit</option>
                        <option value="grapes-american">Grapes, American</option>
                        <option value="grapes-vinifera">Grapes, Vinifera</option>
                        <option value="guavas">Guavas</option>
                        <option value="honeydew-melons">Honeydew Melons</option>
                        <option value="lemons">Lemons</option>
                        <option value="limes">Limes</option>
                        <option value="mangoes">Mangoes</option>
                        <option value="nectarines">Nectarines</option>
                        <option value="olives-fresh">Olives, Fresh</option>
                        <option value="oranges">Oranges</option>
                        <option value="papayas">Papayas</option>
                        <option value="peaches">Peaches</option>
                        <option value="peaches-dried">Peaches, Dried</option>
                        <option value="pears">Pears</option>
                        <option value="persian-melons">Persian Melons</option>
                        <option value="persimmons">Persimmons</option>
                        <option value="pineapples-ripe">Pineapples, Ripe</option>
                        <option value="plums">Plums</option>
                        <option value="pomegranates">Pomegranates</option>
                        <option value="prunes-fresh">Prunes, Fresh</option>
                        <option value="prunes-dried">Prunes, Dried</option>
                        <option value="quinces">Quinces</option>
                        <option value="raisins">Raisins</option>
                        <option value="raspberries-black">Raspberries (Black)</option>
                        <option value="raspberries-red">Raspberries (Red)</option>
                        <option value="strawberries">Strawberries</option>
                        <option value="tangerines">Tangerines</option>
                        <option value="watermelons">Watermelons</option>
                      </optgroup>
                      <optgroup label="Seafood (Fish)">
                        <option value="haddock">Haddock, Cod, Perch</option>
                        <option value="hake-whiting">Hake, Whiting</option>
                        <option value="halibut">Halibut</option>
                        <option value="herring-kippered">Herring (Kippered)</option>
                        <option value="herring-smoked">Herring (Smoked)</option>
                        <option value="mackerel">Mackerel</option>
                        <option value="menhaden">Menhaden</option>
                        <option value="salmon">Salmon</option>
                        <option value="tuna">Tuna</option>
                      </optgroup>
                    </select>
                  </div>


                </div>

                <div style={formGridStyle}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={labelStyle}>Specific Heat Above 32°F (Btu/lb·°F)</label>
                    <input
                      type="number"
                      value={specificHeatAbove}
                      onChange={(e) => setSpecificHeatAbove(parseFloat(e.target.value) || 0)}
                      min="0.1"
                      step="0.01"
                      readOnly={inputMode === 'auto'}
                      style={inputStyle}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={labelStyle}>Specific Heat Below 32°F (Btu/lb·°F)</label>
                    <input
                      type="number"
                      value={specificHeatBelow}
                      onChange={(e) => setSpecificHeatBelow(parseFloat(e.target.value) || 0)}
                      min="0.1"
                      step="0.01"
                      readOnly={inputMode === 'auto'}
                      style={inputStyle}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={labelStyle}>Input Temperature (°F)</label>
                    <input
                      type="number"
                      value={IncomingTemperature}
                      onChange={(e) => setIncomingTemperature(parseFloat(e.target.value) || 0)}
                      min="0"
                      step="1"
                      readOnly={inputMode === 'auto'}
                      style={inputStyle}
                    />
                  </div>
                </div>

                <div style={formGridStyle}>

                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={labelStyle}>Final Temperature (°C)</label>
                    <input
                      type="number"
                      value={FinalTemperature}
                      onChange={(e) => setFinalTemp(parseFloat(e.target.value) || 0)}
                      min="0.1"
                      step="0.1"
                      style={inputStyle}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={labelStyle}>Total Product Weight (kg) *</label>
                    <input
                      type="number"
                      value={productWeight}
                      onChange={(e) => setProductWeight(parseFloat(e.target.value) || 0)}
                      min="0"
                      style={inputStyle}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={labelStyle}>Product Loading per Day (kg)</label>
                    <input
                      type="number"
                      value={dailyLoading}
                      onChange={(e) => setDailyLoading(parseFloat(e.target.value) || 0)}
                      min="0"
                      style={inputStyle}
                    />
                  </div>
                </div>

                <h3 style={subHeadingStyle}>Infiltration Load</h3>
                <div style={formGridStyle}>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={labelStyle}>No Of Openings per Day</label>
                    <input
                      type="number"
                      value={NoofDoorsOpeningsperDay}
                      onChange={(e) => setNoofDoorsOpeningsperDay(parseInt(e.target.value) || 0)}
                      min="0"
                      style={inputStyle}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={labelStyle}>Air Changes per Hour</label>
                    <input
                      type="number"
                      value={airChanges}
                      onChange={(e) => setAirChanges(parseFloat(e.target.value) || 0)}
                      min="0"
                      step="0.5"
                      style={inputStyle}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={labelStyle}>Room Temp °F</label>
                    <input
                      type="number"
                      value={RoomTempF}
                      onChange={(e) => setRoomTempF(parseFloat(e.target.value) || 0)}
                      min="0"
                      max="50"
                      style={inputStyle}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={labelStyle}>Outside Air Temp °F</label>
                    <input
                      type="number"
                      value={OutsideAirTempF}
                      onChange={(e) => setOutsideAirTempF(parseFloat(e.target.value) || 0)}
                      min="-50"
                      max="130"
                      style={inputStyle}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={labelStyle}>Relative Humidity-RH (%)</label>
                    <input
                      type="number"
                      value={RelativeHumidityRH}
                      onChange={(e) => setRelativeHumidityRH(parseInt(e.target.value) || 0)}
                      min="0"
                      max="100"
                      style={inputStyle}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <label style={labelStyle}>Safety Factor (%)</label>
                    <input
                      type="number"
                      value={safetyFactor}
                      onChange={(e) => setSafetyFactor(parseInt(e.target.value) || 0)}
                      min="0"
                      max="50"
                      style={inputStyle}
                    />
                  </div>
                </div>

                <button
                  onClick={calculateHeatLoad}
                  style={primaryButtonStyle}
                >
                  Calculate Heat Load
                </button>
              </div>
            )}

            {/* Tab 4: Calculations */}
            {activeTab === 'calculations' && calculationData && (
              <div>
                <h2 style={sectionTitleStyle}>Heat Load Calculations</h2>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: '20px',
                  marginBottom: '30px'
                }}>
                  {[
                    { label: 'Total Heat Load', value: calculationData.totalHeatLoad.toFixed(2), unit: 'kW' },
                    { label: 'Cooling Capacity Required', value: calculationData.coolingCapacity.toFixed(2), unit: 'TR' },
                    { label: 'Peak Load', value: (calculationData.totalHeatLoad * 1.15).toFixed(2), unit: 'kW' },
                    { label: 'Room Volume', value: calculationData.roomVolume.toFixed(2), unit: 'm³' }
                  ].map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        background: 'linear-gradient(135deg, #f5f7fa 0%, #eef2f8 100%)',
                        color: '#1e3a5f',
                        padding: '25px',
                        borderRadius: '10px',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
                        borderLeft: '4px solid #2d5a8c',
                        transition: 'all 0.3s'
                      }}
                    >
                      <div style={{
                        fontSize: '0.85em',
                        opacity: 0.8,
                        marginBottom: '10px',
                        color: '#666',
                        textTransform: 'uppercase',
                        letterSpacing: '0.3px',
                        fontWeight: 600
                      }}>
                        {item.label}
                      </div>
                      <div style={{ fontSize: '2.2em', fontWeight: 800, color: '#2d5a8c' }}>
                        {item.value}
                      </div>
                      <div style={{
                        fontSize: '0.8em',
                        opacity: 0.75,
                        color: '#666',
                        marginTop: '5px'
                      }}>
                        {item.unit}
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                  gap: '25px',
                  alignItems: 'start'
                }}>
                  {chartData && (
                    <div style={{
                      background: '#f8f9fb',
                      padding: '20px',
                      borderRadius: '10px',
                      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
                      maxWidth: '350px', // Smaller chart size
                      margin: '0 auto', // Center if alone
                      border: '1px solid #e0e6f2'
                    }}>
                      <div style={{
                        fontSize: '1em',
                        color: '#1e3a5f',
                        marginBottom: '15px',
                        fontWeight: 700,
                        textAlign: 'center'
                      }}>
                        Heat Load Distribution
                      </div>
                      <Doughnut data={chartData} options={chartOptions} />
                    </div>
                  )}

                  <div style={{
                    background: '#ffffff',
                    padding: '25px',
                    borderRadius: '10px',
                    border: '1px solid #e0e6f2',
                    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)'
                  }}>
                    <div style={{
                      fontSize: '1.1em',
                      color: '#1e3a5f',
                      marginBottom: '20px',
                      fontWeight: 700,
                      borderBottom: '2px solid #f0f4f8',
                      paddingBottom: '10px'
                    }}>
                      Detailed Heat Load Breakdown
                    </div>
                    {[
                      { label: 'Transmission Load', value: calculationData.transmissionLoad },
                      { label: 'Internal Electrical Load', value: calculationData.internalLoad },
                      { label: 'Personnel Load', value: calculationData.personnelLoad },
                      { label: 'Product Cooling Load', value: calculationData.productLoad },
                      { label: 'Infiltration Load', value: calculationData.infiltrationLoad },
                      { label: 'Safety Factor', value: calculationData.safetyLoad }
                    ].map((item, idx) => (
                      <div
                        key={idx}
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '12px 0',
                          borderBottom: '1px solid #f0f4f8'
                        }}
                      >
                        <span style={{ color: '#555', fontWeight: 500 }}>{item.label}</span>
                        <span style={{ fontWeight: 700, color: '#2d5a8c', fontSize: '1.1em' }}>{item.value.toFixed(3)} kW</span>
                      </div>
                    ))}
                    <div style={{
                      marginTop: '20px',
                      paddingTop: '15px',
                      borderTop: '2px solid #e0e6f2',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}>
                      <span style={{ color: '#1e3a5f', fontWeight: 700, fontSize: '1.1em' }}>TOTAL LOAD</span>
                      <span style={{ fontWeight: 800, color: '#1e3a5f', fontSize: '1.3em' }}>{calculationData.totalHeatLoad.toFixed(2)} kW</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab('equipment')}
                  style={primaryButtonStyle}
                >
                  Select Equipment
                </button>
              </div>
            )}

            {/* Tab 5: Equipment Selection */}
            {activeTab === 'equipment' && calculationData && (
              <div>
                <h2 style={sectionTitleStyle}>Equipment Recommendations</h2>

                <div style={{
                  background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a8c 100%)',
                  padding: '25px',
                  borderRadius: '10px',
                  color: 'white',
                  marginBottom: '25px',
                  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
                }}>
                  <h3 style={{ margin: '0 0 15px 0', fontSize: '1.3em', fontWeight: 700 }}>
                    ⚙️ Equipment Selection Summary
                  </h3>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                    gap: '15px'
                  }}>
                    <div style={{
                      background: 'rgba(255,255,255,0.1)',
                      padding: '15px',
                      borderRadius: '8px'
                    }}>
                      <div style={{ fontSize: '0.9em', opacity: 0.9, marginBottom: '5px' }}>
                        Required Cooling Capacity
                      </div>
                      <div style={{ fontSize: '1.8em', fontWeight: 700 }}>
                        {calculationData.coolingCapacity.toFixed(2)} TR
                      </div>
                      <div style={{ fontSize: '0.85em', opacity: 0.8, marginTop: '3px' }}>
                        {calculationData.totalHeatLoad.toFixed(2)} kW
                      </div>
                    </div>
                    <div style={{
                      background: 'rgba(255,255,255,0.1)',
                      padding: '15px',
                      borderRadius: '8px'
                    }}>
                      <div style={{ fontSize: '0.9em', opacity: 0.9, marginBottom: '5px' }}>
                        Recommended Capacity (15% margin)
                      </div>
                      <div style={{ fontSize: '1.8em', fontWeight: 700 }}>
                        {(calculationData.coolingCapacity * 1.15).toFixed(2)} TR
                      </div>
                      <div style={{ fontSize: '0.85em', opacity: 0.8, marginTop: '3px' }}>
                        Peak load capacity
                      </div>
                    </div>
                  </div>
                </div>

                {generateEquipmentOptions().map((eq, index) => (
                  <div
                    key={eq.id}
                    style={{
                      background: '#f8f9fb',
                      border: '1px solid #e0e6f2',
                      borderRadius: '10px',
                      padding: '22px',
                      marginBottom: '18px',
                      borderLeft: '4px solid #2d5a8c',
                      transition: 'all 0.3s'
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '18px'
                    }}>
                      <div>
                        <div style={{ fontSize: '1.2em', fontWeight: 800, color: '#1e3a5f' }}>
                          #{index + 1} {eq.name}
                        </div>
                        <div style={{ fontSize: '0.85em', color: '#666', marginTop: '4px' }}>
                          {eq.features}
                        </div>
                      </div>
                      <span style={{
                        display: 'inline-block',
                        padding: '6px 12px',
                        background: '#2d5a8c',
                        color: '#ffffff',
                        borderRadius: '20px',
                        fontSize: '0.8em',
                        fontWeight: 700
                      }}>
                        {eq.efficiency}
                      </span>
                    </div>

                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(2, 1fr)',
                      gap: '15px',
                      marginBottom: '18px'
                    }}>
                      {[
                        { label: 'Compressor Type', value: eq.compressor },
                        { label: 'Cooling Capacity', value: `${eq.capacity.toFixed(2)} TR` },
                        { label: 'Power Consumption', value: `${eq.power.toFixed(2)} kW` },
                        { label: 'Condenser Type', value: eq.condenser },
                        { label: 'Evaporator Type', value: eq.evaporator },
                        { label: 'Refrigerant', value: eq.refrigerant },
                        { label: 'Estimated Cost', value: `₹${(eq.cost / 100000).toFixed(2)}L`, color: '#d97706' },
                        { label: 'Warranty', value: eq.warranty }
                      ].map((item, idx) => (
                        <div
                          key={idx}
                          style={{
                            padding: '12px',
                            background: '#ffffff',
                            borderRadius: '8px',
                            borderLeft: '3px solid #2d5a8c'
                          }}
                        >
                          <div style={{
                            fontSize: '0.8em',
                            color: '#666',
                            marginBottom: '5px',
                            textTransform: 'uppercase',
                            letterSpacing: '0.3px',
                            fontWeight: 700
                          }}>
                            {item.label}
                          </div>
                          <div style={{
                            fontSize: '1.1em',
                            fontWeight: 700,
                            color: item.color || '#2d5a8c'
                          }}>
                            {item.value}
                          </div>
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={() => {
                        setSelectedEquipment({
                          id: eq.id,
                          name: eq.name,
                          capacity: eq.capacity.toFixed(2),
                          refrigerant: eq.refrigerant,
                          power: eq.power.toFixed(2),
                          selectedDate: new Date().toLocaleString()
                        });
                        setTimeout(() => setActiveTab('report'), 500);
                      }}
                      style={{
                        ...primaryButtonStyle,
                        background: '#2d5a8c',
                        marginTop: '10px'
                      }}
                    >
                      Select This Unit
                    </button>
                  </div>
                ))}
              </div>
            )}




            {/* Tab: History */}
            {activeTab === 'history' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', borderBottom: '2px solid #e0e6f2', paddingBottom: '15px' }}>
                  <h2 style={{ color: '#1e3a5f', margin: 0, fontWeight: 700, fontSize: '2em' }}>
                    Calculation History
                  </h2>
                  {history.length > 0 && (
                    <button
                      onClick={clearHistory}
                      style={{
                        padding: '8px 16px',
                        background: '#dc3545',
                        color: 'white',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '0.9em',
                        fontWeight: 600
                      }}
                    >
                      Clear All History
                    </button>
                  )}
                </div>

                {history.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '40px', color: '#666', fontStyle: 'italic' }}>
                    No calculation history found. Run a calculation to save it automatically.
                  </div>
                ) : (
                  <div style={{ display: 'grid', gap: '20px' }}>
                    {history.map(item => (
                      <div key={item.id} style={{
                        background: '#f8f9fb',
                        border: '1px solid #e0e6f2',
                        borderRadius: '10px',
                        padding: '20px',
                        borderLeft: '4px solid #1e3a5f',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                      }}>
                        <div style={{ flex: 1 }}>
                          <div style={{ display: 'flex', gap: '15px', alignItems: 'baseline', marginBottom: '8px' }}>
                            <span style={{ fontWeight: 700, fontSize: '1.1em', color: '#1e3a5f' }}>
                              {item.inputs.projectName || 'Untitled Project'}
                            </span>
                            <span style={{ fontSize: '0.85em', color: '#666' }}>
                              {item.timestamp}
                            </span>
                          </div>
                          <div style={{ fontSize: '0.9em', color: '#555', display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                            <span><strong>Customer:</strong> {item.inputs.customerName || 'N/A'}</span>
                            <span><strong>Room:</strong> {item.inputs.roomName || 'N/A'} ({item.inputs.roomType})</span>
                            {item.owner_name && (
                              <span style={{ color: '#64748b', background: '#f1f5f9', padding: '2px 8px', borderRadius: '4px', fontSize: '0.9em', fontWeight: 600 }}>
                                👤 {item.owner_name}
                              </span>
                            )}
                            <span style={{ color: '#2d5a8c', fontWeight: 600 }}>
                              Load: {item.results.totalHeatLoad.toFixed(2)} kW ({item.results.coolingCapacity.toFixed(2)} TR)
                            </span>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '10px' }}>
                          <button
                            onClick={() => loadHistoryItem(item)}
                            style={{
                              padding: '8px 16px',
                              background: '#2d5a8c',
                              color: 'white',
                              border: 'none',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontWeight: 600,
                              fontSize: '0.9em'
                            }}
                          >
                            Load
                          </button>
                          <button
                            onClick={() => deleteHistoryItem(item.id)}
                            style={{
                              padding: '8px 12px',
                              background: '#fff',
                              color: '#dc3545',
                              border: '1px solid #dc3545',
                              borderRadius: '6px',
                              cursor: 'pointer',
                              fontWeight: 600,
                              fontSize: '0.9em'
                            }}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Hidden PDF Report Template - Matches User's Requested Format */}
            {/* Hidden PDF Report Template - Professional Single Page Format */}
            <div style={{ position: 'absolute', left: '-9999px', top: 0, width: '210mm', background: 'white' }}>
              <div ref={pdfRef} style={{ padding: '20px', fontFamily: "'Segoe UI', 'Helvetica Neue', Arial, sans-serif", color: '#333', fontSize: '11pt', lineHeight: '1.4' }}>
                {/* PDF Header - Stacked Layout: Logo Top, Title Below */}
                <div style={{ marginBottom: '20px', borderBottom: '2px solid #1e3a5f', paddingBottom: '10px' }}>
                  {/* Row 1: Logo and Date */}
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <div style={{ width: '200px' }}>
                      <img src="/gladminds-logo.png" alt="Logo" style={{ height: '45px', display: 'block' }} />
                    </div>
                    <div style={{ fontSize: '9pt', color: '#999' }}>
                      {new Date().toLocaleDateString()}
                    </div>
                  </div>

                  {/* Row 2: Centered Title */}
                  <div style={{ textAlign: 'center' }}>
                    <h1 style={{ color: '#1e3a5f', fontSize: '18px', fontWeight: 800, margin: '0 0 5px 0', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Refrigeration Heat Load Report</h1>
                    <div style={{ color: '#64748b', fontSize: '10pt', fontWeight: 500 }}>Technical Analysis & Assessment</div>
                  </div>
                </div>

                {/* PDF Customer Info */}
                <h3 style={{ background: '#f1f5f9', padding: '8px 10px', color: '#1e3a5f', fontSize: '11pt', fontWeight: 700, margin: '0 0 10px 0', borderLeft: '4px solid #1e3a5f' }}>
                  PROJECT DETAIL IDENTIFICATION
                </h3>
                {calculationData && (
                  <table style={{ width: '100%', marginBottom: '20px', fontSize: '10pt', borderCollapse: 'collapse' }}>
                    <tbody>
                      <tr>
                        <td style={{ width: '15%', color: '#666', padding: '4px 0' }}>Customer:</td>
                        <td style={{ width: '35%', fontWeight: 600, padding: '4px 0' }}>{customerName || '-'}</td>
                        <td style={{ width: '15%', color: '#666', padding: '4px 0' }}>Project:</td>
                        <td style={{ width: '35%', fontWeight: 600, padding: '4px 0' }}>{projectName || '-'}</td>
                      </tr>
                      <tr>
                        <td style={{ color: '#666', padding: '4px 0' }}>Company:</td>
                        <td style={{ fontWeight: 600, padding: '4px 0' }}>{companyName || '-'}</td>
                        <td style={{ color: '#666', padding: '4px 0' }}>Location:</td>
                        <td style={{ fontWeight: 600, padding: '4px 0' }}>{projectLocation || '-'}</td>
                      </tr>
                      <tr>
                        <td style={{ color: '#666', padding: '4px 0' }}>Contact:</td>
                        <td style={{ fontWeight: 600, padding: '4px 0' }}>{contactNumber || '-'}</td>
                        <td style={{ color: '#666', padding: '4px 0' }}>Email:</td>
                        <td style={{ fontWeight: 600, padding: '4px 0' }}>{emailAddress || '-'}</td>
                      </tr>
                    </tbody>
                  </table>
                )}

                {/* PDF Summary & Specs */}
                <h3 style={{ background: '#f1f5f9', padding: '8px 10px', color: '#1e3a5f', fontSize: '11pt', fontWeight: 700, margin: '0 0 10px 0', borderLeft: '4px solid #1e3a5f' }}>
                  TECHNICAL SPECIFICATIONS
                </h3>
                {calculationData && (
                  <table style={{ width: '100%', marginBottom: '20px', fontSize: '10pt', borderCollapse: 'collapse' }}>
                    <tbody>
                      <tr style={{ borderBottom: '1px solid #eee' }}>
                        <td style={{ padding: '6px 0', color: '#444' }}>Room Dimensions</td>
                        <td style={{ padding: '6px 0', fontWeight: 700, textAlign: 'right' }}>{length}m x {width}m x {height}m ({calculationData.roomVolume.toFixed(2)} m³)</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid #eee' }}>
                        <td style={{ padding: '6px 0', color: '#444' }}>Design Temperature</td>
                        <td style={{ padding: '6px 0', fontWeight: 700, textAlign: 'right' }}>{storageTemp}°F (Ambient: {OutsideAirTempF}°F)</td>
                      </tr>
                      <tr style={{ borderBottom: '1px solid #eee' }}>
                        <td style={{ padding: '6px 0', color: '#444' }}>Insulation Spec</td>
                        <td style={{ padding: '6px 0', fontWeight: 700, textAlign: 'right' }}>{calculationData.materialType} - {calculationData.thickness}mm (U: {calculationData.uValue.toFixed(3)})</td>
                      </tr>
                    </tbody>
                  </table>
                )}

                {/* PDF Analysis Layout: Side by Side (Breakdown Left, Chart Right) - Professional Engineering Style */}
                {calculationData && (
                  <div style={{ display: 'flex', gap: '20px', marginTop: '10px' }}>
                    {/* Left: Load Table */}
                    <div style={{ flex: 1 }}>
                      <h3 style={{ background: '#f1f5f9', padding: '8px 10px', color: '#1e3a5f', fontSize: '11pt', fontWeight: 700, margin: '0 0 10px 0', borderLeft: '4px solid #f59e0b' }}>
                        HEAT LOAD BREAKDOWN
                      </h3>
                      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10pt' }}>
                        <thead>
                          <tr style={{ borderBottom: '2px solid #e2e8f0' }}>
                            <th style={{ textAlign: 'left', padding: '5px', color: '#64748b', fontSize: '9pt' }}>COMPONENT</th>
                            <th style={{ textAlign: 'right', padding: '5px', color: '#64748b', fontSize: '9pt' }}>LOAD (kW)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {[
                            { l: 'Transmission Load', v: calculationData.transmissionLoad || 0, c: '#1e3a5f' },
                            { l: 'Internal Load', v: calculationData.internalLoad || 0, c: '#f59e0b' },
                            { l: 'Personnel Load', v: calculationData.personnelLoad || 0, c: '#10b981' },
                            { l: 'Product Load', v: calculationData.productLoad || 0, c: '#ef4444' },
                            { l: 'Infiltration Load', v: calculationData.infiltrationLoad || 0, c: '#8b5cf6' },
                            { l: 'Safety Factor', v: calculationData.safetyLoad || 0, c: '#64748b' }
                          ].map((x, i) => (
                            <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                              <td style={{ padding: '6px 5px', fontWeight: 500 }}>
                                <span style={{ display: 'inline-block', width: '8px', height: '8px', background: x.c, borderRadius: '50%', marginRight: '8px' }}></span>
                                {x.l}
                              </td>
                              <td style={{ textAlign: 'right', padding: '6px 5px', fontWeight: 700, color: '#1e3a5f' }}>{x.v.toFixed(3)}</td>
                            </tr>
                          ))}
                          {/* Totals Row */}
                          <tr style={{ borderTop: '2px solid #cbd5e1', background: '#f8fafc' }}>
                            <td style={{ padding: '8px 5px', fontWeight: 800, color: '#1e3a5f' }}>TOTAL HEAT LOAD</td>
                            <td style={{ textAlign: 'right', padding: '8px 5px', fontWeight: 800, color: '#1e3a5f' }}>{calculationData.totalHeatLoad ? calculationData.totalHeatLoad.toFixed(2) : '0.00'} kW</td>
                          </tr>
                          <tr style={{ background: '#f0f9ff' }}>
                            <td style={{ padding: '8px 5px', fontWeight: 800, color: '#0369a1' }}>REQUIRED CAPACITY</td>
                            <td style={{ textAlign: 'right', padding: '8px 5px', fontWeight: 800, color: '#0369a1' }}>{calculationData.coolingCapacity ? calculationData.coolingCapacity.toFixed(2) : '0.00'} TR</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* Right: Chart */}
                    <div style={{ width: '280px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                      <div style={{ width: '100%', maxWidth: '250px' }}>
                        {chartData && <Doughnut data={chartData} options={{ ...chartOptions, animation: false, plugins: { ...chartOptions.plugins, legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 9 } } } } }} />}
                      </div>
                      <div style={{ marginTop: '10px', fontSize: '9pt', color: '#64748b', textAlign: 'center' }}>
                        Load Distribution Analysis
                      </div>
                    </div>
                  </div>
                )}

                {/* Footer Disclaimer */}
                <div style={{ marginTop: '30px', borderTop: '1px solid #e2e8f0', paddingTop: '10px', fontSize: '8pt', color: '#94a3b8', textAlign: 'center' }}>
                  This report is computer-generated based on ASHRAE standard calculations. Verification of site conditions is recommended before equipment selection.
                </div>
              </div>
            </div>

            {/* Tab 6: Report */}
            {activeTab === 'report' && calculationData && (
              <div>
                <div ref={reportRef} style={{
                  background: '#ffffff',
                  padding: '30px',
                  borderRadius: '10px',
                  marginBottom: '20px',
                  border: '1px solid #e0e6f2',
                  fontSize: '14px'
                }}>
                  <div style={{
                    position: 'relative',
                    textAlign: 'center',
                    marginBottom: '20px',
                    paddingBottom: '15px',
                    borderBottom: '2px solid #d0dae8'
                  }}>
                    <h2 style={{ color: '#1e3a5f', margin: 0, fontSize: '1.8em', fontWeight: 700 }}>
                      Refrigeration Heat Load Report
                    </h2>
                    <p style={{ color: '#666', margin: '5px 0 0 0', fontSize: '0.9em' }}>
                      Professional Heat Load Analysis Report
                    </p>
                    <p style={{ color: '#999', margin: '5px 0 0 0', fontSize: '0.8em' }}>
                      Generated: {new Date().toLocaleString()}
                    </p>
                  </div>

                  <h3 style={{
                    color: '#1e3a5f',
                    borderBottom: '1px solid #d0dae8',
                    paddingBottom: '5px',
                    marginBottom: '10px',
                    fontWeight: 700,
                    fontSize: '1.1em'
                  }}>
                    CUSTOMER & PROJECT INFORMATION
                  </h3>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, 1fr)',
                    gap: '10px',
                    color: '#333',
                    lineHeight: '1.4',
                    marginBottom: '15px'
                  }}>
                    <div>
                      <p style={{ margin: '3px 0' }}><strong>Customer Name:</strong> {customerName}</p>
                      <p style={{ margin: '3px 0' }}><strong>Company Name:</strong> {companyName}</p>
                      <p style={{ margin: '3px 0' }}><strong>Contact:</strong> +91 {contactNumber}</p>
                    </div>
                    <div>
                      <p style={{ margin: '3px 0' }}><strong>Email:</strong> {emailAddress}</p>
                      <p style={{ margin: '3px 0' }}><strong>Project Name:</strong> {projectName}</p>
                      <p style={{ margin: '3px 0' }}><strong>Location:</strong> {projectLocation}</p>
                    </div>
                  </div>

                  <h3 style={{
                    color: '#1e3a5f',
                    borderBottom: '1px solid #d0dae8',
                    paddingBottom: '5px',
                    marginBottom: '10px',
                    fontWeight: 700,
                    fontSize: '1.1em'
                  }}>
                    PROJECT SUMMARY
                  </h3>
                  <div style={{ color: '#333', lineHeight: '1.4', marginBottom: '15px' }}>
                    <p style={{ margin: '3px 0' }}><strong>Room Type:</strong> {calculationData.roomType}</p>
                    <p style={{ margin: '3px 0' }}><strong>Dimensions:</strong> {length}m × {width}m × {height}m</p>
                    <p style={{ margin: '3px 0' }}><strong>Volume:</strong> {calculationData.roomVolume.toFixed(2)} m³</p>
                    <p style={{ margin: '3px 0' }}><strong>Insulation Material:</strong> {calculationData.materialType} ({calculationData.thickness}mm)</p>
                    <p style={{ margin: '3px 0' }}><strong>U-Value:</strong> {calculationData.uValue.toFixed(3)} W/m²K</p>
                  </div>

                  <h3 style={{
                    color: '#1e3a5f',
                    borderBottom: '1px solid #d0dae8',
                    paddingBottom: '5px',
                    marginBottom: '10px',
                    fontWeight: 700,
                    fontSize: '1.1em'
                  }}>
                    HEAT LOAD RESULTS
                  </h3>
                  <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '15px', fontSize: '0.95em' }}>
                    <thead>
                      <tr style={{ background: '#eef2f8', borderBottom: '1px solid #d0dae8' }}>
                        <th style={{ padding: '6px', textAlign: 'left', fontWeight: 700, color: '#1e3a5f' }}>
                          Component
                        </th>
                        <th style={{ padding: '6px', textAlign: 'right', fontWeight: 700, color: '#1e3a5f' }}>
                          Value (kW)
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        { label: 'Transmission Load', value: calculationData.transmissionLoad },
                        { label: 'Internal Load', value: calculationData.internalLoad },
                        { label: 'Personnel Load', value: calculationData.personnelLoad },
                        { label: 'Product Load', value: calculationData.productLoad },
                        { label: 'Infiltration Load', value: calculationData.infiltrationLoad },
                        { label: 'Safety Factor', value: calculationData.safetyLoad }
                      ].map((item, idx) => (
                        <tr key={idx} style={{
                          borderBottom: '1px solid #e0e6f2',
                          background: idx % 2 === 0 ? '#ffffff' : '#f8f9fb'
                        }}>
                          <td style={{ padding: '5px 6px' }}>{item.label}</td>
                          <td style={{ padding: '5px 6px', textAlign: 'right', color: '#2d5a8c' }}>
                            {item.value.toFixed(3)}
                          </td>
                        </tr>
                      ))}
                      <tr style={{ background: '#b0c6e0' }}>
                        <td style={{ padding: '8px 6px' }}>
                          <strong>TOTAL HEAT LOAD</strong>
                        </td>
                        <td style={{ padding: '8px 6px', textAlign: 'right' }}>
                          <strong>{calculationData.totalHeatLoad.toFixed(2)} kW</strong>
                        </td>
                      </tr>
                      <tr style={{ background: '#c4d0e0' }}>
                        <td style={{ padding: '8px 6px' }}>
                          <strong>COOLING CAPACITY (TR)</strong>
                        </td>
                        <td style={{ padding: '8px 6px', textAlign: 'right' }}>
                          <strong>{calculationData.coolingCapacity.toFixed(2)} TR</strong>
                        </td>
                      </tr>
                    </tbody>
                  </table>

                  {selectedEquipment && (
                    <>
                      <h3 style={{
                        color: '#1e3a5f',
                        borderBottom: '1px solid #d0dae8',
                        paddingBottom: '5px',
                        marginBottom: '10px',
                        fontWeight: 700,
                        fontSize: '1.1em'
                      }}>
                        SELECTED EQUIPMENT
                      </h3>
                      <div style={{
                        background: '#d1fae5',
                        padding: '10px',
                        borderRadius: '6px',
                        borderLeft: '3px solid #059669',
                        color: '#065f46',
                        lineHeight: '1.4',
                        marginBottom: '15px'
                      }}>
                        <p style={{ margin: '3px 0' }}><strong>Equipment:</strong> {selectedEquipment.name}</p>
                        <p style={{ margin: '3px 0' }}><strong>Capacity:</strong> {selectedEquipment.capacity} TR</p>
                        <p style={{ margin: '3px 0' }}><strong>Power Consumption:</strong> {selectedEquipment.power} kW</p>
                        <p style={{ margin: '3px 0' }}><strong>Refrigerant:</strong> {selectedEquipment.refrigerant}</p>
                        <p style={{ margin: '3px 0' }}><strong>Selection Date:</strong> {selectedEquipment.selectedDate}</p>
                      </div>
                    </>
                  )}

                  <h3 style={{
                    color: '#1e3a5f',
                    borderBottom: '1px solid #d0dae8',
                    paddingBottom: '5px',
                    marginBottom: '10px',
                    fontWeight: 700,
                    fontSize: '1.1em'
                  }}>
                    RECOMMENDATIONS
                  </h3>
                  <div style={{
                    background: '#eef2f8',
                    padding: '10px',
                    borderRadius: '6px',
                    borderLeft: '3px solid #2d5a8c',
                    color: '#333',
                    lineHeight: '1.4'
                  }}>
                    <ul style={{ marginLeft: '15px', marginBottom: '5px' }}>
                      <li style={{ marginBottom: '3px' }}>Required cooling capacity: <strong>{calculationData.coolingCapacity.toFixed(2)} TR ({calculationData.totalHeatLoad.toFixed(2)} kW)</strong></li>
                      <li style={{ marginBottom: '3px' }}>Peak load capacity requirement: <strong>{(calculationData.coolingCapacity * 1.15).toFixed(2)} TR</strong> (with 15% safety margin)</li>
                      <li style={{ marginBottom: '3px' }}>Select equipment with capacity ≥ <strong>{(calculationData.coolingCapacity * 1.15).toFixed(2)} TR</strong></li>
                      <li style={{ marginBottom: '3px' }}>Insulation: {calculationData.materialType} provides optimal thermal resistance</li>
                      <li style={{ marginBottom: '3px' }}>Recommend equipment with A+ or higher energy efficiency rating</li>
                    </ul>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '12px', marginTop: '25px' }}>
                  <button
                    onClick={downloadPDF}
                    style={primaryButtonStyle}
                  >
                    Download Report PDF
                  </button>
                  <button
                    onClick={() => setActiveTab('calculations')}
                    style={{
                      ...primaryButtonStyle,
                      background: '#e8eef5',
                      color: '#2d5a8c',
                      border: '1px solid #d0dae8'
                    }}
                  >
                    Back to Calculations
                  </button>
                </div>
              </div>
            )}

            {/* Tab 7: Reference */}
            {activeTab === 'reference' && (
              <div>
                <h2 style={sectionTitleStyle}>Reference Material Standards</h2>
                <p style={{ marginBottom: '30px', color: '#666', lineHeight: '1.6' }}>
                  Complete reference library including ASHRAE standards, insulation properties, transmission factors,
                  air changes, product properties, and essential HVAC data for professional refrigeration calculations.
                </p>
                {/* TABLE 1: Insulation Material Properties */}
                <div style={cardStyle}>
                  <h3 style={tableTitleStyle}>Table 1: "U" Values of Various Insulations</h3>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={tableStyle}>
                      <thead>
                        <tr style={{ background: '#1e3a5f', color: 'white' }}>
                          <th style={thStyle}>Material</th>
                          <th style={thStyle}>Thickness (Inches)</th>
                          <th style={thStyle}>R-Value</th>
                          <th style={thStyle}>U-Value (Btu/h·ft²·°F)</th>
                          <th style={thStyle}>Typical Use</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          ['Polyurethane Foam', '1', '6.25', '0.16', 'Thin'],
                          ['', '2', '12.5', '0.08', 'Light'],
                          ['', '3', '18.75', '0.055', 'Standard'],
                          ['', '4', '25.0', '0.04', 'Good'],
                          ['', '5', '31.25', '0.032', 'Heavy'],
                          ['', '6', '37.5', '0.027', 'Heavy'],
                          ['', '8', '50.0', '0.02', 'Ultra'],
                          ['Polystyrene Foam (Styrofoam)', '1', '5.0', '0.20', 'Thin'],
                          ['', '2', '10.0', '0.10', 'Light'],
                          ['', '3', '15.0', '0.07', 'Standard'],
                          ['', '4', '20.0', '0.05', 'Good'],
                          ['', '5', '25.0', '0.04', 'Heavy'],
                          ['', '6', '30.0', '0.035', 'Heavy'],
                          ['', '7', '40.0', '0.025', 'Ultra'],
                          ['Glass Fiber Batts', '1', '3.0', '0.33', 'Thin'],
                          ['', '2.5', '7.5', '0.15', 'Light'],
                          ['', '3.5', '10.5', '0.10', 'Standard'],
                          ['', '6', '18.0', '0.07', 'Good'],
                          ['Cork Board', '1', '3.3', '0.30', 'Thin'],
                          ['', '2', '6.6', '0.18', 'Light'],
                          ['', '3', '9.9', '0.10', 'Standard'],
                          ['', '6', '19.8', '0.06', 'Good'],
                          ['', '10', '33.0', '0.01', 'Ultra'],
                        ].map((row, idx) => (
                          <tr key={idx} style={{ background: idx % 2 === 0 ? '#ffffff' : '#f8f9fb' }}>
                            {row.map((cell, cellIdx) => (
                              <td key={cellIdx} style={tdStyle}>
                                {cellIdx === 0 && cell ? <strong>{cell}</strong> : cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* TABLE 2: Transmission Heat Gain Factors */}
                <div style={cardStyle}>
                  <h3 style={tableTitleStyle}>
                    Table 2: Transmission Heat Gain Factors (Btu/24Hours/Sq. Foot of Outside Surface)
                  </h3>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={tableStyle}>
                      <thead>
                        <tr style={{ background: '#1e3a5f', color: 'white' }}>
                          <th style={thStyle}>U-Value</th>
                          <th style={thStyle} colSpan={10}>Design Temperature Difference (°F)</th>
                        </tr>
                        <tr style={{ background: '#2d4a6f', color: 'white' }}>
                          <th style={thStyle}></th>
                          <th style={thStyle}>10</th>
                          <th style={thStyle}>20</th>
                          <th style={thStyle}>30</th>
                          <th style={thStyle}>40</th>
                          <th style={thStyle}>50</th>
                          <th style={thStyle}>60</th>
                          <th style={thStyle}>70</th>
                          <th style={thStyle}>80</th>
                          <th style={thStyle}>90</th>
                          <th style={thStyle}>100</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          ['0.010', '2.4', '4.8', '7.2', '9.6', '12.0', '14.4', '16.8', '19.2', '21.6', '24.0'],
                          ['0.020', '4.8', '9.6', '14.4', '19.2', '24.0', '28.8', '33.6', '38.4', '43.2', '48.0'],
                          ['0.025', '6.0', '12.0', '18.0', '24.0', '30.0', '36.0', '42.0', '48.0', '54.0', '60.0'],
                          ['0.030', '7.2', '14.4', '21.6', '28.8', '36.0', '43.2', '50.4', '57.6', '64.8', '72.0'],
                          ['0.035', '8.4', '16.8', '25.2', '33.6', '42.0', '50.4', '58.8', '67.2', '75.6', '84.0'],
                          ['0.040', '9.6', '19.2', '28.8', '38.4', '48.0', '57.6', '67.2', '76.8', '86.4', '96.0'],
                          ['0.045', '10.8', '21.6', '32.4', '43.2', '54.0', '64.8', '75.6', '86.4', '97.2', '108.0'],
                          ['0.050', '12.0', '24.0', '36.0', '48.0', '60.0', '72.0', '84.0', '96.0', '108.0', '120.0'],
                          ['0.055', '13.2', '26.4', '39.6', '52.8', '66.0', '79.2', '92.4', '105.6', '118.8', '132.0'],
                          ['0.060', '14.4', '28.8', '43.2', '57.6', '72.0', '86.4', '100.8', '115.2', '129.6', '144.0'],
                          ['0.070', '16.8', '33.6', '50.4', '67.2', '84.0', '100.8', '117.6', '134.4', '151.2', '168.0'],
                          ['0.080', '19.2', '38.4', '57.6', '76.8', '96.0', '115.2', '134.4', '153.6', '172.8', '192.0'],
                          ['0.090', '21.6', '43.2', '64.8', '86.4', '108.0', '129.6', '151.2', '172.8', '194.4', '216.0'],
                          ['0.100', '24.0', '48.0', '72.0', '96.0', '120.0', '144.0', '168.0', '192.0', '216.0', '240.0'],
                          ['0.200', '48.0', '96.0', '144.0', '192.0', '240.0', '288.0', '336.0', '384.0', '432.0', '480.0'],
                          ['0.300', '72.0', '144.0', '216.0', '288.0', '360.0', '432.0', '504.0', '576.0', '648.0', '720.0'],
                          ['0.500', '120.0', '240.0', '360.0', '480.0', '600.0', '720.0', '840.0', '960.0', '1080.0', '1200.0'],
                          ['1.000', '240.0', '480.0', '720.0', '960.0', '1200.0', '1440.0', '1680.0', '1920.0', '2160.0', '2400.0'],
                        ].map((row, idx) => (
                          <tr key={idx} style={{ background: idx % 2 === 0 ? '#ffffff' : '#f8f9fb' }}>
                            {row.map((cell, cellIdx) => (
                              <td key={cellIdx} style={tdStyle}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div style={noteStyle}>
                    <strong>Note:</strong> For temperature differences greater than 100°F, multiply the factor for 100°F by the ratio of actual temperature difference to 100°F.
                  </div>
                </div>

                {/* TABLE 3: Average Air Changes Per 24 Hours */}
                <div style={cardStyle}>
                  <h3 style={tableTitleStyle}>Table 3: Average Air Changes Per 24 Hours</h3>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={tableStyle}>
                      <thead>
                        <tr style={{ background: '#1e3a5f', color: 'white' }}>
                          <th style={thStyle} colSpan={2}>Storage Rooms Below 32°F</th>
                          <th style={thStyle} colSpan={2}>Storage Rooms Above 32°F</th>
                        </tr>
                        <tr style={{ background: '#2d4a6f', color: 'white' }}>
                          <th style={thStyle}>Volume (Cubic Feet)</th>
                          <th style={thStyle}>Air Changes / 24 Hrs</th>
                          <th style={thStyle}>Volume (Cubic Feet)</th>
                          <th style={thStyle}>Air Changes / 24 Hrs</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          ['250', '30.0', '250', '38.0'],
                          ['300', '26.5', '300', '34.5'],
                          ['400', '23.5', '400', '29.5'],
                          ['500', '20.0', '500', '26.0'],
                          ['600', '17.5', '600', '23.0'],
                          ['800', '15.0', '800', '20.0'],
                          ['1,000', '13.5', '1,000', '17.5'],
                          ['1,500', '12.3', '1,500', '14.0'],
                          ['2,000', '11.9', '2,000', '12.0'],
                          ['3,000', '7.8', '3,000', '9.5'],
                          ['4,000', '6.0', '4,000', '8.2'],
                          ['5,000', '5.6', '5,000', '7.2'],
                          ['6,000', '5.2', '6,000', '6.5'],
                          ['8,000', '4.5', '8,000', '5.5'],
                          ['10,000', '4.0', '10,000', '4.9'],
                          ['15,000', '2.8', '15,000', '3.9'],
                          ['20,000', '2.5', '20,000', '3.5'],
                          ['25,000', '2.2', '25,000', '3.0'],
                          ['30,000', '2.0', '30,000', '2.7'],
                          ['40,000', '1.8', '40,000', '2.3'],
                          ['50,000', '1.5', '50,000', '2.0'],
                          ['75,000', '1.2', '75,000', '1.6'],
                          ['100,000', '1.0', '100,000', '1.4'],
                        ].map((row, idx) => (
                          <tr key={idx} style={{ background: idx % 2 === 0 ? '#ffffff' : '#f8f9fb' }}>
                            {row.map((cell, cellIdx) => (
                              <td key={cellIdx} style={tdStyle}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div style={noteStyle}>
                    <strong>Note:</strong> For storage rooms with anterooms reduce values by 50%; for heavy usage rooms, increase values by 2x. Source: ASHRAE Handbook of Fundamentals, 1989.
                  </div>
                </div>

                {/* TABLE 4: Heat Removed in Cooling Air - Below 32°F */}
                <div style={cardStyle}>
                  <h3 style={tableTitleStyle}>
                    Table 4: Heat Removed in Cooling Air to Storage Room Conditions (Btu per cu. ft.)
                  </h3>
                  <h4 style={{ ...tableTitleStyle, fontSize: '16px', marginTop: '16px' }}>
                    In Rooms Below 32°F
                  </h4>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={tableStyle}>
                      <thead>
                        <tr style={{ background: '#1e3a5f', color: 'white' }}>
                          <th style={thStyle}>Room Temp °F</th>
                          <th style={thStyle} colSpan={2}>Outside Air 40°F</th>
                          <th style={thStyle} colSpan={2}>Outside Air 50°F</th>
                          <th style={thStyle} colSpan={2}>Outside Air 70°F</th>
                          <th style={thStyle} colSpan={2}>Outside Air 90°F</th>
                        </tr>
                        <tr style={{ background: '#2d4a6f', color: 'white' }}>
                          <th style={thStyle}></th>
                          <th style={thStyle}>70% RH</th>
                          <th style={thStyle}>80% RH</th>
                          <th style={thStyle}>70% RH</th>
                          <th style={thStyle}>80% RH</th>
                          <th style={thStyle}>50% RH</th>
                          <th style={thStyle}>60% RH</th>
                          <th style={thStyle}>50% RH</th>
                          <th style={thStyle}>60% RH</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          ['30', '0.21', '0.26', '0.55', '0.62', '1.09', '1.21', '2.05', '2.31'],
                          ['25', '0.37', '0.43', '0.71', '0.78', '1.19', '1.36', '2.20', '2.46'],
                          ['20', '0.52', '0.58', '0.86', '0.93', '1.39', '1.51', '2.33', '2.60'],
                          ['15', '0.66', '0.72', '1.00', '1.07', '1.50', '1.63', '2.46', '2.72'],
                          ['10', '0.80', '0.85', '1.13', '1.20', '1.63', '1.75', '2.58', '2.84'],
                          ['5', '0.92', '0.97', '1.25', '1.32', '1.74', '1.87', '2.69', '2.95'],
                          ['0', '1.04', '1.09', '1.36', '1.43', '1.80', '1.98', '2.80', '3.06'],
                          ['-5', '1.15', '1.20', '1.47', '1.55', '1.92', '2.05', '2.90', '3.16'],
                          ['-10', '1.26', '1.31', '1.58', '1.65', '2.05', '2.18', '3.00', '3.26'],
                          ['-15', '1.37', '1.42', '1.69', '1.76', '2.15', '2.28', '3.10', '3.36'],
                          ['-20', '1.47', '1.52', '1.79', '1.86', '2.25', '2.38', '3.19', '3.46'],
                          ['-25', '1.57', '1.62', '1.89', '1.96', '2.35', '2.47', '3.29', '3.55'],
                          ['-30', '1.67', '1.72', '1.99', '2.06', '2.44', '2.56', '3.38', '3.64'],
                        ].map((row, idx) => (
                          <tr key={idx} style={{ background: idx % 2 === 0 ? '#ffffff' : '#f8f9fb' }}>
                            {row.map((cell, cellIdx) => (
                              <td key={cellIdx} style={tdStyle}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <h4 style={{ ...tableTitleStyle, fontSize: '16px', marginTop: '24px' }}>
                    In Rooms Above 32°F
                  </h4>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={tableStyle}>
                      <thead>
                        <tr style={{ background: '#1e3a5f', color: 'white' }}>
                          <th style={thStyle}>Room Temp °F</th>
                          <th style={thStyle} colSpan={2}>Outside Air 70°F</th>
                          <th style={thStyle} colSpan={2}>Outside Air 85°F</th>
                          <th style={thStyle} colSpan={2}>Outside Air 90°F</th>
                          <th style={thStyle} colSpan={2}>Outside Air 95°F</th>
                        </tr>
                        <tr style={{ background: '#2d4a6f', color: 'white' }}>
                          <th style={thStyle}></th>
                          <th style={thStyle}>50% RH</th>
                          <th style={thStyle}>60% RH</th>
                          <th style={thStyle}>50% RH</th>
                          <th style={thStyle}>60% RH</th>
                          <th style={thStyle}>50% RH</th>
                          <th style={thStyle}>60% RH</th>
                          <th style={thStyle}>50% RH</th>
                          <th style={thStyle}>60% RH</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          ['65', '-', '-', '0.32', '0.52', '0.58', '0.81', '0.85', '1.12'],
                          ['60', '0.18', '0.18', '0.58', '0.78', '0.83', '1.06', '1.10', '1.37'],
                          ['55', '0.27', '0.27', '0.80', '1.00', '1.05', '1.28', '1.32', '1.59'],
                          ['50', '0.39', '0.51', '1.01', '1.21', '1.26', '1.49', '1.53', '1.79'],
                          ['45', '0.59', '0.72', '1.20', '1.40', '1.45', '1.68', '1.71', '1.98'],
                          ['40', '0.76', '0.89', '1.37', '1.57', '1.62', '1.85', '1.88', '2.15'],
                          ['35', '0.93', '1.06', '1.54', '1.74', '1.78', '2.01', '2.04', '2.31'],
                          ['30', '1.08', '1.21', '1.78', '2.01', '2.05', '2.31', '2.33', '2.64'],
                        ].map((row, idx) => (
                          <tr key={idx} style={{ background: idx % 2 === 0 ? '#ffffff' : '#f8f9fb' }}>
                            {row.map((cell, cellIdx) => (
                              <td key={cellIdx} style={tdStyle}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div style={noteStyle}>
                    <strong>Note:</strong> Data compiled from ASHRAE Handbook of Fundamentals, 1989. Used for calculating heat removal requirements when cooling outside air to storage conditions.
                  </div>
                </div>
                {/* TABLE 5: Requirements and Properties of Perishable Products */}
                <div style={cardStyle}>
                  <h3 style={tableTitleStyle}>
                    Table 5: Requirements and Properties of Perishable Products (Sample)
                  </h3>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={tableStyle}>
                      <thead>
                        <tr style={{ background: '#1e3a5f', color: 'white' }}>
                          <th style={thStyle}>Commodity</th>
                          <th style={thStyle}>Storage Temp °F</th>
                          <th style={thStyle}>Relative Humidity %</th>
                          <th style={thStyle}>Storage Life</th>
                          <th style={thStyle}>Water Content %</th>
                          <th style={thStyle}>Highest Freezing (°F)</th>
                          <th style={thStyle}>Specific Heat Above 32°F</th>
                          <th style={thStyle}>Specific Heat Below 32°F</th>
                          <th style={thStyle}>Latent Heat (Btu/lb)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {/* VEGETABLES */}
                        <tr style={{ background: '#e8eef5', fontWeight: 'bold', color: '#1e3a5f' }}>
                          <td colSpan={9} style={{ ...tdStyle, textAlign: 'center' }}>VEGETABLES</td>
                        </tr>
                        {[
                          ['Artichokes, Globe', '32', '95 - 100', '2 weeks', '84', '29.9', '0.87', '0.45', '120'],
                          ['Artichokes, Jerusalem', '32', '90 - 95', '5 months', '80', '27.5', '0.83', '0.44', '114'],
                          ['Asparagus', '32 - 36', '95 - 100', '2 - 3 weeks', '93', '30.9', '0.94', '0.48', '133'],
                          ['Beans, Snap or Green', '40 - 45', '95', '7 - 10 days', '89', '30.7', '0.91', '0.47', '127'],
                          ['Beans, Lima', '37 - 40', '95', '3 - 5 days', '67', '30.0', '0.73', '0.40', '94'],
                          ['Beans, Dried', '50', '70', '6 - 8 months', '11', '-', '0.32', '0.23', '-'],
                          ['Beets, Roots', '32', '95 - 100', '4 - 6 months', '88', '30.4', '0.90', '0.46', '126'],
                          ['Beets Bunch', '32', '95', ' 10-14 days', '-', '31.3', '-', '-', '-'],
                          ['Broccoli', '32', '95 - 100', '10 - 14 days', '90', '30.9', '0.92', '0.47', '130'],
                          ['Brussels Sprouts', '32', '95 - 100', '3 - 5 weeks', '85', '30.6', '0.88', '0.46', '122'],
                          ['Cabbage, Late', '32', '98 - 100', '5 - 6 months', '92', '30.4', '0.94', '0.47', '132'],
                          ['Carrots, Topped (Immature)', '32', '98-100', '4-6 weeks', '88', '29.5', '0.90', '0.46', '126'],
                          ['Carrots, Topped (Mature)', '32', '98 - 100', '5 - 9 months', '88', '29.5', '0.90', '0.46', '126'],
                          ['Cauliflower', '32', '95', '2 - 4 weeks', '92', '30.6', '0.93', '0.47', '132'],
                          ['Celeriac', '32', '95 - 100', '3 - 4 months', '88', '30.4', '0.91', '0.46', '126'],
                          ['Celery', '32', '98 - 100', '1 - 2 months', '94', '31.1', '0.95', '0.48', '135'],
                          ['Collards', '32', '95', '10-14 days', '87', '30.6', '0.90'],
                          ['Corn, Sweet', '32', '95 - 98', '4 - 8 days', '74', '30.9', '0.79', '0.42', '106'],
                          ['Cucumbers', '50 - 55', '95', '10 - 14 days', '96', '31.1', '0.97', '0.49', '137'],
                          ['Eggplant', '46 - 54', '90 - 95', '7 - 10 days', '93', '30.6', '0.94', '0.48', '133'],
                          ['Endive (Escarole)', '32', '95 - 100', '2 - 3 weeks', '93', '31.9', '0.94', '0.48', '133'],
                          ['Frozen Vegetables', '-10 - 0', '-', '6 - 12 months', '-', '-', '-', '-', '-'],
                          ['Garlic, Dry', '32', '65 - 70', '6 - 7 months', '61', '30.6', '0.69', '0.40', '89'],
                          ['Greens, Leafy', '32', '95 - 100', '10 - 14 days', '93', '31.5', '0.94', '0.48', '133'],
                          ['Horseradish', '30 - 32', '95 - 100', '10 - 12 months', '75', '28.7', '0.78', '0.42', '104'],
                          ['Kale', '32', '95', '3 - 4 weeks', '87', '31.1', '0.89', '0.46', '125'],
                          ['Kohlrabi', '32', '95', '2 - 4 weeks', '90', '30.2', '0.92', '0.47', '129'],
                          ['Leeks, Green', '32', '95', '1 - 3 months', '85', '30.7', '0.88', '0.46', '122'],
                          ['Lettuce, Head', '32 - 34', '95 - 100', '2 - 3 weeks', '95', '31.7', '0.96', '0.48', '136'],
                          ['Mushrooms', '32', '95', '3 - 4 days', '91', '30.4', '0.93', '0.47', '130'],
                          ['Okra', '45 - 55', '90 - 95', '7 - 10 days', '90', '28.7', '0.92', '0.46', '129'],
                          ['Onions, Green', '32', '95 - 100', '3 - 4 weeks', '89', '30.4', '0.91', '0.47', '127'],
                          ['Onions, Dry & Sets', '32', '65 - 75', '1 - 8 months', '88', '30.6', '0.90', '0.46', '126'],
                          ['Parsley', '32', '95 - 100', '1 - 2 months', '85', '30.0', '0.88', '0.45', '122'],
                          ['Parsnips', '32', '98 - 100', '4 - 6 months', '79', '30.4', '0.84', '0.44', '112'],
                          ['Peas, Green', '32', '95', '1 - 3 weeks', '74', '30.9', '0.79', '0.42', '106'],
                          ['Peas, Dried', '50', '70', '6 - 8 months', '12', '-', '0.30', '0.24', '-'],
                          ['Peppers, Dried', '32 - 50', '60 - 70', '6 months', '12', '-', '0.30', '0.24', '17'],
                          ['Peppers, Sweet', '45 - 50', '90 - 95', '2 - 3 weeks', '92', '30.7', '0.94', '0.47', '132'],
                          ['Potatoes, Early', '50 - 55', '90', '-', '81', '30.9', '0.85', '0.44', '116'],
                          ['Potatoes, Main Crop', '38 - 50', '90 - 95', '5 - 8 months', '78', '30.9', '0.82', '0.43', '111'],
                          ['Potatoes, Sweet', '55 - 61', '85 - 90', '4 - 7 months', '69', '29.7', '0.76', '0.41', '99'],
                          ['Pumpkins', '50 - 55', '50 - 75', '2 - 3 months', '91', '30.6', '0.92', '0.47', '130'],
                          ['Radishes, Spring', '32', '95', '3 - 4 weeks', '95', '30.7', '0.95', '0.48', '134'],
                          ['Radishes, Winter', '32', '95 - 100', '2 - 4 months', '95', '30.7', '0.95', '0.48', '134'],
                          ['Rhubarb', '32', '95', '2 - 4 weeks', '95', '30.3', '0.95', '0.48', '134'],
                          ['Rutabagas', '32', '98 - 100', '4 - 6 months', '89', '30.0', '0.91', '0.47', '127'],
                          ['Salsify', '32', '98 - 100', '2 - 4 months', '79', '30.0', '0.83', '0.44', '113'],
                          ['Seed, Vegetable', '32 - 50', '50 - 65', '10 - 12 months', '7 - 15', '-', '0.29', '0.23', '16'],
                          ['Spinach', '32', '95 - 98', '10 - 14 days', '93', '31.5', '0.94', '0.48', '133'],
                          ['Squash, Summer', '80 - 85', '-', '2 - 3 weeks', '93', '-', '0.94', '0.48', '133']
                        ].map((row, idx) => (
                          <tr key={`veg-${idx}`} style={{ background: idx % 2 === 0 ? '#ffffff' : '#f8f9fb' }}>
                            {row.map((cell, cellIdx) => (
                              <td key={cellIdx} style={tdStyle}>{cell}</td>
                            ))}
                          </tr>
                        ))}

                        {/* FRUITS & MELONS */}
                        <tr style={{ background: '#e8eef5', fontWeight: 'bold', color: '#1e3a5f' }}>
                          <td colSpan={9} style={{ ...tdStyle, textAlign: 'center' }}>FRUITS & MELONS</td>
                        </tr>
                        {[
                          ['Apples', '30 - 40', '90 - 95', '3 - 8 months', '84', '30.0', '0.87', '0.45', '121'],
                          ['Apples, dried', '32 - 41', '55 - 60', '5 - 8 months', '24', '-', '0.42', '0.27', '-'],
                          ['Apricots', '32', '90 - 95', '1 - 2 weeks', '85', '30.0', '0.88', '0.46', '122'],
                          ['Avocados', '40 - 55', '85 - 90', '2 - 4 weeks', '65', '31.5', '0.72', '0.40', '94'],
                          ['Bananas', '85 - 95', '75', '-', '-', '30.6', '0.80', '0.42', '108'],
                          ['Blackberries', '31 - 32', '90 - 95', '3 days', '85', '30.6', '0.88', '0.46', '122'],
                          ['Blueberries', '31 - 32', '90 - 95', '2 weeks', '82', '29.7', '0.86', '0.45', '118'],
                          ['Cantaloupes', '36 - 40', '95', '5 - 15 days', '92', '29.8', '0.93', '0.48', '132'],
                          ['Cherries, Sour', '31 - 32', '90 - 95', '3 - 7 days', '84', '29.0', '0.87', '0.45', '121'],
                          ['Cherries, Sweet', '30 - 31', '90 - 95', '2 - 3 weeks', '80', '28.8', '0.84', '0.44', '114'],
                          ['Casaba Melons', '45 - 50', '85 - 95', '4 - 6 weeks', '93', '30.0', '0.94', '0.48', '133'],
                          ['Cranberries', '36 - 40', '90 - 95', '2 - 4 months', '87', '30.4', '0.90', '0.46', '124'],
                          ['Currants', '31 - 32', '90 - 95', '10 - 14 days', '85', '30.2', '0.88', '0.45', '122'],
                          ['Dates, cured', '0 - 32', '75 or less', '6 - 12 months', '20', '3.7', '0.36', '0.26', '29'],
                          ['Dewberries', '31 - 32', '90 - 95', '3 days', '85', '29.7', '0.88', '0.45', '122'],
                          ['Figs, Dried', '32 - 40', '50 - 60', '9 - 12 months', '23', '-', '0.39', '0.27', '34'],
                          ['Figs, Fresh', '31 - 32', '85 - 90', '7 - 10 days', '78', '27.6', '0.82', '0.43', '112'],
                          ['Frozen Fruits', '-10 - 0', '90 - 95', '6 - 12 months', '-', '-', '-', '-', '-'],
                          ['Gooseberries', '31 - 32', '90 - 95', '2 - 4 weeks', '89', '30.0', '0.90', '0.46', '127'],
                          ['Grapefruit', '50 - 60', '85 - 90', '6 - 10 weeks', '89', '30.0', '0.90', '0.46', '127'],
                          ['Grapes, American', '31 - 32', '85 - 90', '2 - 8 weeks', '82', '29.7', '0.86', '0.45', '118'],
                          ['Grapes, Vinifera', '31', '90 - 95', '3 - 6 months', '82', '28.1', '0.86', '0.45', '118'],
                          ['Guavas', '41 - 50', '90', '2 - 3 weeks', '83', '-', '0.86', '0.45', '119'],
                          ['Honeydew Melons', '45 - 50', '90 - 95', '3 - 4 weeks', '93', '30.4', '0.94', '0.48', '133'],
                          ['Lemons', '32 - 50', '85 - 90', '1 - 6 months', '89', '29.4', '0.91', '0.46', '127'],
                          ['Limes', '48 - 50', '85 - 90', '6 - 8 weeks', '86', '29.1', '0.89', '0.46', '123'],
                          ['Mangoes', '55', '85 - 90', '2 - 3 weeks', '81', '30.4', '0.85', '0.44', '117'],
                          ['Nectarines', '31 - 32', '90', '2 - 4 weeks', '82', '30.4', '0.86', '0.44', '118'],
                          ['Olives, Fresh', '41 - 50', '85 - 90', '4 - 6 weeks', '75', '29.4', '0.80', '0.42', '108'],
                          ['Oranges', '32 - 48', '85 - 90', '3 - 12 weeks', '87', '30.6', '0.90', '0.46', '124'],
                          ['Papayas', '45', '85 - 90', '1 - 3 weeks', '91', '30.6', '0.82', '0.47', '130'],
                          ['Peaches', '31 - 32', '90 - 95', '2 - 4 weeks', '89', '30.4', '0.91', '0.46', '127'],
                          ['Peaches, dried', '32 - 41', '55 - 60', '5 - 8 months', '25', '-', '0.43', '0.28', '-'],
                          ['Pears', '29 - 31', '90 - 95', '2 - 7 months', '83', '29.2', '0.86', '0.45', '118'],
                          ['Persian Melons', '45 - 50', '90 - 95', '2 weeks', '93', '30.6', '0.94', '0.48', '133'],
                          ['Persimmons', '30', '90', '3 - 4 months', '78', '28.1', '0.84', '0.48', '112'],
                          ['Pineapples, ripe', '45', '85 - 90', '2 - 4 weeks', '85', '30.2', '0.88', '0.45', '122'],
                          ['Plums', '31 - 32', '90 - 95', '2 - 4 weeks', '86', '30.6', '0.88', '0.45', '123'],
                          ['Pomegranates', '41', '90 - 95', '2 - 3 months', '82', '26.6', '0.86', '0.44', '118'],
                          ['Prunes, Fresh', '31 - 32', '90 - 95', '2 - 4 weeks', '86', '30.5', '0.88', '0.45', '123'],
                          ['Prunes, Dried', '32 - 41', '55 - 60', '5 - 8 months', '28', '-', '0.46', '0.28', '-'],
                          ['Quinces', '31 - 32', '90', '2 - 3 months', '85', '28.4', '0.88', '0.45', '122'],
                          ['Raisins', '18', '-', '-', '-', '-', '0.38', '0.25', '-'],
                          ['Raspberries (Black)', '31 - 32', '90 - 95', '2 - 3 days', '81', '30.0', '0.84', '0.44', '117'],
                          ['Raspberries (Red)', '31 - 32', '90 - 95', '2 - 3 days', '84', '30.9', '0.87', '0.45', '120'],
                          ['Strawberries', '31 - 32', '90 - 95', '5 - 7 days', '90', '30.6', '0.92', '0.47', '129'],
                          ['Tangerines', '40', '90-95', '2-4 weeks', '87', '30.0', '0.90', '0.46', '122'],
                          ['Watermelons', '50 - 60', '90', '2 - 3 weeks', '93', '31.3', '0.97', '0.48', '133']
                        ].map((row, idx) => (
                          <tr key={`fruit-${idx}`} style={{ background: idx % 2 === 0 ? '#ffffff' : '#f8f9fb' }}>
                            {row.map((cell, cellIdx) => (
                              <td key={cellIdx} style={tdStyle}>{cell}</td>
                            ))}
                          </tr>
                        ))}

                        {/* SEAFOOD */}
                        <tr style={{ background: '#e8eef5', fontWeight: 'bold', color: '#1e3a5f' }}>
                          <td colSpan={9} style={{ ...tdStyle, textAlign: 'center' }}>SEAFOOD (FISH)</td>
                        </tr>
                        {[
                          ['Haddock, Cod, Perch', '31 - 34', '95 - 100', '12 days', '81', '28.0', '0.85', '0.44', '117'],
                          ['Hake, Whiting', '32 - 34', '95 - 100', '10 days', '81', '28.0', '0.85', '0.44', '117'],
                          ['Halibut', '31 - 34', '95 - 100', '18 days', '75', '28.0', '0.80', '0.42', '107'],
                          ['Herring (Kippered)', '32 - 36', '80 - 90', '10 days', '61', '28.0', '0.70', '0.38', '87'],
                          ['Herring (Smoked)', '32 - 36', '80 - 90', '10 days', '64', '28.0', '0.72', '0.39', '92'],
                          ['Mackerel', '32 - 34', '95 - 100', '6 - 8 days', '65', '28.0', '0.73', '0.40', '93'],
                          ['Menhaden', '34 - 41', '95 - 100', '4 - 5 days', '62', '28.0', '0.71', '0.39', '89'],
                          ['Salmon', '31 - 34', '95 - 100', '18 days', '64', '28.0', '0.72', '0.39', '92'],
                          ['Tuna', '32 - 36', '95 - 100', '14 days', '70', '28.0', '0.77', '0.40', '100'],
                          ['Frozen Fish', '-20 to -4', '90 - 95', '6 - 12 months', '-', '-', '-', '-', '-']
                        ].map((row, idx) => (
                          <tr key={`fish-${idx}`} style={{ background: idx % 2 === 0 ? '#ffffff' : '#f8f9fb' }}>
                            {row.map((cell, cellIdx) => (
                              <td key={cellIdx} style={tdStyle}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div style={noteStyle}>
                    <strong>Note:</strong> This table shows sample perishable products. Complete data includes approximately 100+ commodities. Water content, specific heat, and latent heat are essential for calculating product cooling loads. Source: ASHRAE Handbook of Fundamentals, 1989.
                  </div>
                </div>
                {/* TABLE 6: Specific Heat of Miscellaneous Substances */}
                <div style={cardStyle}>
                  <h3 style={tableTitleStyle}>Table 6: Specific Heat of Miscellaneous Substances</h3>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={tableStyle}>
                      <thead>
                        <tr style={{ background: '#1e3a5f', color: 'white' }}>
                          <th style={thStyle}>Substance</th>
                          <th style={thStyle}>Specific Heat (Btu/lb·°F)</th>
                          <th style={thStyle}>Substance</th>
                          <th style={thStyle}>Specific Heat (Btu/lb·°F)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          ['Air', '0.24', 'Ice', '0.50'],
                          ['Alcohol', '0.65', 'Iron', '0.12'],
                          ['Ammonia', '1.10', 'Masonry', '0.20'],
                          ['Beef (Lean)', '0.77', 'Milk', '0.90'],
                          ['Beef (Fat)', '0.60', 'Olive Oil', '0.47'],
                          ['Beer', '0.90', 'Petroleum', '0.50'],
                          ['Brick', '0.20', 'Poultry', '0.80'],
                          ['Butter', '0.64', 'Rubber (Hard)', '0.33'],
                          ['Cheese', '0.64', 'Sand', '0.19'],
                          ['Chicken', '0.80', 'Sawdust', '0.25'],
                          ['Cider', '0.90', 'Steel', '0.12'],
                          ['Concrete', '0.27', 'Stone', '0.20'],
                          ['Cork', '0.48', 'Sugar', '0.30'],
                          ['Copper', '0.09', 'Sulfur Dioxide', '0.15'],
                          ['Cream', '0.68', 'Water', '1.00'],
                          ['Eggs', '0.76', 'Wood (Oak)', '0.57'],
                          ['Fish (Fresh)', '0.82', 'Wood (Pine)', '0.42'],
                          ['Glass', '0.19', 'Wool', '0.32']
                        ].map((row, idx) => (
                          <tr key={idx} style={{ background: idx % 2 === 0 ? '#ffffff' : '#f8f9fb' }}>
                            <td style={tdStyle}>{row[0]}</td>
                            <td style={tdStyle}>{row[1]}</td>
                            <td style={tdStyle}>{row[2]}</td>
                            <td style={tdStyle}>{row[3]}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* TABLE 7: Heat of Respiration */}
                <div style={cardStyle}>
                  <h3 style={tableTitleStyle}>
                    Table 7: Heat of Respiration of Fresh Fruits and Vegetables (Btu per Ton per 24 Hours)
                  </h3>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={tableStyle}>
                      <thead>
                        <tr style={{ background: '#1e3a5f', color: 'white' }}>
                          <th style={thStyle}>Commodity</th>
                          <th style={thStyle}>32°F</th>
                          <th style={thStyle}>40°F</th>
                          <th style={thStyle}>60°F</th>
                          <th style={thStyle}>80°F</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          ['Apples', '660 - 1,100', '1,100 - 1,760', '4,400 - 6,600', '6,600 - 13,200'],
                          ['Asparagus', '5,200 - 12,500', '12,500 - 19,800', '49,500 - 64,500', '99,000 - 122,000'],
                          ['Beans, Green', '5,500 - 9,600', '9,600 - 14,800', '39,600 - 45,600', '85,800 - 99,000'],
                          ['Broccoli', '4,400 - 6,600', '11,000 - 17,600', '52,800 - 63,400', '152,000 - 193,000'],
                          ['Cabbage', '1,100 - 2,200', '2,600 - 4,000', '6,600 - 9,700', '16,700 - 20,700'],
                          ['Carrots', '1,800 - 3,300', '2,600 - 4,400', '6,200 - 9,200', '15,000 - 19,400'],
                          ['Celery', '1,320 - 2,420', '2,420 - 3,520', '8,140 - 11,220', '25,300 - 33,400'],
                          ['Corn, Sweet', '6,600 - 8,400', '11,200 - 14,300', '30,100 - 35,600', '66,000 - 79,200'],
                          ['Lettuce', '4,100 - 5,500', '6,200 - 7,900', '22,700 - 26,400', '46,200 - 50,600'],
                          ['Onions', '660 - 1,100', '1,100 - 1,760', '2,640 - 3,960', '5,500 - 7,700'],
                          ['Oranges', '600 - 900', '1,400 - 1,900', '5,000 - 6,400', '8,000 - 9,600'],
                          ['Peaches', '880 - 1,320', '1,320 - 2,200', '6,600 - 11,000', '17,600 - 26,400'],
                          ['Pears', '660 - 1,320', '1,320 - 2,640', '8,800 - 13,200', '17,600 - 26,400'],
                          ['Potatoes', '440 - 880', '1,100 - 1,760', '2,200 - 3,520', '3,520 - 6,600'],
                          ['Spinach', '4,400 - 6,600', '9,200 - 11,000', '28,600 - 46,200', '77,000 - 96,800'],
                          ['Strawberries', '2,640 - 3,960', '4,840 - 8,360', '18,500 - 28,200', '61,600 - 83,600'],
                          ['Tomatoes', '1,100 - 1,760', '2,200 - 3,100', '6,160 - 8,800', '13,200 - 17,600']
                        ].map((row, idx) => (
                          <tr key={idx} style={{ background: idx % 2 === 0 ? '#ffffff' : '#f8f9fb' }}>
                            {row.map((cell, cellIdx) => (
                              <td key={cellIdx} style={tdStyle}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div style={noteStyle}>
                    <strong>Note:</strong> Heat of respiration is the heat generated by the product itself as it "breathes" or ripens. This must be added to the total heat load for fresh produce.
                  </div>
                </div>

                {/* TABLE 8: Heat Equivalent of Electric Motors */}
                <div style={cardStyle}>
                  <h3 style={tableTitleStyle}>Table 8: Heat Equivalent of Electric Motors (Btu per Hp per Hour)</h3>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={tableStyle}>
                      <thead>
                        <tr style={{ background: '#1e3a5f', color: 'white' }}>
                          <th style={thStyle}>Motor Hp</th>
                          <th style={thStyle} colSpan={3}>Motor Location</th>
                        </tr>
                        <tr style={{ background: '#2d4a6f', color: 'white' }}>
                          <th style={thStyle}></th>
                          <th style={thStyle}>Motor in Room, Load Outside</th>
                          <th style={thStyle}>Motor Outside, Load in Room</th>
                          <th style={thStyle}>Motor and Load in Room</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          ['1/8 to 1/2', '4,250', '2,545', '6,795'],
                          ['3/4 to 3', '3,700', '2,545', '6,245'],
                          ['5 to 20', '2,950', '2,545', '5,495']
                        ].map((row, idx) => (
                          <tr key={idx} style={{ background: idx % 2 === 0 ? '#ffffff' : '#f8f9fb' }}>
                            {row.map((cell, cellIdx) => (
                              <td key={cellIdx} style={tdStyle}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div style={noteStyle}>
                    <strong>Note:</strong> Used for calculating heat load from fans, conveyors, or other motor-driven equipment inside the cooled space.
                  </div>
                </div>

                {/* TABLE 9: Heat Equivalent of People */}
                <div style={cardStyle}>
                  <h3 style={tableTitleStyle}>Table 9: Heat Equivalent of Occupants (Btu / Person / Hour)</h3>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={tableStyle}>
                      <thead>
                        <tr style={{ background: '#1e3a5f', color: 'white' }}>
                          <th style={thStyle}>Cooler / Room Temperature</th>
                          <th style={thStyle}>50°F</th>
                          <th style={thStyle}>40°F</th>
                          <th style={thStyle}>30°F</th>
                          <th style={thStyle}>20°F</th>
                          <th style={thStyle}>10°F</th>
                          <th style={thStyle}>0°F</th>
                          <th style={thStyle}>-10°F</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          ['Heat Equivalent', '720', '840', '950', '1,050', '1,200', '1,300', '1,400']
                        ].map((row, idx) => (
                          <tr key={idx} style={{ background: '#ffffff' }}>
                            {row.map((cell, cellIdx) => (
                              <td key={cellIdx} style={tdStyle}>
                                {cellIdx === 0 ? <strong>{cell}</strong> : cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div style={noteStyle}>
                    <strong>Note:</strong> Values are for people working in the refrigerated space. Heat release increases in colder temperatures due to increased metabolic rate.
                  </div>
                </div>
                {/* TABLE 10: Usage Heat Load */}
                <div style={cardStyle}>
                  <h3 style={tableTitleStyle}>Table 10: Usage Heat Load (Btu / 24 hr / cu. ft.)</h3>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={tableStyle}>
                      <thead>
                        <tr style={{ background: '#1e3a5f', color: 'white' }}>
                          <th style={thStyle}>Volume (cu. ft.)</th>
                          <th style={thStyle}>Typical Load</th>
                          <th style={thStyle}>Heavy Load</th>
                          <th style={thStyle}>Volume (cu. ft.)</th>
                          <th style={thStyle}>Typical Load</th>
                          <th style={thStyle}>Heavy Load</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          ['Below 1,000', '2.00', '2.75', '15,000', '0.65', '0.85'],
                          ['1,500', '1.75', '2.30', '20,000', '0.55', '0.75'],
                          ['2,500', '1.50', '2.00', '30,000', '0.45', '0.60'],
                          ['4,000', '1.30', '1.70', '40,000', '0.40', '0.55'],
                          ['6,000', '1.10', '1.45', '60,000', '0.35', '0.50'],
                          ['8,000', '0.90', '1.20', '80,000', '0.30', '0.40'],
                          ['10,000', '0.80', '1.05', '100,000', '0.25', '0.35']
                        ].map((row, idx) => (
                          <tr key={idx} style={{ background: idx % 2 === 0 ? '#ffffff' : '#f8f9fb' }}>
                            <td style={tdStyle}>{row[0]}</td>
                            <td style={tdStyle}>{row[1]}</td>
                            <td style={tdStyle}>{row[2]}</td>
                            <td style={tdStyle}>{row[3]}</td>
                            <td style={tdStyle}>{row[4]}</td>
                            <td style={tdStyle}>{row[5]}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div style={noteStyle}>
                    <strong>Note:</strong> Estimates for door openings and general usage. Use specific calculations for precise loads if available.
                  </div>
                </div>

                {/* TABLE 11: Insulation Requirements for Storage Rooms */}
                <div style={cardStyle}>
                  <h3 style={tableTitleStyle}>
                    Table 11: Insulation Requirements for Storage Rooms
                  </h3>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={tableStyle}>
                      <thead>
                        <tr style={{ background: '#1e3a5f', color: 'white' }}>
                          <th style={thStyle}>Type of Room</th>
                          <th style={thStyle}>Storage Temperature (°F)</th>
                          <th style={thStyle}>Insulation Thickness (PUF)</th>
                          <th style={thStyle}>Insulation Thickness (Polystyrene)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          ['Cooler', '40°F to 50°F', '2 Inches', '3 Inches'],
                          ['Chiller', '28°F to 40°F', '3 Inches', '4 Inches'],
                          ['Freezer', '0°F to 28°F', '4 Inches', '6 Inches'],
                          ['Sharp Freezer', '-20°F to 0°F', '5 Inches', '8 Inches'],
                          ['Blast Freezer', 'Below -20°F', '6 Inches', '10 Inches']
                        ].map((row, idx) => (
                          <tr key={idx} style={{ background: idx % 2 === 0 ? '#ffffff' : '#f8f9fb' }}>
                            {row.map((cell, cellIdx) => (
                              <td key={cellIdx} style={tdStyle}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div style={noteStyle}>
                    <strong>Note:</strong> Thickness based on typical ambient conditions. High ambient temperatures or direct sunlight may require increased insulation thickness.
                  </div>
                </div>

                {/* TABLE 12: Heat Rejection Factors */}
                <div style={cardStyle}>
                  <h3 style={tableTitleStyle}>
                    Table 12: Heat Rejection Factors for Compressors (Open and Hermetic)
                  </h3>
                  <div style={{ overflowX: 'auto' }}>
                    <table style={tableStyle}>
                      <thead>
                        <tr style={{ background: '#1e3a5f', color: 'white' }}>
                          <th style={thStyle}>Application</th>
                          <th style={thStyle}>Evap Temp (°F)</th>
                          <th style={thStyle}>Condensing Temp 90°F</th>
                          <th style={thStyle}>Condensing Temp 100°F</th>
                          <th style={thStyle}>Condensing Temp 110°F</th>
                          <th style={thStyle}>Condensing Temp 120°F</th>
                        </tr>
                      </thead>
                      <tbody>
                        {[
                          ['Air Conditioning', '40', '1.16', '1.19', '1.24', '1.29'],
                          ['Commercial Refrig', '20', '1.20', '1.24', '1.29', '1.35'],
                          ['Low Temp Refrig', '0', '1.28', '1.34', '1.40', '1.48'],
                          ['Extra Low Temp', '-20', '1.38', '1.46', '1.55', '1.67']
                        ].map((row, idx) => (
                          <tr key={idx} style={{ background: idx % 2 === 0 ? '#ffffff' : '#f8f9fb' }}>
                            {row.map((cell, cellIdx) => (
                              <td key={cellIdx} style={tdStyle}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div style={noteStyle}>
                    <strong>Note:</strong> Factor used to determine total heat rejection at the condenser based on compressor capacity (Total Heat of Rejection = Compressor Capacity x Factor).
                  </div>
                </div>

                <div style={{ marginTop: '30px', padding: '20px', background: '#f1f5f9', borderRadius: '8px', textAlign: 'center' }}>
                  <h3 style={{ color: '#1e3a5f', marginBottom: '10px' }}>Complete Reference Library</h3>
                  <p style={{ color: '#555' }}>
                    This reference section is compiled from standard ASHRAE data tables and industry best practices.
                    Always consult specific manufacturer data for precise equipment selection.
                  </p>
                </div>
              </div>
            )}

            {/* Tab 8: Help */}
            {activeTab === 'help' && (
              <div>
                <h2 style={sectionTitleStyle}>User Guide & Help</h2>
                <div style={cardStyle}>
                  <h3 style={tableTitleStyle}>How to Use the Heat Load Calculator</h3>
                  <div style={{ lineHeight: '1.7', color: '#444' }}>
                    <p><strong>1. Customer Information:</strong> Start by entering the project details and customer contact information. This will appear on the final report.</p>
                    <p><strong>2. Site Conditions:</strong> Enter the room dimensions and design temperatures.
                      <ul style={{ paddingLeft: '20px', marginTop: '5px' }}>
                        <li><em>External Ambient:</em> The hottest expected temperature outside the room.</li>
                        <li><em>Internal Room Temp:</em> The target temperature for the product storage.</li>
                        <li><em>Dimensions:</em> Enter Length, Width, and Height in feet.</li>
                      </ul>
                    </p>
                    <p><strong>3. Input Parameters:</strong>
                      <ul style={{ paddingLeft: '20px', marginTop: '5px' }}>
                        <li><strong>Transmission Load:</strong> Select insulation type and thickness. Thicker insulation reduces load.</li>
                        <li><strong>Infiltration Load:</strong> Based on room volume and usage intensity. Select "Heavy Usage" for busy warehouses.</li>
                        <li><strong>Product Load:</strong> Choose "Auto Reference Mode" to select from our database of 100+ items, or "Manual Input" for custom values.
                          Enter the weight of product entering daily.</li>
                        <li><strong>Internal Load:</strong> Account for people working in the room, lighting, and motors (forklifts, fans).</li>
                      </ul>
                    </p>
                  </div>
                </div>

                <div style={cardStyle}>
                  <h3 style={tableTitleStyle}>Calculation Methodology</h3>
                  <p style={{ lineHeight: '1.6', color: '#555' }}>
                    This calculator uses standard heat transfer equations:
                  </p>
                  <ul style={{ paddingLeft: '20px', color: '#555', marginTop: '10px' }}>
                    <li><strong>Q (Transmission)</strong> = Area × U-Value × (Temp Out - Temp In) × 24 hrs</li>
                    <li><strong>Q (Product)</strong> = Mass × Specific Heat × Temperature Difference</li>
                    <li><strong>Q (Freezing)</strong> = Mass × Latent Heat (if freezing occurs)</li>
                    <li><strong>Q (Respiration)</strong> = Mass × Respiration Rate (for fresh produce)</li>
                  </ul>
                  <div style={noteStyle}>
                    <strong>Safety Factor:</strong> A standard 10% safety factor is applied to the final calculation to account for unforeseen heat gains and equipment efficiency losses.
                  </div>
                </div>

                <div style={cardStyle}>
                  <h3 style={tableTitleStyle}>Support Contact</h3>
                  <p>For technical support or to report missing reference data, please contact the engineering department.</p>
                  <p style={{ marginTop: '15px', color: '#666', fontSize: '0.9em' }}>
                    Version 2.0 | Reference Data: ASHRAE Handbook of Fundamentals
                  </p>
                </div>
              </div>
            )}


          </div>
        </div>
      </div>
    </div>
  );
}

// Styles
const labelStyle = {
  fontWeight: 700,
  color: '#333',
  marginBottom: '8px',
  fontSize: '0.9em',
  textTransform: 'uppercase',
  letterSpacing: '0.3px'
};

const inputStyle = {
  padding: '11px 14px',
  border: '1px solid #d0dae8',
  borderRadius: '6px',
  fontSize: '0.95em',
  transition: 'all 0.3s',
  background: '#ffffff',
  color: '#333',
  boxSizing: 'border-box',
  outline: 'none'
};

const primaryButtonStyle = {
  padding: '12px 28px',
  border: 'none',
  borderRadius: '6px',
  fontSize: '0.95em',
  fontWeight: 700,
  cursor: 'pointer',
  transition: 'all 0.3s',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
  background: '#2d5a8c',
  color: '#ffffff',
  width: '100%',
  marginTop: '20px',
  boxShadow: '0 2px 8px rgba(45, 90, 140, 0.2)'
};

const sectionTitleStyle = {
  color: '#1e3a5f',
  fontSize: '2em',
  marginBottom: '25px',
  paddingBottom: '15px',
  borderBottom: '2px solid #e0e6f2',
  fontWeight: 700
};

const subHeadingStyle = {
  color: '#1e3a5f',
  marginTop: '25px',
  marginBottom: '15px',
  fontWeight: 700
};

const formGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
  gap: '20px',
  marginBottom: '25px'
};

const cardStyle = {
  background: '#ffffff',
  padding: '18px',
  borderRadius: '8px',
  marginBottom: '25px',
  border: '1px solid #e0e6f2',
  boxShadow: '0 2px 6px rgba(45, 90, 140, 0.06)'
};

const tableTitleStyle = {
  color: '#1e3a5f',
  fontSize: '1.05em',
  marginBottom: '12px',
  fontWeight: 800
};

const noteStyle = {
  marginTop: '10px',
  fontSize: '0.85em',
  color: '#555',
  background: '#f8fafc',
  padding: '10px',
  borderRadius: '6px',
  borderLeft: '4px solid #d0dae8'
};

const tableStyle = {
  width: '100%',
  borderCollapse: 'collapse',
  fontSize: '0.9em',
  border: '1px solid #d0dae8'
};

const thStyle = {
  padding: '12px 10px',
  textAlign: 'left',
  fontWeight: 700,
  fontSize: '0.9em',
  borderBottom: '2px solid #d0dae8'
};

const tdStyle = {
  padding: '10px',
  borderBottom: '1px solid #e0e6f2',
  color: '#333'
};

export default App;