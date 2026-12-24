import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { ToastContainer } from './components/ToastContainer';
import { DashboardPage } from './pages/DashboardPage';
import { PoojaCategoriesPage } from './pages/PoojaCategoriesPage';
import { PoojaCategoryFormPage } from './pages/PoojaCategoryFormPage';
import { PoojaSubCategoriesPage } from './pages/PoojaSubCategoriesPage';
import { PoojaSubCategoryFormPage } from './pages/PoojaSubCategoryFormPage';
import { TemplesPage } from './pages/TemplesPage';
import { TempleFormPage } from './pages/TempleFormPage';
import { EventsPage } from './pages/EventsPage';
import { EventFormPage } from './pages/EventFormPage';
import { FestivalsPage } from './pages/FestivalsPage';
import { FestivalFormPage } from './pages/FestivalFormPage';
import { PoojaPackagesPage } from './pages/PoojaPackagesPage';
import { PoojaPackageFormPage } from './pages/PoojaPackageFormPage';
import { SpecificPoojasPage } from './pages/SpecificPoojasPage';
import { SpecificPoojaFormPage } from './pages/SpecificPoojaFormPage';
import { StarRaasiPoojasPage } from './pages/StarRaasiPoojasPage';
import { StarRaasiPoojaFormPage } from './pages/StarRaasiPoojaFormPage';
import { MonthlyPoojasPage } from './pages/MonthlyPoojasPage';
import { MonthlyPoojaFormPage } from './pages/MonthlyPoojaFormPage';
import { DailyPoojasPage } from './pages/DailyPoojasPage';
import { DailyPoojaFormPage } from './pages/DailyPoojaFormPage';
import { FastingDaysPage } from './pages/FastingDaysPage';
import { FastingDayFormPage } from './pages/FastingDayFormPage';
import { RaasiPage } from './pages/RaasiPage';
import { RaasiFormPage } from './pages/RaasiFormPage';
import { DetailViewPage } from './pages/DetailViewPage';
import { SupportPaymentOptionsPage } from './pages/SupportPaymentOptionsPage';
import { FreebiesImageManagerPage } from './pages/FreebiesImageManagerPage';
import { FreebiesPlaceholderPage } from './pages/FreebiesPlaceholderPage';
import {
  DEFAULT_SETTINGS,
  INITIAL_APPROVED_ORDERS,
  INITIAL_CONTACTS,
  INITIAL_FASTING_DAYS,
  INITIAL_EVENTS,
  INITIAL_FAMOUS_TEMPLES,
  INITIAL_FESTIVALS,
  INITIAL_INVOICE_REPORTS,
  INITIAL_ORDER_CONFIRMATION_MAILS,
  INITIAL_ORDERS,
  INITIAL_RAASI,
  INITIAL_SOLAR_LAMPS,
  INITIAL_WAYBILL_ORDERS,
} from './data/initialData';
import { AdminMenuPlaceholderPage } from './pages/AdminMenuPlaceholderPage';
import { ApprovedOrdersReportPage } from './pages/ApprovedOrdersReportPage';
import { AssignPoojaTempleFormPage } from './pages/AssignPoojaTempleFormPage';
import { AssignPoojaTemplesPage } from './pages/AssignPoojaTemplesPage';
import { ChangePasswordPage } from './pages/ChangePasswordPage';
import { ContactUsPage } from './pages/ContactUsPage';
import { CustomOrderStatusPage } from './pages/CustomOrderStatusPage';
import { DespatchMailPage } from './pages/DespatchMailPage';
import { FamousTempleFormPage } from './pages/FamousTempleFormPage';
import { FamousTemplesPage } from './pages/FamousTemplesPage';
import { InvoiceReportPage } from './pages/InvoiceReportPage';
import { LoginPage } from './pages/LoginPage';
import { OrderConfirmationMailPage } from './pages/OrderConfirmationMailPage';
import { OrdersPage } from './pages/OrdersPage';
import {
  apiService,
  clearAuthSession,
  getAuthToken,
  setAuthSession,
} from './services/api_service';
import { getCurrentMonthDateRange } from './models/DailyPoojaModel';
import { TemplePaginationModel } from './models/TempleModel';
import { ShippingAddressLabelsPage } from './pages/ShippingAddressLabelsPage';
import { SolarLampFormPage } from './pages/SolarLampFormPage';
import { SolarLampsPage } from './pages/SolarLampsPage';
import { UpdateWayBillPage } from './pages/UpdateWayBillPage';
import { SettingsPage } from './pages/SettingsPage';

const STORAGE_KEYS = {
  fastingDays: 'eprarthana_fasting_days_v1',
  supportPaymentOptions: 'eprarthana_support_payment_options_v1',
  gods: 'eprarthana_freebies_gods_v1',
  egreetings: 'eprarthana_freebies_egreetings_v1',
  imageGallery: 'eprarthana_freebies_image_gallery_v1',
  raasi: 'eprarthana_raasi_v1',
  events: 'eprarthana_events_v1',
  festivals: 'eprarthana_festivals_v1',
  settings: 'eprarthana_settings_v1',
  wayBillOrders: 'eprarthana_waybill_orders_v1',
  solarLamps: 'eprarthana_solar_lamps_v1',
  famousTemples: 'eprarthana_famous_temples_v1',
  auth: 'eprarthana_admin_auth_v1',
  adminPassword: 'eprarthana_admin_password_v1',
  activeRoute: 'eprarthana_active_menu_v1',
};

const VALID_BASE_MENUS = [
  'dashboard',
  'pooja-categories',
  'pooja-subcategories',
  'pooja-packages',
  'specific-poojas',
  'star-raasi-poojas',
  'monthly-poojas',
  'assign-pooja-temples',
  'daily-poojas',
  'fasting-days',
  'support-payment-options',
  'freebies-all-gods',
  'freebies-downloads',
  'freebies-egreeting',
  'freebies-image-gallery',
  'freebies-festivals',
  'raasi',
  'temples',
  'events',
  'orders',
  'shopping-solar-lamps',
  'shopping-famous-temples',
  'festivals',
  'contact-us',
  'settings',
  'admin-order-report',
  'admin-invoice-document',
  'admin-update-way-bill',
  'admin-alert-mail',
  'admin-waybill-bulk-upload',
  'admin-edit-compliments',
  'admin-change-password',
  'admin-app-order-status',
  'admin-approved-orders-by-date-range',
  'admin-order-status-custom-order-nos',
  'admin-shipping-address-labels',
  'admin-despatch-mail',
  'admin-order-confirmation-mail',
  'admin-log-out',
];

function isValidRoute(route) {
  if (!route) return false;
  const parts = route.split('/');
  const base = parts[0];
  if (!VALID_BASE_MENUS.includes(base)) return false;
  if (parts.length === 1) return true;
  if (
    base === 'dashboard' ||
    base === 'settings' ||
    base === 'support-payment-options' ||
    base.startsWith('admin-')
  ) {
    return false;
  }
  if (parts.length === 2 && parts[1] === 'add') return true;
  if (
    parts.length === 3 &&
    (parts[1] === 'edit' || parts[1] === 'view' || parts[1] === 'assign') &&
    Boolean(parts[2])
  ) {
    return true;
  }
  return false;
}

function getRouteFromHash() {
  try {
    const hash = window.location.hash.replace(/^#\/?/, '').trim();
    return isValidRoute(hash) ? hash : '';
  } catch {
    return '';
  }
}

function getInitialRoute() {
  const fromHash = getRouteFromHash();
  if (fromHash) return fromHash;

  try {
    const stored = window.localStorage.getItem(STORAGE_KEYS.activeRoute);
    if (stored && isValidRoute(stored)) return stored;
  } catch {
    // Ignore storage read errors
  }

  return 'dashboard';
}

function readStoredValue(key, fallback, isArray = true) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (isArray) {
      return Array.isArray(parsed) ? parsed : fallback;
    }
    return parsed && typeof parsed === 'object' ? { ...fallback, ...parsed } : fallback;
  } catch {
    return fallback;
  }
}

export function App() {
  const [authUser, setAuthUser] = useState(() => {
    const savedUser = readStoredValue(STORAGE_KEYS.auth, null, false);
    const token = getAuthToken();
    if (!savedUser || !token) {
      return null;
    }
    return savedUser;
  });
  const [adminPassword, setAdminPassword] = useState(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEYS.adminPassword);
      return saved && saved.length > 0 ? saved : 'admin123';
    } catch {
      return 'admin123';
    }
  });
  const [activeRoute, setActiveRoute] = useState(getInitialRoute);
  const festivalReturnRoute = activeRoute.startsWith('freebies-festivals')
    ? 'freebies-festivals'
    : 'festivals';
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [toasts, setToasts] = useState([]);
  const toastTimersRef = useRef({});
  const hasInitializedHistoryRef = useRef(false);

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      Object.values(timers).forEach((timerId) => clearTimeout(timerId));
    };
  }, []);

  const dismissToast = useCallback((id) => {
    if (toastTimersRef.current[id]) {
      clearTimeout(toastTimersRef.current[id]);
      delete toastTimersRef.current[id];
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success') => {
      if (!message) return;
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      toastTimersRef.current[id] = setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  useEffect(() => {
    if (!authUser) return;
    const targetHash = `#/${activeRoute}`;
    if (!hasInitializedHistoryRef.current) {
      hasInitializedHistoryRef.current = true;
      if (window.location.hash !== targetHash) {
        window.history.replaceState({ route: activeRoute }, '', targetHash);
      } else if (!window.history.state?.route) {
        window.history.replaceState({ route: activeRoute }, '', targetHash);
      }
    }
    try {
      window.localStorage.setItem(STORAGE_KEYS.activeRoute, activeRoute);
    } catch {
      // Ignore storage write errors
    }
  }, [activeRoute, authUser]);

  useEffect(() => {
    const handleBrowserNavigation = (event) => {
      const stateRoute = event?.state?.route;
      const nextRoute =
        (stateRoute && isValidRoute(stateRoute) ? stateRoute : '') ||
        getRouteFromHash() ||
        'dashboard';
      setActiveRoute(nextRoute);
    };
    window.addEventListener('popstate', handleBrowserNavigation);
    window.addEventListener('hashchange', handleBrowserNavigation);
    return () => {
      window.removeEventListener('popstate', handleBrowserNavigation);
      window.removeEventListener('hashchange', handleBrowserNavigation);
    };
  }, []);

  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [subCategories, setSubCategories] = useState([]);
  const [subCategoriesLoading, setSubCategoriesLoading] = useState(false);
  const [selectedSubCategoryFilterId, setSelectedSubCategoryFilterId] =
    useState('');
  const [poojaPackages, setPoojaPackages] = useState([]);
  const [poojaPackagesPagination, setPoojaPackagesPagination] = useState(
    () => new TemplePaginationModel()
  );
  const [poojaPackagesFilters, setPoojaPackagesFilters] = useState({
    categoryid: '',
    subcategoryid: '',
    status: 'active',
  });
  const [poojaPackagesLoading, setPoojaPackagesLoading] = useState(false);
  const [poojaDetail, setPoojaDetail] = useState(null);
  const [poojaDetailLoading, setPoojaDetailLoading] = useState(false);
  const [specificPoojas, setSpecificPoojas] = useState([]);
  const [specificPoojasPagination, setSpecificPoojasPagination] = useState(
    () => new TemplePaginationModel()
  );
  const [specificPoojasFilters, setSpecificPoojasFilters] = useState({
    categoryid: '',
    subcategoryid: '',
    status: 'active',
  });
  const [specificPoojasLoading, setSpecificPoojasLoading] = useState(false);
  const [starRaasiPoojas, setStarRaasiPoojas] = useState([]);
  const [starRaasiPoojasPagination, setStarRaasiPoojasPagination] = useState(
    () => new TemplePaginationModel()
  );
  const [starRaasiPoojasFilters, setStarRaasiPoojasFilters] = useState({
    categoryid: '',
    subcategoryid: '',
    status: 'active',
  });
  const [starRaasiPoojasLoading, setStarRaasiPoojasLoading] = useState(false);
  const [monthlyPoojas, setMonthlyPoojas] = useState([]);
  const [monthlyPoojasPagination, setMonthlyPoojasPagination] = useState(
    () => new TemplePaginationModel()
  );
  const [monthlyPoojasFilters, setMonthlyPoojasFilters] = useState({
    categoryid: '',
    subcategoryid: '',
    status: 'active',
  });
  const [monthlyPoojasLoading, setMonthlyPoojasLoading] = useState(false);
  const [assignedPoojaTemples, setAssignedPoojaTemples] = useState([]);
  const [assignPoojaFilters, setAssignPoojaFilters] = useState({
    poojaid: '',
    poojadate: '',
  });
  const [assignPoojasLoading, setAssignPoojasLoading] = useState(false);
  const [dailyPoojas, setDailyPoojas] = useState([]);
  const [dailyPoojaFilters, setDailyPoojaFilters] = useState(() =>
    getCurrentMonthDateRange()
  );
  const [dailyPoojasLoading, setDailyPoojasLoading] = useState(false);
  const [fastingDays, setFastingDays] = useState(() =>
    readStoredValue(STORAGE_KEYS.fastingDays, INITIAL_FASTING_DAYS)
  );
  const [supportPaymentOptions, setSupportPaymentOptions] = useState(() =>
    readStoredValue(STORAGE_KEYS.supportPaymentOptions, [])
  );
  const [gods, setGods] = useState(() => readStoredValue(STORAGE_KEYS.gods, []));
  const [egreetings, setEgreetings] = useState(() =>
    readStoredValue(STORAGE_KEYS.egreetings, [])
  );
  const [imageGallery, setImageGallery] = useState(() =>
    readStoredValue(STORAGE_KEYS.imageGallery, [])
  );
  const [raasiList, setRaasiList] = useState(() =>
    readStoredValue(STORAGE_KEYS.raasi, INITIAL_RAASI)
  );
  const [temples, setTemples] = useState([]);
  const [templesPagination, setTemplesPagination] = useState(
    () => new TemplePaginationModel()
  );
  const [templesLoading, setTemplesLoading] = useState(false);
  const [events, setEvents] = useState(() =>
    readStoredValue(STORAGE_KEYS.events, INITIAL_EVENTS)
  );
  const [festivals, setFestivals] = useState(() =>
    readStoredValue(STORAGE_KEYS.festivals, INITIAL_FESTIVALS)
  );
  const [settings, setSettings] = useState(() =>
    readStoredValue(STORAGE_KEYS.settings, DEFAULT_SETTINGS, false)
  );
  const [wayBillOrders, setWayBillOrders] = useState(() =>
    readStoredValue(STORAGE_KEYS.wayBillOrders, INITIAL_WAYBILL_ORDERS)
  );
  const [solarLamps, setSolarLamps] = useState(() =>
    readStoredValue(STORAGE_KEYS.solarLamps, INITIAL_SOLAR_LAMPS)
  );
  const [famousTemples, setFamousTemples] = useState(() =>
    readStoredValue(STORAGE_KEYS.famousTemples, INITIAL_FAMOUS_TEMPLES)
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.events, JSON.stringify(events));
    } catch {
      // Ignore storage quota errors
    }
  }, [events]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.festivals, JSON.stringify(festivals));
    } catch {
      // Ignore storage quota errors
    }
  }, [festivals]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.wayBillOrders, JSON.stringify(wayBillOrders));
    } catch {
      // Ignore storage quota errors
    }
  }, [wayBillOrders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.solarLamps, JSON.stringify(solarLamps));
    } catch {
      // Ignore storage quota errors
    }
  }, [solarLamps]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.famousTemples, JSON.stringify(famousTemples));
    } catch {
      // Ignore storage quota errors
    }
  }, [famousTemples]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.fastingDays, JSON.stringify(fastingDays));
    } catch {
      // Ignore storage quota errors
    }
  }, [fastingDays]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.raasi, JSON.stringify(raasiList));
    } catch {
      // Ignore storage quota errors
    }
  }, [raasiList]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  const handleLogin = ({ email, token, userid, message }) => {
    setAuthSession({ token, userid });
    const session = {
      email,
      userid,
      token,
      loggedInAt: Date.now(),
    };
    setAuthUser(session);
    try {
      window.localStorage.setItem(STORAGE_KEYS.auth, JSON.stringify(session));
      window.localStorage.setItem(STORAGE_KEYS.activeRoute, 'dashboard');
    } catch {
      // Ignore storage write errors
    }
    window.history.replaceState({ route: 'dashboard' }, '', '#/dashboard');
    setActiveRoute('dashboard');
    showToast(message || `Welcome back, ${email}!`, 'success');
  };

  const handleLogout = () => {
    setAuthUser(null);
    setCategories([]);
    setSubCategories([]);
    setSelectedSubCategoryFilterId('');
    setPoojaPackages([]);
    setPoojaPackagesPagination(new TemplePaginationModel());
    setSpecificPoojas([]);
    setSpecificPoojasPagination(new TemplePaginationModel());
    setStarRaasiPoojas([]);
    setStarRaasiPoojasPagination(new TemplePaginationModel());
    setMonthlyPoojas([]);
    setMonthlyPoojasPagination(new TemplePaginationModel());
    setAssignedPoojaTemples([]);
    setAssignPoojaFilters({ poojaid: '', poojadate: '' });
    setPoojaDetail(null);
    setTemples([]);
    setTemplesPagination(new TemplePaginationModel());
    hasInitializedHistoryRef.current = false;
    clearAuthSession();
    try {
      window.localStorage.removeItem(STORAGE_KEYS.auth);
      window.localStorage.setItem(STORAGE_KEYS.activeRoute, 'dashboard');
    } catch {
      // Ignore storage write errors
    }
    setActiveRoute('dashboard');
    showToast('Logged out successfully.', 'success');
  };

  const handleChangePassword = (nextPassword) => {
    setAdminPassword(nextPassword);
    try {
      window.localStorage.setItem(STORAGE_KEYS.adminPassword, nextPassword);
    } catch {
      // Ignore storage write errors
    }
    showToast('Password updated successfully.', 'success');
  };

  const navigateTo = (route) => {
    if (route === 'admin-log-out') {
      handleLogout();
      return;
    }
    if (!route || route === activeRoute) return;
    const targetHash = `#/${route}`;
    if (window.location.hash !== targetHash) {
      window.history.pushState({ route }, '', targetHash);
    }
    setActiveRoute(route);
  };

  const loadCategories = useCallback(async () => {
    setCategoriesLoading(true);
    try {
      const result = await apiService.getCategories();
      setCategories(result.categories);
      return result.categories;
    } catch (error) {
      showToast(error?.message || 'Failed to fetch main categories.', 'error');
      return [];
    } finally {
      setCategoriesLoading(false);
    }
  }, [showToast]);

  const loadSubCategories = useCallback(
    async (categoryId = '', categoryList = categories) => {
      setSelectedSubCategoryFilterId(categoryId);
      setSubCategoriesLoading(true);
      try {
        if (categoryId) {
          const result = await apiService.getSubCategories(categoryId);
          setSubCategories(result.subCategories);
          return result.subCategories;
        }
        const allSubs = await apiService.getAllSubCategories(
          categoryList.map((cat) => cat.id)
        );
        setSubCategories(allSubs);
        return allSubs;
      } catch (error) {
        showToast(error?.message || 'Failed to fetch sub categories.', 'error');
        return [];
      } finally {
        setSubCategoriesLoading(false);
      }
    },
    [categories, showToast]
  );

  useEffect(() => {
    if (!authUser) return;
    let ignore = false;
    apiService
      .getCategories()
      .then(async (catResult) => {
        if (ignore) return;
        setCategories(catResult.categories);
        const allSubs = await apiService.getAllSubCategories(
          catResult.categories.map((cat) => cat.id)
        );
        if (!ignore) {
          setSubCategories(allSubs);
        }
      })
      .catch((error) => {
        if (ignore) return;
        showToast(error?.message || 'Failed to fetch categories.', 'error');
      });
    return () => {
      ignore = true;
    };
  }, [authUser, showToast]);

  const handleSaveCategory = async (categoryModel) => {
    try {
      if (categoryModel.id) {
        const res = await apiService.editCategory(categoryModel);
        showToast(
          res?.message || `Updated main category "${categoryModel.categoryname}".`,
          'success'
        );
        await loadCategories();
        navigateTo('pooja-categories');
        return;
      }

      const res = await apiService.addCategory(categoryModel);
      showToast(
        res?.message || `Added main category "${categoryModel.categoryname}".`,
        'success'
      );
      await loadCategories();
      navigateTo('pooja-categories');
    } catch (error) {
      showToast(error?.message || 'Failed to save main category.', 'error');
      throw error;
    }
  };

  const handleDeleteCategory = async (id, name) => {
    try {
      const res = await apiService.deleteCategory(id);
      showToast(res?.message || `Deleted main category "${name}".`, 'success');
      const latestCategories = await loadCategories();
      const nextFilterId =
        String(selectedSubCategoryFilterId) === String(id)
          ? ''
          : selectedSubCategoryFilterId;
      await loadSubCategories(nextFilterId, latestCategories);
    } catch (error) {
      showToast(
        error?.message || `Failed to delete main category "${name}".`,
        'error'
      );
    }
  };

  const handleSaveSubCategory = async (subCategoryModel) => {
    try {
      if (subCategoryModel.id) {
        const res = await apiService.editSubCategory(subCategoryModel);
        showToast(
          res?.message || `Updated sub category "${subCategoryModel.subcategoryname}".`,
          'success'
        );
        await loadSubCategories('', categories);
        navigateTo('pooja-subcategories');
        return;
      }

      const res = await apiService.addSubCategory(subCategoryModel);
      showToast(
        res?.message || `Added sub category "${subCategoryModel.subcategoryname}".`,
        'success'
      );
      await loadSubCategories('', categories);
      navigateTo('pooja-subcategories');
    } catch (error) {
      showToast(error?.message || 'Failed to save sub category.', 'error');
      throw error;
    }
  };

  const handleDeleteSubCategory = async (id, name) => {
    try {
      const res = await apiService.deleteSubCategory(id);
      showToast(res?.message || `Deleted sub category "${name}".`, 'success');
      await loadSubCategories(selectedSubCategoryFilterId, categories);
    } catch (error) {
      showToast(
        error?.message || `Failed to delete sub category "${name}".`,
        'error'
      );
    }
  };

  const loadTemples = useCallback(
    async (page = 1) => {
      setTemplesLoading(true);
      try {
        const result = await apiService.getTemples(page);
        setTemples(result.temples);
        setTemplesPagination(result.pagination);
        return result;
      } catch (error) {
        showToast(error?.message || 'Failed to fetch temples.', 'error');
        return null;
      } finally {
        setTemplesLoading(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    if (!authUser) return;
    let ignore = false;
    apiService
      .getTemples(1)
      .then((result) => {
        if (ignore) return;
        setTemples(result.temples);
        setTemplesPagination(result.pagination);
      })
      .catch((error) => {
        if (ignore) return;
        showToast(error?.message || 'Failed to fetch temples.', 'error');
      });
    return () => {
      ignore = true;
    };
  }, [authUser, showToast]);

  const handleSaveTemple = async (templeModel, uploadOptions = {}) => {
    try {
      if (templeModel.id) {
        const res = await apiService.editTemple(templeModel, uploadOptions);
        showToast(
          res?.message || `Updated temple "${templeModel.templename}".`,
          'success'
        );
        await loadTemples(templesPagination.currentPage || 1);
        navigateTo('temples');
        return;
      }

      const res = await apiService.addTemple(templeModel, uploadOptions);
      showToast(
        res?.message || `Added temple "${templeModel.templename}".`,
        'success'
      );
      await loadTemples(1);
      navigateTo('temples');
    } catch (error) {
      showToast(error?.message || 'Failed to save temple.', 'error');
      throw error;
    }
  };

  const handleDeleteTemple = async (id, name) => {
    try {
      const res = await apiService.deleteTemple(id);
      showToast(res?.message || `Deleted temple "${name}".`, 'success');
      const nextPage =
        temples.length <= 1 && templesPagination.currentPage > 1
          ? templesPagination.currentPage - 1
          : templesPagination.currentPage || 1;
      await loadTemples(nextPage);
    } catch (error) {
      showToast(error?.message || `Failed to delete temple "${name}".`, 'error');
    }
  };

  const handleSaveEvent = (eventPayload) => {
    if (eventPayload.id) {
      setEvents((prev) =>
        prev.map((item) => (item.id === eventPayload.id ? eventPayload : item))
      );
      showToast(`Updated event "${eventPayload.eventname}".`, 'success');
      navigateTo('events');
      return;
    }

    const newEvent = {
      ...eventPayload,
      id: `evt-${Date.now()}`,
    };
    setEvents((prev) => [newEvent, ...prev]);
    showToast(`Added event "${eventPayload.eventname}".`, 'success');
    navigateTo('events');
  };

  const handleDeleteEvent = (id, name) => {
    setEvents((prev) => prev.filter((item) => item.id !== id));
    showToast(`Deleted event "${name}".`, 'success');
  };

  const handleSaveFestival = (festivalPayload) => {
    if (festivalPayload.id) {
      setFestivals((prev) =>
        prev.map((item) => (item.id === festivalPayload.id ? festivalPayload : item))
      );
      showToast(`Updated festival "${festivalPayload.festivalname}".`, 'success');
      navigateTo(festivalReturnRoute);
      return;
    }

    const newFestival = {
      ...festivalPayload,
      id: `fest-${Date.now()}`,
    };
    setFestivals((prev) => [newFestival, ...prev]);
    showToast(`Added festival "${festivalPayload.festivalname}".`, 'success');
    navigateTo(festivalReturnRoute);
  };

  const handleDeleteFestival = (id, name) => {
    setFestivals((prev) => prev.filter((item) => item.id !== id));
    showToast(`Deleted festival "${name}".`, 'success');
  };

  const loadPoojaPackages = useCallback(
    async (page = 1, nextFilters = poojaPackagesFilters) => {
      setPoojaPackagesFilters(nextFilters);
      setPoojaPackagesLoading(true);
      try {
        const result = await apiService.getPoojaPackages({
          categoryid: nextFilters.categoryid,
          subcategoryid: nextFilters.subcategoryid,
          poojatype: 'package',
          status: nextFilters.status,
          page,
          limit: 30,
        });
        setPoojaPackages(result.poojas);
        setPoojaPackagesPagination(result.pagination);
        return result;
      } catch (error) {
        showToast(error?.message || 'Failed to fetch pooja packages.', 'error');
        return null;
      } finally {
        setPoojaPackagesLoading(false);
      }
    },
    [poojaPackagesFilters, showToast]
  );

  useEffect(() => {
    if (!authUser) return;
    let ignore = false;
    apiService
      .getPoojaPackages({
        poojatype: 'package',
        status: 'active',
        page: 1,
        limit: 30,
      })
      .then((result) => {
        if (ignore) return;
        setPoojaPackages(result.poojas);
        setPoojaPackagesPagination(result.pagination);
      })
      .catch((error) => {
        if (ignore) return;
        showToast(error?.message || 'Failed to fetch pooja packages.', 'error');
      });
    return () => {
      ignore = true;
    };
  }, [authUser, showToast]);

  const handleSavePoojaPackage = async (poojaModel, uploadOptions = {}) => {
    try {
      if (poojaModel.id) {
        const res = await apiService.updatePoojaPackage(
          poojaModel,
          uploadOptions
        );
        showToast(
          res?.message || `Updated pooja package "${poojaModel.poojaname}".`,
          'success'
        );
        await loadPoojaPackages(
          poojaPackagesPagination.currentPage || 1,
          poojaPackagesFilters
        );
        navigateTo('pooja-packages');
        return;
      }

      const res = await apiService.addPoojaPackage(poojaModel, uploadOptions);
      showToast(
        res?.message || `Added pooja package "${poojaModel.poojaname}".`,
        'success'
      );
      await loadPoojaPackages(1, poojaPackagesFilters);
      navigateTo('pooja-packages');
    } catch (error) {
      showToast(error?.message || 'Failed to save pooja package.', 'error');
      throw error;
    }
  };

  const handleDeletePoojaPackage = async (id, name) => {
    try {
      const res = await apiService.deletePoojaPackage(id);
      showToast(
        res?.message || `Deleted pooja package "${name}".`,
        'success'
      );
      const nextPage =
        poojaPackages.length <= 1 && poojaPackagesPagination.currentPage > 1
          ? poojaPackagesPagination.currentPage - 1
          : poojaPackagesPagination.currentPage || 1;
      await loadPoojaPackages(nextPage, poojaPackagesFilters);
    } catch (error) {
      showToast(
        error?.message || `Failed to delete pooja package "${name}".`,
        'error'
      );
    }
  };

  const loadSpecificPoojas = useCallback(
    async (page = 1, nextFilters = specificPoojasFilters) => {
      setSpecificPoojasFilters(nextFilters);
      setSpecificPoojasLoading(true);
      try {
        const result = await apiService.getPoojaPackages({
          categoryid: nextFilters.categoryid,
          subcategoryid: nextFilters.subcategoryid,
          poojatype: 'specific',
          status: nextFilters.status,
          page,
          limit: 30,
        });
        setSpecificPoojas(result.poojas);
        setSpecificPoojasPagination(result.pagination);
        return result;
      } catch (error) {
        showToast(error?.message || 'Failed to fetch specific poojas.', 'error');
        return null;
      } finally {
        setSpecificPoojasLoading(false);
      }
    },
    [specificPoojasFilters, showToast]
  );

  useEffect(() => {
    if (!authUser) return;
    let ignore = false;
    apiService
      .getPoojaPackages({
        poojatype: 'specific',
        status: 'active',
        page: 1,
        limit: 30,
      })
      .then((result) => {
        if (ignore) return;
        setSpecificPoojas(result.poojas);
        setSpecificPoojasPagination(result.pagination);
      })
      .catch((error) => {
        if (ignore) return;
        showToast(error?.message || 'Failed to fetch specific poojas.', 'error');
      });
    return () => {
      ignore = true;
    };
  }, [authUser, showToast]);

  const handleSaveSpecificPooja = async (specificModel, uploadOptions = {}) => {
    try {
      if (specificModel.id) {
        const res = await apiService.updatePoojaPackage(
          specificModel,
          uploadOptions
        );
        showToast(
          res?.message || `Updated specific pooja "${specificModel.poojaname}".`,
          'success'
        );
        await loadSpecificPoojas(
          specificPoojasPagination.currentPage || 1,
          specificPoojasFilters
        );
        navigateTo('specific-poojas');
        return;
      }

      const res = await apiService.addPoojaPackage(specificModel, uploadOptions);
      showToast(
        res?.message || `Added specific pooja "${specificModel.poojaname}".`,
        'success'
      );
      await loadSpecificPoojas(1, specificPoojasFilters);
      navigateTo('specific-poojas');
    } catch (error) {
      showToast(error?.message || 'Failed to save specific pooja.', 'error');
      throw error;
    }
  };

  const handleDeleteSpecificPooja = async (id, name) => {
    try {
      const res = await apiService.deletePoojaPackage(id);
      showToast(
        res?.message || `Deleted specific pooja "${name}".`,
        'success'
      );
      const nextPage =
        specificPoojas.length <= 1 && specificPoojasPagination.currentPage > 1
          ? specificPoojasPagination.currentPage - 1
          : specificPoojasPagination.currentPage || 1;
      await loadSpecificPoojas(nextPage, specificPoojasFilters);
    } catch (error) {
      showToast(
        error?.message || `Failed to delete specific pooja "${name}".`,
        'error'
      );
    }
  };

  const loadStarRaasiPoojas = useCallback(
    async (page = 1, nextFilters = starRaasiPoojasFilters) => {
      setStarRaasiPoojasFilters(nextFilters);
      setStarRaasiPoojasLoading(true);
      try {
        const result = await apiService.getPoojaPackages({
          categoryid: nextFilters.categoryid,
          subcategoryid: nextFilters.subcategoryid,
          poojatype: 'star_rasi',
          status: nextFilters.status,
          page,
          limit: 30,
        });
        setStarRaasiPoojas(result.poojas);
        setStarRaasiPoojasPagination(result.pagination);
        return result;
      } catch (error) {
        showToast(
          error?.message || 'Failed to fetch star/raasi poojas.',
          'error'
        );
        return null;
      } finally {
        setStarRaasiPoojasLoading(false);
      }
    },
    [starRaasiPoojasFilters, showToast]
  );

  useEffect(() => {
    if (!authUser) return;
    let ignore = false;
    apiService
      .getPoojaPackages({
        poojatype: 'star_rasi',
        status: 'active',
        page: 1,
        limit: 30,
      })
      .then((result) => {
        if (ignore) return;
        setStarRaasiPoojas(result.poojas);
        setStarRaasiPoojasPagination(result.pagination);
      })
      .catch((error) => {
        if (ignore) return;
        showToast(
          error?.message || 'Failed to fetch star/raasi poojas.',
          'error'
        );
      });
    return () => {
      ignore = true;
    };
  }, [authUser, showToast]);

  const handleSaveStarRaasiPooja = async (starRasiModel, uploadOptions = {}) => {
    try {
      if (starRasiModel.id) {
        const res = await apiService.updatePoojaPackage(
          starRasiModel,
          uploadOptions
        );
        showToast(
          res?.message || `Updated star/raasi pooja "${starRasiModel.poojaname}".`,
          'success'
        );
        await loadStarRaasiPoojas(
          starRaasiPoojasPagination.currentPage || 1,
          starRaasiPoojasFilters
        );
        navigateTo('star-raasi-poojas');
        return;
      }

      const res = await apiService.addPoojaPackage(
        starRasiModel,
        uploadOptions
      );
      showToast(
        res?.message || `Added star/raasi pooja "${starRasiModel.poojaname}".`,
        'success'
      );
      await loadStarRaasiPoojas(1, starRaasiPoojasFilters);
      navigateTo('star-raasi-poojas');
    } catch (error) {
      showToast(error?.message || 'Failed to save star/raasi pooja.', 'error');
      throw error;
    }
  };

  const handleDeleteStarRaasiPooja = async (id, name) => {
    try {
      const res = await apiService.deletePoojaPackage(id);
      showToast(
        res?.message || `Deleted star/raasi pooja "${name}".`,
        'success'
      );
      const nextPage =
        starRaasiPoojas.length <= 1 && starRaasiPoojasPagination.currentPage > 1
          ? starRaasiPoojasPagination.currentPage - 1
          : starRaasiPoojasPagination.currentPage || 1;
      await loadStarRaasiPoojas(nextPage, starRaasiPoojasFilters);
    } catch (error) {
      showToast(
        error?.message || `Failed to delete star/raasi pooja "${name}".`,
        'error'
      );
    }
  };

  const handleSaveRaasi = (raasiPayload) => {
    if (raasiPayload.id) {
      setRaasiList((prev) =>
        prev.map((item) => (item.id === raasiPayload.id ? raasiPayload : item))
      );
      showToast(`Updated raasi "${raasiPayload.raasiname}".`, 'success');
      navigateTo('raasi');
      return;
    }

    const newRaasi = {
      ...raasiPayload,
      id: `raasi-${Date.now()}`,
    };
    setRaasiList((prev) => [newRaasi, ...prev]);
    showToast(`Added raasi "${raasiPayload.raasiname}".`, 'success');
    navigateTo('raasi');
  };

  const handleDeleteRaasi = (id, name) => {
    setRaasiList((prev) => prev.filter((item) => item.id !== id));
    showToast(`Deleted raasi "${name}".`, 'success');
  };

  const loadMonthlyPoojas = useCallback(
    async (page = 1, nextFilters = monthlyPoojasFilters) => {
      setMonthlyPoojasFilters(nextFilters);
      setMonthlyPoojasLoading(true);
      try {
        const result = await apiService.getPoojaPackages({
          categoryid: nextFilters.categoryid,
          subcategoryid: nextFilters.subcategoryid,
          poojatype: 'monthly',
          status: nextFilters.status,
          page,
          limit: 30,
        });
        setMonthlyPoojas(result.poojas);
        setMonthlyPoojasPagination(result.pagination);
        return result;
      } catch (error) {
        showToast(error?.message || 'Failed to fetch monthly poojas.', 'error');
        return null;
      } finally {
        setMonthlyPoojasLoading(false);
      }
    },
    [monthlyPoojasFilters, showToast]
  );

  useEffect(() => {
    if (!authUser) return;
    let ignore = false;
    apiService
      .getPoojaPackages({
        poojatype: 'monthly',
        status: 'active',
        page: 1,
        limit: 30,
      })
      .then((result) => {
        if (ignore) return;
        setMonthlyPoojas(result.poojas);
        setMonthlyPoojasPagination(result.pagination);
      })
      .catch((error) => {
        if (ignore) return;
        showToast(error?.message || 'Failed to fetch monthly poojas.', 'error');
      });
    return () => {
      ignore = true;
    };
  }, [authUser, showToast]);

  const handleSaveMonthlyPooja = async (monthlyModel, uploadOptions = {}) => {
    try {
      if (monthlyModel.id) {
        const res = await apiService.updatePoojaPackage(
          monthlyModel,
          uploadOptions
        );
        showToast(
          res?.message || `Updated monthly pooja "${monthlyModel.poojaname}".`,
          'success'
        );
        await loadMonthlyPoojas(
          monthlyPoojasPagination.currentPage || 1,
          monthlyPoojasFilters
        );
        navigateTo('monthly-poojas');
        return;
      }

      const res = await apiService.addPoojaPackage(monthlyModel, uploadOptions);
      showToast(
        res?.message || `Added monthly pooja "${monthlyModel.poojaname}".`,
        'success'
      );
      await loadMonthlyPoojas(1, monthlyPoojasFilters);
      navigateTo('monthly-poojas');
    } catch (error) {
      showToast(error?.message || 'Failed to save monthly pooja.', 'error');
      throw error;
    }
  };

  const handleDeleteMonthlyPooja = async (id, name) => {
    try {
      const res = await apiService.deletePoojaPackage(id);
      showToast(
        res?.message || `Deleted monthly pooja "${name}".`,
        'success'
      );
      const nextPage =
        monthlyPoojas.length <= 1 && monthlyPoojasPagination.currentPage > 1
          ? monthlyPoojasPagination.currentPage - 1
          : monthlyPoojasPagination.currentPage || 1;
      await loadMonthlyPoojas(nextPage, monthlyPoojasFilters);
    } catch (error) {
      showToast(
        error?.message || `Failed to delete monthly pooja "${name}".`,
        'error'
      );
    }
  };

  const allPoojas = useMemo(() => {
    const byId = new Map();
    [
      ...poojaPackages,
      ...specificPoojas,
      ...starRaasiPoojas,
      ...monthlyPoojas,
    ].forEach((pooja) => {
      if (pooja && pooja.id !== null && pooja.id !== undefined) {
        byId.set(String(pooja.id), pooja);
      }
    });
    return Array.from(byId.values());
  }, [poojaPackages, specificPoojas, starRaasiPoojas, monthlyPoojas]);

  const effectiveAssignPoojaId =
    assignPoojaFilters.poojaid ||
    (allPoojas.length > 0 ? String(allPoojas[0].id) : '');

  const loadAssignedPoojaTemples = useCallback(
    async (nextFilters = { poojaid: effectiveAssignPoojaId, poojadate: '' }) => {
      const targetPoojaId = nextFilters?.poojaid || effectiveAssignPoojaId;
      const normalizedFilters = {
        poojaid: targetPoojaId ? String(targetPoojaId) : '',
        poojadate: nextFilters?.poojadate || '',
      };
      setAssignPoojaFilters(normalizedFilters);
      if (!normalizedFilters.poojaid) {
        setAssignedPoojaTemples([]);
        return [];
      }
      setAssignPoojasLoading(true);
      try {
        const result = await apiService.getPoojaTempleDetails(normalizedFilters);
        setAssignedPoojaTemples(result.temples);
        return result.temples;
      } catch (error) {
        showToast(
          error?.message || 'Failed to fetch assigned pooja temples.',
          'error'
        );
        return [];
      } finally {
        setAssignPoojasLoading(false);
      }
    },
    [effectiveAssignPoojaId, showToast]
  );

  const refreshPoojaDetail = useCallback(
    async (id) => {
      if (!id) return null;
      try {
        const result = await apiService.getPoojaPackageById(id);
        setPoojaDetail(result.pooja);
        return result.pooja;
      } catch (error) {
        showToast(
          error?.message || 'Failed to fetch pooja details.',
          'error'
        );
        return null;
      } finally {
        setPoojaDetailLoading(false);
      }
    },
    [showToast]
  );

  const handleBulkAssignPoojaTemples = async (
    bulkModel,
    returnRoute = 'assign-pooja-temples'
  ) => {
    try {
      const res = await apiService.addBulkPoojaTemples(bulkModel);
      showToast(
        res?.message || 'Assigned temples to pooja successfully.',
        'success'
      );
      await loadAssignedPoojaTemples({
        poojaid: String(bulkModel.poojaid),
        poojadate: assignPoojaFilters.poojadate || '',
      });
      if (
        poojaDetail &&
        String(poojaDetail.id) === String(bulkModel.poojaid)
      ) {
        await refreshPoojaDetail(bulkModel.poojaid);
      }
      navigateTo(returnRoute);
    } catch (error) {
      showToast(
        error?.message || 'Failed to assign temples to pooja.',
        'error'
      );
      throw error;
    }
  };

  const handleUpdateAssignedPoojaTemple = async (
    entryModel,
    returnRoute = 'assign-pooja-temples'
  ) => {
    try {
      const res = await apiService.updatePoojaTemple(entryModel);
      showToast(
        res?.message ||
          `Updated assigned temple "${entryModel.templename}".`,
        'success'
      );
      await loadAssignedPoojaTemples({
        poojaid: String(entryModel.poojaid),
        poojadate: assignPoojaFilters.poojadate || '',
      });
      if (
        !returnRoute ||
        (poojaDetail && String(poojaDetail.id) === String(entryModel.poojaid))
      ) {
        await refreshPoojaDetail(entryModel.poojaid);
      }
      if (returnRoute) {
        navigateTo(returnRoute);
      }
    } catch (error) {
      showToast(
        error?.message || 'Failed to update assigned pooja temple.',
        'error'
      );
      throw error;
    }
  };

  const handleDeleteAssignedPoojaTemple = async (id, name) => {
    try {
      const res = await apiService.deletePoojaTemple(id);
      showToast(
        res?.message || `Deleted assigned temple "${name}".`,
        'success'
      );
      await loadAssignedPoojaTemples({
        poojaid: effectiveAssignPoojaId,
        poojadate: assignPoojaFilters.poojadate || '',
      });
    } catch (error) {
      showToast(
        error?.message || `Failed to delete assigned temple "${name}".`,
        'error'
      );
    }
  };

  const handleDeletePoojaDetailTemple = async (id, name, poojaId) => {
    try {
      const res = await apiService.deletePoojaTemple(id);
      showToast(
        res?.message || `Deleted assigned temple "${name}".`,
        'success'
      );
      await refreshPoojaDetail(poojaId);
      if (
        effectiveAssignPoojaId &&
        String(effectiveAssignPoojaId) === String(poojaId)
      ) {
        await loadAssignedPoojaTemples({
          poojaid: String(poojaId),
          poojadate: assignPoojaFilters.poojadate || '',
        });
      }
    } catch (error) {
      showToast(
        error?.message || `Failed to delete assigned temple "${name}".`,
        'error'
      );
    }
  };

  const loadDailyPoojas = useCallback(
    async (nextFilters = dailyPoojaFilters) => {
      const normalized = {
        fromdate: nextFilters?.fromdate || getCurrentMonthDateRange().fromdate,
        todate: nextFilters?.todate || getCurrentMonthDateRange().todate,
      };
      setDailyPoojaFilters(normalized);
      setDailyPoojasLoading(true);
      try {
        const result = await apiService.getDailyPoojas(normalized);
        setDailyPoojas(result.dailyPoojas);
        return result.dailyPoojas;
      } catch (error) {
        showToast(
          error?.message || 'Failed to fetch daily pooja schedules.',
          'error'
        );
        return [];
      } finally {
        setDailyPoojasLoading(false);
      }
    },
    [dailyPoojaFilters, showToast]
  );

  useEffect(() => {
    if (!authUser) return;
    const initialRange = getCurrentMonthDateRange();
    let ignore = false;
    apiService
      .getDailyPoojas(initialRange)
      .then((result) => {
        if (!ignore) {
          setDailyPoojas(result.dailyPoojas);
        }
      })
      .catch((error) => {
        if (!ignore) {
          showToast(
            error?.message || 'Failed to fetch daily pooja schedules.',
            'error'
          );
        }
      });
    return () => {
      ignore = true;
    };
  }, [authUser, showToast]);

  const handleSaveDailyPooja = async (dailyModel) => {
    try {
      if (dailyModel.id) {
        const res = await apiService.updateDailyPooja(dailyModel);
        showToast(
          res?.message ||
            `Updated daily pooja list for "${dailyModel.poojadate}".`,
          'success'
        );
        await loadDailyPoojas(dailyPoojaFilters);
        navigateTo('daily-poojas');
        return;
      }

      const res = await apiService.addDailyPooja(dailyModel);
      showToast(
        res?.message ||
          `Added daily pooja list for "${dailyModel.poojadate}".`,
        'success'
      );
      await loadDailyPoojas(dailyPoojaFilters);
      navigateTo('daily-poojas');
    } catch (error) {
      showToast(
        error?.message || 'Failed to save daily pooja schedule.',
        'error'
      );
      throw error;
    }
  };

  const handleDeleteDailyPooja = async (id, label) => {
    try {
      const res = await apiService.deleteDailyPooja(id);
      showToast(
        res?.message || `Deleted daily pooja list for "${label}".`,
        'success'
      );
      await loadDailyPoojas(dailyPoojaFilters);
    } catch (error) {
      showToast(
        error?.message || `Failed to delete daily pooja list for "${label}".`,
        'error'
      );
    }
  };

  const handleSaveFastingDay = (fastingDayPayload) => {
    if (fastingDayPayload.id) {
      setFastingDays((prev) =>
        prev.map((item) => (item.id === fastingDayPayload.id ? fastingDayPayload : item))
      );
      showToast(`Updated fasting day "${fastingDayPayload.name}".`, 'success');
      navigateTo('fasting-days');
      return;
    }

    const newFastingDay = {
      ...fastingDayPayload,
      id: `fast-${Date.now()}`,
    };
    setFastingDays((prev) => [newFastingDay, ...prev]);
    showToast(`Added fasting day "${fastingDayPayload.name}".`, 'success');
    navigateTo('fasting-days');
  };

  const handleDeleteFastingDay = (id, name) => {
    setFastingDays((prev) => prev.filter((item) => item.id !== id));
    showToast(`Deleted fasting day "${name}".`, 'success');
  };

  const saveSupportPaymentOptions = (nextOptions) => {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.supportPaymentOptions,
        JSON.stringify(nextOptions)
      );
    } catch {
      showToast('Unable to save support payment images to browser storage.', 'error');
      return false;
    }

    setSupportPaymentOptions(nextOptions);
    return true;
  };

  const handleAddSupportPaymentOption = (image) => {
    const newOption = {
      id: `payment-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      image,
    };
    if (saveSupportPaymentOptions([newOption, ...supportPaymentOptions])) {
      showToast('Support payment image added successfully.', 'success');
    }
  };

  const handleDeleteSupportPaymentOption = (id) => {
    const nextOptions = supportPaymentOptions.filter((item) => item.id !== id);
    if (saveSupportPaymentOptions(nextOptions)) {
      showToast('Support payment image removed.', 'success');
    }
  };

  const saveFreebiesItems = (key, setItems, items, successMessage) => {
    try {
      window.localStorage.setItem(key, JSON.stringify(items));
    } catch {
      showToast('Unable to save image data to browser storage. Try a smaller image.', 'error');
      return false;
    }

    setItems(items);
    showToast(successMessage, 'success');
    return true;
  };

  const makeFreebiesSaveHandler = (key, setItems, currentItems, prefix, label) => (payload) => {
    const isEditing = Boolean(payload.id);
    const item = {
      ...payload,
      id: payload.id || `${prefix}-${Date.now()}`,
    };
    const nextItems = isEditing
      ? currentItems.map((existing) => (existing.id === item.id ? item : existing))
      : [item, ...currentItems];
    if (saveFreebiesItems(
      key,
      setItems,
      nextItems,
      `${isEditing ? 'Updated' : 'Added'} ${label} successfully.`
    )) {
      navigateTo(
        label === 'god'
          ? 'freebies-all-gods'
          : label === 'eGreeting'
            ? 'freebies-egreeting'
            : 'freebies-image-gallery'
      );
    }
  };

  const handleSaveGod = makeFreebiesSaveHandler(
    STORAGE_KEYS.gods,
    setGods,
    gods,
    'god',
    'god'
  );
  const handleSaveEgreeting = makeFreebiesSaveHandler(
    STORAGE_KEYS.egreetings,
    setEgreetings,
    egreetings,
    'egreeting',
    'eGreeting'
  );
  const handleSaveGalleryImage = makeFreebiesSaveHandler(
    STORAGE_KEYS.imageGallery,
    setImageGallery,
    imageGallery,
    'gallery',
    'gallery image'
  );

  const makeFreebiesDeleteHandler = (key, setItems, currentItems, label) => (id) => {
    const nextItems = currentItems.filter((item) => item.id !== id);
    saveFreebiesItems(key, setItems, nextItems, `Deleted ${label} successfully.`);
  };

  const handleDeleteGod = makeFreebiesDeleteHandler(
    STORAGE_KEYS.gods,
    setGods,
    gods,
    'god'
  );
  const handleDeleteEgreeting = makeFreebiesDeleteHandler(
    STORAGE_KEYS.egreetings,
    setEgreetings,
    egreetings,
    'eGreeting'
  );
  const handleDeleteGalleryImage = makeFreebiesDeleteHandler(
    STORAGE_KEYS.imageGallery,
    setImageGallery,
    imageGallery,
    'gallery image'
  );

  const handleUpdateWayBillOrder = (updatedOrder) => {
    setWayBillOrders((prev) =>
      prev.map((item) => (item.id === updatedOrder.id ? updatedOrder : item))
    );
    showToast(`Updated WayBill / Status for ${updatedOrder.orderNo}.`, 'success');
  };

  const handleSaveSolarLamp = (lampPayload) => {
    if (lampPayload.id) {
      setSolarLamps((prev) =>
        prev.map((item) => (item.id === lampPayload.id ? lampPayload : item))
      );
      showToast(`Updated solar lamp "${lampPayload.name}".`, 'success');
      navigateTo('shopping-solar-lamps');
      return;
    }

    const newLamp = {
      ...lampPayload,
      id: `sl-${Date.now()}`,
    };
    setSolarLamps((prev) => [newLamp, ...prev]);
    showToast(`Added solar lamp "${lampPayload.name}".`, 'success');
    navigateTo('shopping-solar-lamps');
  };

  const handleDeleteSolarLamp = (id, name) => {
    setSolarLamps((prev) => prev.filter((item) => item.id !== id));
    showToast(`Deleted solar lamp "${name}".`, 'success');
  };

  const handleSaveFamousTemple = (templePayload) => {
    if (templePayload.id) {
      setFamousTemples((prev) =>
        prev.map((item) => (item.id === templePayload.id ? templePayload : item))
      );
      showToast(`Updated famous temple "${templePayload.templeName}".`, 'success');
      navigateTo('shopping-famous-temples');
      return;
    }

    const newFamousTemple = {
      ...templePayload,
      id: `ft-${Date.now()}`,
    };
    setFamousTemples((prev) => [newFamousTemple, ...prev]);
    showToast(`Added famous temple "${templePayload.templeName}".`, 'success');
    navigateTo('shopping-famous-temples');
  };

  const handleDeleteFamousTemple = (id, name) => {
    setFamousTemples((prev) => prev.filter((item) => item.id !== id));
    showToast(`Deleted famous temple "${name}".`, 'success');
  };

  const routeParts = activeRoute.split('/');
  const baseMenu = routeParts[0];
  const subAction = routeParts[1] || '';
  const editItemId = routeParts[2] || '';

  useEffect(() => {
    if (
      !authUser ||
      (baseMenu !== 'pooja-packages' &&
        baseMenu !== 'specific-poojas' &&
        baseMenu !== 'star-raasi-poojas' &&
        baseMenu !== 'monthly-poojas') ||
      (subAction !== 'view' && subAction !== 'assign') ||
      !editItemId
    ) {
      return;
    }
    let ignore = false;
    apiService
      .getPoojaPackageById(editItemId)
      .then((result) => {
        if (!ignore) {
          setPoojaDetail(result.pooja);
          setPoojaDetailLoading(false);
        }
      })
      .catch((error) => {
        if (!ignore) {
          setPoojaDetail(null);
          setPoojaDetailLoading(false);
          showToast(
            error?.message || 'Failed to fetch pooja package details.',
            'error'
          );
        }
      });
    return () => {
      ignore = true;
    };
  }, [authUser, baseMenu, subAction, editItemId, showToast]);

  useEffect(() => {
    if (
      !authUser ||
      baseMenu !== 'assign-pooja-temples' ||
      !effectiveAssignPoojaId
    ) {
      return;
    }
    let ignore = false;
    apiService
      .getPoojaTempleDetails({
        poojaid: effectiveAssignPoojaId,
        poojadate: assignPoojaFilters.poojadate,
      })
      .then((result) => {
        if (!ignore) {
          setAssignedPoojaTemples(result.temples);
          setAssignPoojasLoading(false);
        }
      })
      .catch((error) => {
        if (!ignore) {
          setAssignedPoojaTemples([]);
          setAssignPoojasLoading(false);
          showToast(
            error?.message || 'Failed to fetch assigned pooja temples.',
            'error'
          );
        }
      });
    return () => {
      ignore = true;
    };
  }, [
    authUser,
    baseMenu,
    effectiveAssignPoojaId,
    assignPoojaFilters.poojadate,
    showToast,
  ]);

  const pageMetaMap = {
    dashboard: 'Dashboard',
    'pooja-categories': 'Pooja Categories — Main Category',
    'pooja-subcategories': 'Pooja Categories — Sub Category',
    'pooja-packages': 'Poojas — Pooja Packages',
    'specific-poojas': 'Poojas — Specific Poojas',
    'star-raasi-poojas': 'Poojas — Star/Raasi Pooja',
    'monthly-poojas': 'Poojas — Monthly Pooja',
    'assign-pooja-temples': 'Poojas — Assign Pooja Temple',
    'daily-poojas': 'Poojas — Daily Pooja List',
    'fasting-days': 'Poojas — Fasting Days',
    'support-payment-options': 'Support Payment Options',
    'freebies-all-gods': 'Freebies — All Gods',
    'freebies-downloads': 'Freebies — Downloads',
    'freebies-egreeting': 'Freebies — eGreeting',
    'freebies-image-gallery': 'Freebies — Image Gallery',
    'freebies-festivals': 'Freebies — Festivals',
    raasi: 'Raasi',
    temples: 'Temples',
    events: 'Events',
    orders: 'Orders',
    'shopping-solar-lamps': 'Shopping — Solar Lamps',
    'shopping-famous-temples': 'Shopping — Famous Temples',
    festivals: 'Festivals',
    'contact-us': 'Contact Us',
    settings: 'Settings',
    'admin-order-report': 'Admin Menu — Order Report',
    'admin-invoice-document': 'Admin Menu — Invoice Document',
    'admin-update-way-bill': 'Admin Menu — Update Way Bill',
    'admin-alert-mail': 'Admin Menu — Alert Mail',
    'admin-waybill-bulk-upload': 'Admin Menu — Waybill Bulk Upload',
    'admin-edit-compliments': 'Admin Menu — Edit Compliments',
    'admin-change-password': 'Admin Menu — Change Password',
    'admin-app-order-status': 'Admin Menu — App Order Status',
    'admin-approved-orders-by-date-range': 'Admin Menu — Approved Orders by Date Range',
    'admin-order-status-custom-order-nos': 'Admin Menu — Order Status for Custom Order Nos',
    'admin-shipping-address-labels': 'Admin Menu — Shipping Address Labels',
    'admin-despatch-mail': 'Admin Menu — Despatch Mail',
    'admin-order-confirmation-mail': 'Admin Menu — Order Confirmation Mail',
    'admin-log-out': 'Admin Menu — Log Out',
  };

  const baseTitle = pageMetaMap[baseMenu] || pageMetaMap.dashboard;
  const pageTitle =
    subAction === 'add'
      ? `${baseTitle} — Add`
      : subAction === 'edit'
        ? `${baseTitle} — Edit`
        : subAction === 'view'
          ? `${baseTitle} — View`
          : subAction === 'assign'
            ? `${baseTitle} — Assign Temples`
            : baseTitle;

  const handleGlobalSearchChange = (value) => {
    setGlobalSearch(value);
    if (value.trim() && (baseMenu === 'dashboard' || baseMenu === 'settings')) {
      navigateTo('temples');
    }
  };

  const defaultPageSize = Number(settings.itemsPerPage) || 10;

  const renderPage = () => {
    if (baseMenu === 'dashboard') {
      return (
        <DashboardPage
          temples={temples}
          categories={categories}
          onNavigate={(menu) => navigateTo(menu)}
        />
      );
    }

    if (baseMenu === 'pooja-categories') {
      if (subAction === 'add') {
        return (
          <PoojaCategoryFormPage
            key="cat-add"
            initialCategory={null}
            onSave={handleSaveCategory}
            onCancel={() => navigateTo('pooja-categories')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'edit') {
        const target =
          categories.find((item) => String(item.id) === String(editItemId)) || null;
        return (
          <PoojaCategoryFormPage
            key={`cat-edit-${target?.id || 'missing'}`}
            initialCategory={target}
            onSave={handleSaveCategory}
            onCancel={() => navigateTo('pooja-categories')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'view') {
        const target =
          categories.find((item) => String(item.id) === String(editItemId)) || null;
        const catLabel = target ? target.categoryname || target.name : '';
        return (
          <DetailViewPage
            title={catLabel || 'Main Category Details'}
            subtitle="Pooja Categories • Main Category Details"
            fields={
              target
                ? [{ label: 'Main Category Name', value: catLabel, fullWidth: true }]
                : []
            }
            editLabel="Edit Main Category"
            onBack={() => navigateTo('pooja-categories')}
            onEdit={target ? () => navigateTo(`pooja-categories/edit/${target.id}`) : null}
            notFoundMessage={
              categoriesLoading && !target
                ? 'Loading main category details...'
                : target
                  ? ''
                  : 'The requested main category record could not be found.'
            }
          />
        );
      }
      return (
        <PoojaCategoriesPage
          categories={categories}
          isLoading={categoriesLoading}
          globalSearch={globalSearch}
          defaultPageSize={defaultPageSize}
          onAddCategory={() => navigateTo('pooja-categories/add')}
          onViewCategory={(cat) => navigateTo(`pooja-categories/view/${cat.id}`)}
          onEditCategory={(cat) => navigateTo(`pooja-categories/edit/${cat.id}`)}
          onDeleteCategory={handleDeleteCategory}
        />
      );
    }

    if (baseMenu === 'pooja-subcategories') {
      if (subAction === 'add') {
        return (
          <PoojaSubCategoryFormPage
            key="subcat-add"
            categories={categories}
            initialSubCategory={null}
            onSave={handleSaveSubCategory}
            onCancel={() => navigateTo('pooja-subcategories')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'edit') {
        const target =
          subCategories.find((item) => String(item.id) === String(editItemId)) ||
          null;
        return (
          <PoojaSubCategoryFormPage
            key={`subcat-edit-${target?.id || 'missing'}`}
            categories={categories}
            initialSubCategory={target}
            onSave={handleSaveSubCategory}
            onCancel={() => navigateTo('pooja-subcategories')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'view') {
        const target =
          subCategories.find((item) => String(item.id) === String(editItemId)) ||
          null;
        const subLabel = target ? target.subcategoryname || target.name : '';
        const mainCat = target
          ? categories.find(
            (c) => String(c.id) === String(target.categoryid ?? target.mainCategoryId)
          )?.categoryname || 'Unassigned'
          : '';
        return (
          <DetailViewPage
            title={subLabel || 'Sub Category Details'}
            subtitle="Pooja Categories • Sub Category Details"
            fields={
              target
                ? [
                  { label: 'Main Category Name', value: mainCat },
                  { label: 'Sub Category Name', value: subLabel },
                ]
                : []
            }
            editLabel="Edit Sub Category"
            onBack={() => navigateTo('pooja-subcategories')}
            onEdit={
              target ? () => navigateTo(`pooja-subcategories/edit/${target.id}`) : null
            }
            notFoundMessage={
              subCategoriesLoading && !target
                ? 'Loading sub category details...'
                : target
                  ? ''
                  : 'The requested sub category record could not be found.'
            }
          />
        );
      }
      return (
        <PoojaSubCategoriesPage
          categories={categories}
          subCategories={subCategories}
          selectedCategoryId={selectedSubCategoryFilterId}
          isLoading={subCategoriesLoading}
          globalSearch={globalSearch}
          defaultPageSize={defaultPageSize}
          onSelectCategoryFilter={(nextId) => loadSubCategories(nextId)}
          onAddSubCategory={() => navigateTo('pooja-subcategories/add')}
          onViewSubCategory={(item) => navigateTo(`pooja-subcategories/view/${item.id}`)}
          onEditSubCategory={(item) => navigateTo(`pooja-subcategories/edit/${item.id}`)}
          onDeleteSubCategory={handleDeleteSubCategory}
        />
      );
    }

    if (baseMenu === 'temples') {
      if (subAction === 'add') {
        return (
          <TempleFormPage
            key="temple-add"
            initialTemple={null}
            onSave={handleSaveTemple}
            onCancel={() => navigateTo('temples')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'edit') {
        const target =
          temples.find((item) => String(item.id) === String(editItemId)) || null;
        return (
          <TempleFormPage
            key={`temple-edit-${target?.id || 'missing'}`}
            initialTemple={target}
            onSave={handleSaveTemple}
            onCancel={() => navigateTo('temples')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'view') {
        const target =
          temples.find((item) => String(item.id) === String(editItemId)) || null;
        return (
          <DetailViewPage
            title={target ? target.templename : 'Temple Details'}
            subtitle="Temples Registry • Full Temple Profile"
            fields={
              target
                ? [
                  { label: 'Temple Name', value: target.templename },
                  { label: 'Main Deity', value: target.maindiety },
                  {
                    label: 'Other Deities',
                    value:
                      target.otherdieties.length > 0
                        ? target.otherdieties.join(', ')
                        : '—',
                  },
                  { label: 'Nearest Town', value: target.nearestdown },
                  { label: 'District', value: target.district },
                  { label: 'State', value: target.state },
                  { label: 'Price', value: `₹${target.price}` },
                  { label: 'Lead Time', value: target.leadtime },
                  { label: 'Location', value: target.location, fullWidth: true },
                  {
                    label: 'Temple Image URLs',
                    value:
                      target.templeimages.length > 0
                        ? target.templeimages.join(', ')
                        : '—',
                    fullWidth: true,
                  },
                  {
                    label: 'Description',
                    value: target.description || '—',
                    fullWidth: true,
                  },
                ]
                : []
            }
            previewImage={
              target?.thumbnailimage
                ? {
                  src: target.thumbnailimage,
                  alt: target.templename,
                  label: 'Thumbnail Image',
                }
                : null
            }
            editLabel="Edit Temple"
            onBack={() => navigateTo('temples')}
            onEdit={target ? () => navigateTo(`temples/edit/${target.id}`) : null}
            notFoundMessage={
              templesLoading && !target
                ? 'Loading temple details...'
                : target
                  ? ''
                  : 'The requested temple record could not be found.'
            }
          />
        );
      }
      return (
        <TemplesPage
          temples={temples}
          pagination={templesPagination}
          isLoading={templesLoading}
          globalSearch={globalSearch}
          defaultPageSize={defaultPageSize}
          onPageChange={(nextPage) => loadTemples(nextPage)}
          onAddTemple={() => navigateTo('temples/add')}
          onViewTemple={(temple) => navigateTo(`temples/view/${temple.id}`)}
          onEditTemple={(temple) => navigateTo(`temples/edit/${temple.id}`)}
          onDeleteTemple={handleDeleteTemple}
        />
      );
    }

    if (baseMenu === 'events') {
      if (subAction === 'add') {
        return (
          <EventFormPage
            key="event-add"
            initialEvent={null}
            temples={temples}
            onSave={handleSaveEvent}
            onCancel={() => navigateTo('events')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'edit') {
        const target = events.find((item) => item.id === editItemId) || null;
        return (
          <EventFormPage
            key={`event-edit-${target?.id || 'missing'}`}
            initialEvent={target}
            temples={temples}
            onSave={handleSaveEvent}
            onCancel={() => navigateTo('events')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'view') {
        const target = events.find((item) => item.id === editItemId) || null;
        const yearVal = target
          ? target.year || (target.eventdate ? target.eventdate.slice(0, 4) : '—')
          : '';
        return (
          <DetailViewPage
            title={target ? target.eventname : 'Event Details'}
            subtitle="Events Schedule • Full Event Details"
            fields={
              target
                ? [
                  { label: 'Event Name', value: target.eventname },
                  { label: 'Event Date', value: target.eventdate },
                  { label: 'Year', value: yearVal },
                  { label: 'Event Price', value: target.eventprice ? `₹${target.eventprice}` : '—' },
                  { label: 'Event Description', value: target.eventdescription, fullWidth: true },
                ]
                : []
            }
            eventTemples={target ? target.eventtemple || [] : undefined}
            editLabel="Edit Event"
            onBack={() => navigateTo('events')}
            onEdit={target ? () => navigateTo(`events/edit/${target.id}`) : null}
            notFoundMessage={target ? '' : 'The requested event record could not be found.'}
          />
        );
      }
      return (
        <EventsPage
          events={events}
          globalSearch={globalSearch}
          defaultPageSize={defaultPageSize}
          onAddEvent={() => navigateTo('events/add')}
          onViewEvent={(evt) => navigateTo(`events/view/${evt.id}`)}
          onEditEvent={(evt) => navigateTo(`events/edit/${evt.id}`)}
          onDeleteEvent={handleDeleteEvent}
        />
      );
    }

    if (baseMenu === 'festivals' || baseMenu === 'freebies-festivals') {
      const festivalRoute = baseMenu;
      if (subAction === 'add') {
        return (
          <FestivalFormPage
            key="festival-add"
            initialFestival={null}
            onSave={handleSaveFestival}
            onCancel={() => navigateTo(festivalRoute)}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'edit') {
        const target = festivals.find((item) => item.id === editItemId) || null;
        return (
          <FestivalFormPage
            key={`festival-edit-${target?.id || 'missing'}`}
            initialFestival={target}
            onSave={handleSaveFestival}
            onCancel={() => navigateTo(festivalRoute)}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'view') {
        const target = festivals.find((item) => item.id === editItemId) || null;
        const yearVal = target
          ? target.year || (target.festivaldate ? target.festivaldate.slice(0, 4) : '—')
          : '';
        return (
          <DetailViewPage
            title={target ? target.festivalname : 'Festival Details'}
            subtitle="Festivals Registry • Full Festival Details"
            fields={
              target
                ? [
                  { label: 'Festival Name', value: target.festivalname },
                  { label: 'Festival Date', value: target.festivaldate },
                  { label: 'Year', value: yearVal },
                  { label: 'Festival Day', value: target.festivalday },
                  { label: 'Description', value: target.description, fullWidth: true },
                ]
                : []
            }
            editLabel="Edit Festival"
            onBack={() => navigateTo(festivalRoute)}
            onEdit={
              target ? () => navigateTo(`${festivalRoute}/edit/${target.id}`) : null
            }
            notFoundMessage={
              target ? '' : 'The requested festival record could not be found.'
            }
          />
        );
      }
      return (
        <FestivalsPage
          festivals={festivals}
          globalSearch={globalSearch}
          defaultPageSize={defaultPageSize}
          onAddFestival={() => navigateTo(`${festivalRoute}/add`)}
          onViewFestival={(fest) => navigateTo(`${festivalRoute}/view/${fest.id}`)}
          onEditFestival={(fest) => navigateTo(`${festivalRoute}/edit/${fest.id}`)}
          onDeleteFestival={handleDeleteFestival}
        />
      );
    }

    if (baseMenu === 'pooja-packages') {
      if (subAction === 'add') {
        return (
          <PoojaPackageFormPage
            key="pooja-package-add"
            initialPackage={null}
            categories={categories}
            subCategories={subCategories}
            onSave={handleSavePoojaPackage}
            onCancel={() => navigateTo('pooja-packages')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'edit') {
        const target =
          poojaPackages.find((item) => String(item.id) === String(editItemId)) ||
          null;
        return (
          <PoojaPackageFormPage
            key={`pooja-package-edit-${target?.id || 'missing'}`}
            initialPackage={target}
            categories={categories}
            subCategories={subCategories}
            onSave={handleSavePoojaPackage}
            onCancel={() => navigateTo('pooja-packages')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'assign') {
        const listMatch =
          poojaPackages.find((item) => String(item.id) === String(editItemId)) ||
          null;
        const assignTarget =
          poojaDetail && String(poojaDetail.id) === String(editItemId)
            ? poojaDetail
            : listMatch;
        const existingTemples =
          poojaDetail && String(poojaDetail.id) === String(editItemId)
            ? poojaDetail.poojatemples || []
            : [];
        return (
          <AssignPoojaTempleFormPage
            key={`pooja-package-assign-${editItemId}`}
            initialAssignment={null}
            defaultPooja={assignTarget}
            defaultPoojaId={editItemId}
            defaultPoojaType="package"
            lockPoojaSelection
            allPoojas={allPoojas}
            temples={temples}
            existingTemples={existingTemples}
            existingTemplesLoading={poojaDetailLoading}
            onDeleteExistingTemple={(templeRowId, templeName) =>
              handleDeletePoojaDetailTemple(templeRowId, templeName, editItemId)
            }
            onSaveBulk={(bulkModel) =>
              handleBulkAssignPoojaTemples(bulkModel, 'pooja-packages')
            }
            onUpdateSingle={(entryModel) =>
              handleUpdateAssignedPoojaTemple(entryModel, null)
            }
            onCancel={() => navigateTo('pooja-packages')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'view') {
        const listMatch =
          poojaPackages.find((item) => String(item.id) === String(editItemId)) ||
          null;
        const target =
          poojaDetail && String(poojaDetail.id) === String(editItemId)
            ? poojaDetail
            : listMatch;
        const catName =
          target?.category?.categoryname ||
          (target
            ? categories.find((c) => String(c.id) === String(target.categoryid))
              ?.categoryname || `Category #${target.categoryid || '—'}`
            : '');
        const subName =
          target?.subcategory?.subcategoryname ||
          (target
            ? subCategories.find(
              (s) => String(s.id) === String(target.subcategoryid)
            )?.subcategoryname ||
            `Sub Category #${target.subcategoryid || '—'}`
            : '');
        return (
          <DetailViewPage
            title={target ? target.poojaname : 'Pooja Package Details'}
            subtitle="Poojas • Pooja Package Details"
            fields={
              target
                ? [
                  { label: 'Pooja Name', value: target.poojaname },
                  { label: 'Package Price', value: `₹${target.packageprice}` },
                  { label: 'Main Category', value: catName },
                  { label: 'Sub Category', value: subName },
                  { label: 'Pooja Type', value: target.poojatype || 'package' },
                  { label: 'Status', value: target.status || 'active' },
                  {
                    label: 'Specifications',
                    value:
                      Array.isArray(target.specifications) &&
                        target.specifications.length > 0
                        ? target.specifications.join(' • ')
                        : '—',
                    fullWidth: true,
                  },
                  {
                    label: 'Description',
                    value: target.description || '—',
                    fullWidth: true,
                  },
                ]
                : []
            }
            previewImage={
              target?.image
                ? {
                  src: target.image,
                  alt: target.poojaname,
                  label: 'Pooja Image',
                }
                : null
            }
            linkedTemples={target?.poojatemples || []}
            linkedTemplesLoading={poojaDetailLoading}
            editLabel="Edit Pooja Package"
            onBack={() => navigateTo('pooja-packages')}
            onEdit={
              target ? () => navigateTo(`pooja-packages/edit/${target.id}`) : null
            }
            notFoundMessage={
              (poojaDetailLoading || poojaPackagesLoading) && !target
                ? 'Loading pooja package details...'
                : target
                  ? ''
                  : 'The requested pooja package record could not be found.'
            }
          />
        );
      }
      return (
        <PoojaPackagesPage
          poojaPackages={poojaPackages}
          categories={categories}
          subCategories={subCategories}
          filters={poojaPackagesFilters}
          pagination={poojaPackagesPagination}
          isLoading={poojaPackagesLoading}
          globalSearch={globalSearch}
          defaultPageSize={defaultPageSize}
          onFilterChange={(nextFilters) => loadPoojaPackages(1, nextFilters)}
          onPageChange={(nextPage) =>
            loadPoojaPackages(nextPage, poojaPackagesFilters)
          }
          onAddPackage={() => navigateTo('pooja-packages/add')}
          onViewPackage={(pkg) => {
            setPoojaDetail(null);
            setPoojaDetailLoading(true);
            navigateTo(`pooja-packages/view/${pkg.id}`);
          }}
          onEditPackage={(pkg) => navigateTo(`pooja-packages/edit/${pkg.id}`)}
          onAssignTemple={(pkg) => {
            setPoojaDetail(null);
            setPoojaDetailLoading(true);
            navigateTo(`pooja-packages/assign/${pkg.id}`);
          }}
          onDeletePackage={handleDeletePoojaPackage}
        />
      );
    }

    if (baseMenu === 'specific-poojas') {
      if (subAction === 'add') {
        return (
          <SpecificPoojaFormPage
            key="specific-pooja-add"
            initialSpecificPooja={null}
            categories={categories}
            subCategories={subCategories}
            onSave={handleSaveSpecificPooja}
            onCancel={() => navigateTo('specific-poojas')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'edit') {
        const target =
          specificPoojas.find((item) => String(item.id) === String(editItemId)) ||
          null;
        return (
          <SpecificPoojaFormPage
            key={`specific-pooja-edit-${target?.id || 'missing'}`}
            initialSpecificPooja={target}
            categories={categories}
            subCategories={subCategories}
            onSave={handleSaveSpecificPooja}
            onCancel={() => navigateTo('specific-poojas')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'assign') {
        const listMatch =
          specificPoojas.find((item) => String(item.id) === String(editItemId)) ||
          null;
        const assignTarget =
          poojaDetail && String(poojaDetail.id) === String(editItemId)
            ? poojaDetail
            : listMatch;
        const existingTemples =
          poojaDetail && String(poojaDetail.id) === String(editItemId)
            ? poojaDetail.poojatemples || []
            : [];
        return (
          <AssignPoojaTempleFormPage
            key={`specific-pooja-assign-${editItemId}`}
            initialAssignment={null}
            defaultPooja={assignTarget}
            defaultPoojaId={editItemId}
            defaultPoojaType="specific"
            lockPoojaSelection
            allPoojas={allPoojas}
            temples={temples}
            existingTemples={existingTemples}
            existingTemplesLoading={poojaDetailLoading}
            onDeleteExistingTemple={(templeRowId, templeName) =>
              handleDeletePoojaDetailTemple(templeRowId, templeName, editItemId)
            }
            onSaveBulk={(bulkModel) =>
              handleBulkAssignPoojaTemples(bulkModel, 'specific-poojas')
            }
            onUpdateSingle={(entryModel) =>
              handleUpdateAssignedPoojaTemple(entryModel, null)
            }
            onCancel={() => navigateTo('specific-poojas')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'view') {
        const listMatch =
          specificPoojas.find((item) => String(item.id) === String(editItemId)) ||
          null;
        const target =
          poojaDetail && String(poojaDetail.id) === String(editItemId)
            ? poojaDetail
            : listMatch;
        const catName =
          target?.category?.categoryname ||
          (target
            ? categories.find((c) => String(c.id) === String(target.categoryid))
              ?.categoryname || `Category #${target.categoryid || '—'}`
            : '');
        const subName =
          target?.subcategory?.subcategoryname ||
          (target
            ? subCategories.find(
              (s) => String(s.id) === String(target.subcategoryid)
            )?.subcategoryname ||
            `Sub Category #${target.subcategoryid || '—'}`
            : '');
        return (
          <DetailViewPage
            title={target ? target.poojaname : 'Specific Pooja Details'}
            subtitle="Poojas • Specific Pooja Details"
            fields={
              target
                ? [
                  { label: 'Pooja Name', value: target.poojaname },
                  { label: 'Main Category', value: catName },
                  { label: 'Sub Category', value: subName },
                  { label: 'Pooja Type', value: target.poojatype || 'specific' },
                  { label: 'Status', value: target.status || 'active' },
                  {
                    label: 'Description',
                    value: target.description || '—',
                    fullWidth: true,
                  },
                ]
                : []
            }
            previewImage={
              target?.image
                ? {
                  src: target.image,
                  alt: target.poojaname,
                  label: 'Pooja Image',
                }
                : null
            }
            linkedTemples={target?.poojatemples || []}
            linkedTemplesLoading={poojaDetailLoading}
            editLabel="Edit Specific Pooja"
            onBack={() => navigateTo('specific-poojas')}
            onEdit={
              target
                ? () => navigateTo(`specific-poojas/edit/${target.id}`)
                : null
            }
            notFoundMessage={
              (poojaDetailLoading || specificPoojasLoading) && !target
                ? 'Loading specific pooja details...'
                : target
                  ? ''
                  : 'The requested specific pooja record could not be found.'
            }
          />
        );
      }
      return (
        <SpecificPoojasPage
          specificPoojas={specificPoojas}
          categories={categories}
          subCategories={subCategories}
          filters={specificPoojasFilters}
          pagination={specificPoojasPagination}
          isLoading={specificPoojasLoading}
          globalSearch={globalSearch}
          defaultPageSize={defaultPageSize}
          onFilterChange={(nextFilters) => loadSpecificPoojas(1, nextFilters)}
          onPageChange={(nextPage) =>
            loadSpecificPoojas(nextPage, specificPoojasFilters)
          }
          onAddSpecificPooja={() => navigateTo('specific-poojas/add')}
          onViewSpecificPooja={(item) => {
            setPoojaDetail(null);
            setPoojaDetailLoading(true);
            navigateTo(`specific-poojas/view/${item.id}`);
          }}
          onEditSpecificPooja={(item) =>
            navigateTo(`specific-poojas/edit/${item.id}`)
          }
          onAssignTemple={(item) => {
            setPoojaDetail(null);
            setPoojaDetailLoading(true);
            navigateTo(`specific-poojas/assign/${item.id}`);
          }}
          onDeleteSpecificPooja={handleDeleteSpecificPooja}
        />
      );
    }

    if (baseMenu === 'star-raasi-poojas') {
      if (subAction === 'add') {
        return (
          <StarRaasiPoojaFormPage
            key="star-raasi-pooja-add"
            initialPooja={null}
            categories={categories}
            subCategories={subCategories}
            onSave={handleSaveStarRaasiPooja}
            onCancel={() => navigateTo('star-raasi-poojas')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'edit') {
        const target =
          starRaasiPoojas.find((item) => String(item.id) === String(editItemId)) ||
          null;
        return (
          <StarRaasiPoojaFormPage
            key={`star-raasi-pooja-edit-${target?.id || 'missing'}`}
            initialPooja={target}
            categories={categories}
            subCategories={subCategories}
            onSave={handleSaveStarRaasiPooja}
            onCancel={() => navigateTo('star-raasi-poojas')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'assign') {
        const listMatch =
          starRaasiPoojas.find(
            (item) => String(item.id) === String(editItemId)
          ) || null;
        const assignTarget =
          poojaDetail && String(poojaDetail.id) === String(editItemId)
            ? poojaDetail
            : listMatch;
        const existingTemples =
          poojaDetail && String(poojaDetail.id) === String(editItemId)
            ? poojaDetail.poojatemples || []
            : [];
        return (
          <AssignPoojaTempleFormPage
            key={`star-raasi-pooja-assign-${editItemId}`}
            initialAssignment={null}
            defaultPooja={assignTarget}
            defaultPoojaId={editItemId}
            defaultPoojaType="star_rasi"
            lockPoojaSelection
            allPoojas={allPoojas}
            temples={temples}
            existingTemples={existingTemples}
            existingTemplesLoading={poojaDetailLoading}
            onDeleteExistingTemple={(templeRowId, templeName) =>
              handleDeletePoojaDetailTemple(templeRowId, templeName, editItemId)
            }
            onSaveBulk={(bulkModel) =>
              handleBulkAssignPoojaTemples(bulkModel, 'star-raasi-poojas')
            }
            onUpdateSingle={(entryModel) =>
              handleUpdateAssignedPoojaTemple(entryModel, null)
            }
            onCancel={() => navigateTo('star-raasi-poojas')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'view') {
        const listMatch =
          starRaasiPoojas.find((item) => String(item.id) === String(editItemId)) ||
          null;
        const target =
          poojaDetail && String(poojaDetail.id) === String(editItemId)
            ? poojaDetail
            : listMatch;
        const catName =
          target?.category?.categoryname ||
          (target
            ? categories.find((c) => String(c.id) === String(target.categoryid))
              ?.categoryname || `Category #${target.categoryid || '—'}`
            : '');
        const subName =
          target?.subcategory?.subcategoryname ||
          (target
            ? subCategories.find(
              (s) => String(s.id) === String(target.subcategoryid)
            )?.subcategoryname ||
            `Sub Category #${target.subcategoryid || '—'}`
            : '');
        return (
          <DetailViewPage
            title={target ? target.poojaname : 'Star/Raasi Pooja Details'}
            subtitle="Poojas • Star/Raasi Pooja Details"
            fields={
              target
                ? [
                  { label: 'Raasi Name', value: target.poojaname },
                  { label: 'Main Category', value: catName },
                  { label: 'Sub Category', value: subName },
                  {
                    label: 'Pooja Type',
                    value: target.poojatype || 'star_rasi',
                  },
                  { label: 'Status', value: target.status || 'active' },
                  {
                    label: 'Stars',
                    value: target.description || '—',
                    fullWidth: true,
                  },
                ]
                : []
            }
            previewImage={
              target?.image
                ? {
                  src: target.image,
                  alt: target.poojaname,
                  label: 'Pooja Image',
                }
                : null
            }
            linkedTemples={target?.poojatemples || []}
            linkedTemplesLoading={poojaDetailLoading}
            editLabel="Edit Star/Raasi Pooja"
            onBack={() => navigateTo('star-raasi-poojas')}
            onEdit={
              target
                ? () => navigateTo(`star-raasi-poojas/edit/${target.id}`)
                : null
            }
            notFoundMessage={
              (poojaDetailLoading || starRaasiPoojasLoading) && !target
                ? 'Loading star/raasi pooja details...'
                : target
                  ? ''
                  : 'The requested star/raasi pooja record could not be found.'
            }
          />
        );
      }
      return (
        <StarRaasiPoojasPage
          starRaasiPoojas={starRaasiPoojas}
          categories={categories}
          subCategories={subCategories}
          filters={starRaasiPoojasFilters}
          pagination={starRaasiPoojasPagination}
          isLoading={starRaasiPoojasLoading}
          globalSearch={globalSearch}
          defaultPageSize={defaultPageSize}
          onFilterChange={(nextFilters) => loadStarRaasiPoojas(1, nextFilters)}
          onPageChange={(nextPage) =>
            loadStarRaasiPoojas(nextPage, starRaasiPoojasFilters)
          }
          onAddStarRaasiPooja={() => navigateTo('star-raasi-poojas/add')}
          onViewStarRaasiPooja={(item) => {
            setPoojaDetail(null);
            setPoojaDetailLoading(true);
            navigateTo(`star-raasi-poojas/view/${item.id}`);
          }}
          onEditStarRaasiPooja={(item) =>
            navigateTo(`star-raasi-poojas/edit/${item.id}`)
          }
          onAssignTemple={(item) => {
            setPoojaDetail(null);
            setPoojaDetailLoading(true);
            navigateTo(`star-raasi-poojas/assign/${item.id}`);
          }}
          onDeleteStarRaasiPooja={handleDeleteStarRaasiPooja}
        />
      );
    }

    if (baseMenu === 'raasi') {
      if (subAction === 'add') {
        return (
          <RaasiFormPage
            key="raasi-add"
            initialRaasi={null}
            onSave={handleSaveRaasi}
            onCancel={() => navigateTo('raasi')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'edit') {
        const target = raasiList.find((item) => item.id === editItemId) || null;
        return (
          <RaasiFormPage
            key={`raasi-edit-${target?.id || 'missing'}`}
            initialRaasi={target}
            onSave={handleSaveRaasi}
            onCancel={() => navigateTo('raasi')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'view') {
        const target = raasiList.find((item) => item.id === editItemId) || null;
        return (
          <DetailViewPage
            title={target ? target.raasiname : 'Raasi Details'}
            subtitle="Raasi Registry • Full Raasi & Stars Details"
            fields={
              target
                ? [{ label: 'Raasi Name', value: target.raasiname, fullWidth: true }]
                : []
            }
            raasiStars={target ? target.stars || [] : undefined}
            editLabel="Edit Raasi"
            onBack={() => navigateTo('raasi')}
            onEdit={target ? () => navigateTo(`raasi/edit/${target.id}`) : null}
            notFoundMessage={target ? '' : 'The requested raasi record could not be found.'}
          />
        );
      }
      return (
        <RaasiPage
          raasiList={raasiList}
          globalSearch={globalSearch}
          defaultPageSize={defaultPageSize}
          onAddRaasi={() => navigateTo('raasi/add')}
          onViewRaasi={(item) => navigateTo(`raasi/view/${item.id}`)}
          onEditRaasi={(item) => navigateTo(`raasi/edit/${item.id}`)}
          onDeleteRaasi={handleDeleteRaasi}
        />
      );
    }

    if (baseMenu === 'monthly-poojas') {
      if (subAction === 'add') {
        return (
          <MonthlyPoojaFormPage
            key="monthly-pooja-add"
            initialMonthlyPooja={null}
            categories={categories}
            subCategories={subCategories}
            onSave={handleSaveMonthlyPooja}
            onCancel={() => navigateTo('monthly-poojas')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'edit') {
        const target =
          monthlyPoojas.find((item) => String(item.id) === String(editItemId)) ||
          null;
        return (
          <MonthlyPoojaFormPage
            key={`monthly-pooja-edit-${target?.id || 'missing'}`}
            initialMonthlyPooja={target}
            categories={categories}
            subCategories={subCategories}
            onSave={handleSaveMonthlyPooja}
            onCancel={() => navigateTo('monthly-poojas')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'assign') {
        const listMatch =
          monthlyPoojas.find((item) => String(item.id) === String(editItemId)) ||
          null;
        const assignTarget =
          poojaDetail && String(poojaDetail.id) === String(editItemId)
            ? poojaDetail
            : listMatch;
        const existingTemples =
          poojaDetail && String(poojaDetail.id) === String(editItemId)
            ? poojaDetail.poojatemples || []
            : [];
        return (
          <AssignPoojaTempleFormPage
            key={`monthly-pooja-assign-${editItemId}`}
            initialAssignment={null}
            defaultPooja={assignTarget}
            defaultPoojaId={editItemId}
            defaultPoojaType="monthly"
            lockPoojaSelection
            allPoojas={allPoojas}
            temples={temples}
            existingTemples={existingTemples}
            existingTemplesLoading={poojaDetailLoading}
            onDeleteExistingTemple={(templeRowId, templeName) =>
              handleDeletePoojaDetailTemple(templeRowId, templeName, editItemId)
            }
            onSaveBulk={(bulkModel) =>
              handleBulkAssignPoojaTemples(bulkModel, 'monthly-poojas')
            }
            onUpdateSingle={(entryModel) =>
              handleUpdateAssignedPoojaTemple(entryModel, null)
            }
            onCancel={() => navigateTo('monthly-poojas')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'view') {
        const listMatch =
          monthlyPoojas.find((item) => String(item.id) === String(editItemId)) ||
          null;
        const target =
          poojaDetail && String(poojaDetail.id) === String(editItemId)
            ? poojaDetail
            : listMatch;
        const catName =
          target?.category?.categoryname ||
          (target
            ? categories.find((c) => String(c.id) === String(target.categoryid))
              ?.categoryname || `Category #${target.categoryid || '—'}`
            : '');
        const subName =
          target?.subcategory?.subcategoryname ||
          (target
            ? subCategories.find(
              (s) => String(s.id) === String(target.subcategoryid)
            )?.subcategoryname ||
            `Sub Category #${target.subcategoryid || '—'}`
            : '');
        return (
          <DetailViewPage
            title={target ? target.poojaname : 'Monthly Pooja Details'}
            subtitle="Poojas • Monthly Pooja Details"
            fields={
              target
                ? [
                  { label: 'Pooja Name', value: target.poojaname },
                  { label: 'Main Category', value: catName },
                  { label: 'Sub Category', value: subName },
                  { label: 'Pooja Type', value: target.poojatype || 'monthly' },
                  { label: 'Status', value: target.status || 'active' },
                  {
                    label: 'Description',
                    value: target.description || '—',
                    fullWidth: true,
                  },
                ]
                : []
            }
            previewImage={
              target?.image
                ? {
                  src: target.image,
                  alt: target.poojaname,
                  label: 'Pooja Image',
                }
                : null
            }
            linkedTemples={target?.poojatemples || []}
            linkedTemplesLoading={poojaDetailLoading}
            editLabel="Edit Monthly Pooja"
            onBack={() => navigateTo('monthly-poojas')}
            onEdit={
              target ? () => navigateTo(`monthly-poojas/edit/${target.id}`) : null
            }
            notFoundMessage={
              (poojaDetailLoading || monthlyPoojasLoading) && !target
                ? 'Loading monthly pooja details...'
                : target
                  ? ''
                  : 'The requested monthly pooja record could not be found.'
            }
          />
        );
      }
      return (
        <MonthlyPoojasPage
          monthlyPoojas={monthlyPoojas}
          categories={categories}
          subCategories={subCategories}
          filters={monthlyPoojasFilters}
          pagination={monthlyPoojasPagination}
          isLoading={monthlyPoojasLoading}
          globalSearch={globalSearch}
          defaultPageSize={defaultPageSize}
          onFilterChange={(nextFilters) => loadMonthlyPoojas(1, nextFilters)}
          onPageChange={(nextPage) =>
            loadMonthlyPoojas(nextPage, monthlyPoojasFilters)
          }
          onAddMonthlyPooja={() => navigateTo('monthly-poojas/add')}
          onViewMonthlyPooja={(item) => {
            setPoojaDetail(null);
            setPoojaDetailLoading(true);
            navigateTo(`monthly-poojas/view/${item.id}`);
          }}
          onEditMonthlyPooja={(item) =>
            navigateTo(`monthly-poojas/edit/${item.id}`)
          }
          onAssignTemple={(item) => {
            setPoojaDetail(null);
            setPoojaDetailLoading(true);
            navigateTo(`monthly-poojas/assign/${item.id}`);
          }}
          onDeleteMonthlyPooja={handleDeleteMonthlyPooja}
        />
      );
    }

    if (baseMenu === 'assign-pooja-temples') {
      if (subAction === 'add') {
        return (
          <AssignPoojaTempleFormPage
            key="assign-pooja-temple-add"
            initialAssignment={null}
            defaultPoojaId={effectiveAssignPoojaId}
            allPoojas={allPoojas}
            temples={temples}
            onSaveBulk={handleBulkAssignPoojaTemples}
            onUpdateSingle={handleUpdateAssignedPoojaTemple}
            onCancel={() => navigateTo('assign-pooja-temples')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'edit') {
        const target =
          assignedPoojaTemples.find(
            (item) => String(item.id) === String(editItemId)
          ) || null;
        return (
          <AssignPoojaTempleFormPage
            key={`assign-pooja-temple-edit-${target?.id || 'missing'}`}
            initialAssignment={target}
            defaultPoojaId={effectiveAssignPoojaId}
            allPoojas={allPoojas}
            temples={temples}
            onSaveBulk={handleBulkAssignPoojaTemples}
            onUpdateSingle={handleUpdateAssignedPoojaTemple}
            onCancel={() => navigateTo('assign-pooja-temples')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'view') {
        const target =
          assignedPoojaTemples.find(
            (item) => String(item.id) === String(editItemId)
          ) || null;
        const poojaMatch = target
          ? allPoojas.find((p) => String(p.id) === String(target.poojaid))
          : null;
        return (
          <DetailViewPage
            title={target ? target.templename : 'Assigned Pooja Temple Details'}
            subtitle="Poojas • Assigned Pooja Temple Details"
            fields={
              target
                ? [
                    {
                      label: 'Pooja Name',
                      value: poojaMatch
                        ? `${poojaMatch.poojaname} (${poojaMatch.poojatype})`
                        : `Pooja #${target.poojaid}`,
                    },
                    { label: 'Temple Name', value: target.templename },
                    { label: 'Deity', value: target.diety || '—' },
                    { label: 'Location', value: target.location || '—' },
                    {
                      label: 'Price',
                      value: target.price ? `₹${target.price}` : '—',
                    },
                    { label: 'Pooja Date', value: target.poojadate || '—' },
                    {
                      label: 'Description',
                      value: target.description || '—',
                      fullWidth: true,
                    },
                  ]
                : []
            }
            editLabel="Edit Assigned Temple"
            onBack={() => navigateTo('assign-pooja-temples')}
            onEdit={
              target
                ? () => navigateTo(`assign-pooja-temples/edit/${target.id}`)
                : null
            }
            notFoundMessage={
              assignPoojasLoading && !target
                ? 'Loading assigned temple details...'
                : target
                  ? ''
                  : 'The requested assigned pooja temple record could not be found.'
            }
          />
        );
      }
      return (
        <AssignPoojaTemplesPage
          assignedTemples={assignedPoojaTemples}
          allPoojas={allPoojas}
          filters={{
            poojaid: effectiveAssignPoojaId,
            poojadate: assignPoojaFilters.poojadate,
          }}
          isLoading={assignPoojasLoading}
          globalSearch={globalSearch}
          defaultPageSize={defaultPageSize}
          onFilterChange={(nextFilters) =>
            loadAssignedPoojaTemples(nextFilters)
          }
          onAddAssignPoojaTemple={() => navigateTo('assign-pooja-temples/add')}
          onViewAssignPoojaTemple={(item) =>
            navigateTo(`assign-pooja-temples/view/${item.id}`)
          }
          onEditAssignPoojaTemple={(item) =>
            navigateTo(`assign-pooja-temples/edit/${item.id}`)
          }
          onDeleteAssignPoojaTemple={handleDeleteAssignedPoojaTemple}
        />
      );
    }

    if (baseMenu === 'daily-poojas') {
      if (subAction === 'add') {
        return (
          <DailyPoojaFormPage
            key="daily-pooja-add"
            initialDailyPooja={null}
            categories={categories}
            subCategories={subCategories}
            temples={temples}
            onSave={handleSaveDailyPooja}
            onCancel={() => navigateTo('daily-poojas')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'edit') {
        const target =
          dailyPoojas.find((item) => String(item.id) === String(editItemId)) ||
          null;
        return (
          <DailyPoojaFormPage
            key={`daily-pooja-edit-${target?.id || 'missing'}`}
            initialDailyPooja={target}
            categories={categories}
            subCategories={subCategories}
            temples={temples}
            onSave={handleSaveDailyPooja}
            onCancel={() => navigateTo('daily-poojas')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'view') {
        const target =
          dailyPoojas.find((item) => String(item.id) === String(editItemId)) ||
          null;
        const catName = target
          ? categories.find((c) => String(c.id) === String(target.categoryid))
              ?.categoryname || `Category #${target.categoryid || '—'}`
          : '';
        const subName = target
          ? subCategories.find(
              (s) => String(s.id) === String(target.subcategoryid)
            )?.subcategoryname || `Sub Category #${target.subcategoryid || '—'}`
          : '';
        return (
          <DetailViewPage
            title={
              target
                ? `Daily Pooja — ${target.poojadate}`
                : 'Daily Pooja Details'
            }
            subtitle="Poojas • Daily Pooja List Details"
            fields={
              target
                ? [
                    { label: 'Main Category', value: catName },
                    { label: 'Sub Category', value: subName },
                    { label: 'Pooja Date', value: target.poojadate },
                    {
                      label: 'Temple Count',
                      value: `${(target.temples || []).length} Temples`,
                    },
                  ]
                : []
            }
            dailyTemples={target ? target.temples || [] : undefined}
            editLabel="Edit Daily Pooja"
            onBack={() => navigateTo('daily-poojas')}
            onEdit={
              target
                ? () => navigateTo(`daily-poojas/edit/${target.id}`)
                : null
            }
            notFoundMessage={
              dailyPoojasLoading && !target
                ? 'Loading daily pooja details...'
                : target
                  ? ''
                  : 'The requested daily pooja record could not be found.'
            }
          />
        );
      }
      return (
        <DailyPoojasPage
          dailyPoojas={dailyPoojas}
          categories={categories}
          subCategories={subCategories}
          filters={dailyPoojaFilters}
          isLoading={dailyPoojasLoading}
          globalSearch={globalSearch}
          defaultPageSize={defaultPageSize}
          onFilterChange={loadDailyPoojas}
          onAddDailyPooja={() => navigateTo('daily-poojas/add')}
          onViewDailyPooja={(item) =>
            navigateTo(`daily-poojas/view/${item.id}`)
          }
          onEditDailyPooja={(item) =>
            navigateTo(`daily-poojas/edit/${item.id}`)
          }
          onDeleteDailyPooja={handleDeleteDailyPooja}
          onNotify={showToast}
        />
      );
    }

    if (baseMenu === 'fasting-days') {
      if (subAction === 'add') {
        return (
          <FastingDayFormPage
            key="fasting-day-add"
            initialFastingDay={null}
            temples={temples}
            onSave={handleSaveFastingDay}
            onCancel={() => navigateTo('fasting-days')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'edit') {
        const target = fastingDays.find((item) => item.id === editItemId) || null;
        return (
          <FastingDayFormPage
            key={`fasting-day-edit-${target?.id || 'missing'}`}
            initialFastingDay={target}
            temples={temples}
            onSave={handleSaveFastingDay}
            onCancel={() => navigateTo('fasting-days')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'view') {
        const target = fastingDays.find((item) => item.id === editItemId) || null;
        return (
          <DetailViewPage
            title={target ? target.name : 'Fasting Day Details'}
            subtitle="Poojas • Fasting Day Details"
            fields={
              target
                ? [
                  { label: 'Name', value: target.name },
                  { label: 'Fasting Day', value: target.fastingday },
                  { label: 'Fasting Date', value: target.fastingdate },
                  { label: 'Fasting Month', value: target.fastingmonth },
                  {
                    label: 'Temples',
                    value: (Array.isArray(target.temples) ? target.temples : [])
                      .map((temple) =>
                        typeof temple === 'string'
                          ? temple
                          : [
                            temple.templename || temple.temple,
                            temple.diety || temple.deity,
                            temple.price ? `₹${temple.price}` : '',
                          ]
                            .filter(Boolean)
                            .join(' — ')
                      )
                      .filter(Boolean)
                      .join('; '),
                    fullWidth: true,
                  },
                ]
                : []
            }
            editLabel="Edit Fasting Day"
            onBack={() => navigateTo('fasting-days')}
            onEdit={target ? () => navigateTo(`fasting-days/edit/${target.id}`) : null}
            notFoundMessage={
              target ? '' : 'The requested fasting day record could not be found.'
            }
          />
        );
      }
      return (
        <FastingDaysPage
          fastingDays={fastingDays}
          globalSearch={globalSearch}
          defaultPageSize={defaultPageSize}
          onAddFastingDay={() => navigateTo('fasting-days/add')}
          onViewFastingDay={(item) => navigateTo(`fasting-days/view/${item.id}`)}
          onEditFastingDay={(item) => navigateTo(`fasting-days/edit/${item.id}`)}
          onDeleteFastingDay={handleDeleteFastingDay}
        />
      );
    }

    if (baseMenu === 'support-payment-options') {
      return (
        <SupportPaymentOptionsPage
          paymentOptions={supportPaymentOptions}
          onAddPaymentOption={handleAddSupportPaymentOption}
          onDeletePaymentOption={handleDeleteSupportPaymentOption}
          onNotify={showToast}
        />
      );
    }

    if (baseMenu === 'freebies-all-gods') {
      const target = subAction === 'edit'
        ? gods.find((item) => item.id === editItemId) || null
        : null;
      return (
        <FreebiesImageManagerPage
          key={`freebies-gods-${subAction}-${editItemId}`}
          mode="gods"
          items={gods}
          gods={gods}
          action={subAction}
          initialItem={target}
          onSave={handleSaveGod}
          onDelete={handleDeleteGod}
          onAdd={() => navigateTo('freebies-all-gods/add')}
          onEdit={(item) => navigateTo(`freebies-all-gods/edit/${item.id}`)}
          onCancel={() => navigateTo('freebies-all-gods')}
          onNotify={showToast}
        />
      );
    }

    if (baseMenu === 'freebies-egreeting') {
      const target = subAction === 'edit'
        ? egreetings.find((item) => item.id === editItemId) || null
        : null;
      return (
        <FreebiesImageManagerPage
          key={`freebies-egreetings-${subAction}-${editItemId}`}
          mode="egreetings"
          items={egreetings}
          gods={gods}
          action={subAction}
          initialItem={target}
          onSave={handleSaveEgreeting}
          onDelete={handleDeleteEgreeting}
          onAdd={() => navigateTo('freebies-egreeting/add')}
          onEdit={(item) => navigateTo(`freebies-egreeting/edit/${item.id}`)}
          onCancel={() => navigateTo('freebies-egreeting')}
          onNotify={showToast}
        />
      );
    }

    if (baseMenu === 'freebies-image-gallery') {
      const target = subAction === 'edit'
        ? imageGallery.find((item) => item.id === editItemId) || null
        : null;
      return (
        <FreebiesImageManagerPage
          key={`freebies-gallery-${subAction}-${editItemId}`}
          mode="gallery"
          items={imageGallery}
          gods={gods}
          action={subAction}
          initialItem={target}
          onSave={handleSaveGalleryImage}
          onDelete={handleDeleteGalleryImage}
          onAdd={() => navigateTo('freebies-image-gallery/add')}
          onEdit={(item) => navigateTo(`freebies-image-gallery/edit/${item.id}`)}
          onCancel={() => navigateTo('freebies-image-gallery')}
          onNotify={showToast}
        />
      );
    }

    if (baseMenu.startsWith('freebies-')) {
      return <FreebiesPlaceholderPage title={pageMetaMap[baseMenu]} />;
    }

    if (baseMenu === 'orders') {
      if (subAction === 'view') {
        const target = INITIAL_ORDERS.find((item) => item.id === editItemId) || null;
        return (
          <DetailViewPage
            title={target ? target.orderNo : 'Order Details'}
            subtitle="Orders • Full Order Summary"
            fields={
              target
                ? [
                  { label: 'Order No', value: target.orderNo },
                  { label: 'Order Date', value: target.orderDateLabel },
                  { label: 'Customer Name', value: target.customerName },
                  { label: 'Email', value: target.email },
                  { label: 'Temple / Pooja', value: target.templeName },
                  { label: 'Amount', value: `₹${target.amount}` },
                  { label: 'Payment Mode', value: target.paymentMode },
                  { label: 'Shipping Country', value: target.shippingCountry },
                  { label: 'Order Status', value: target.orderStatus },
                  { label: 'Remarks', value: target.remarks, fullWidth: true },
                ]
                : []
            }
            onBack={() => navigateTo('orders')}
            notFoundMessage={
              target ? '' : 'The requested order record could not be found.'
            }
          />
        );
      }
      return (
        <OrdersPage
          orders={INITIAL_ORDERS}
          globalSearch={globalSearch}
          defaultPageSize={defaultPageSize}
          onViewOrder={(ord) => navigateTo(`orders/view/${ord.id}`)}
          onNotify={showToast}
        />
      );
    }

    if (baseMenu === 'contact-us') {
      if (subAction === 'view') {
        const target = INITIAL_CONTACTS.find((item) => item.id === editItemId) || null;
        return (
          <DetailViewPage
            title={target ? target.name : 'Contact Details'}
            subtitle="Contact Us • Inquiry Details"
            fields={
              target
                ? [
                  { label: 'Date', value: target.contactDateLabel },
                  { label: 'Name', value: target.name },
                  { label: 'Email', value: target.email },
                  { label: 'Phone', value: target.phone },
                  { label: 'Category', value: target.category },
                  { label: 'Status', value: target.status },
                  { label: 'Subject', value: target.subject, fullWidth: true },
                  { label: 'Message', value: target.message, fullWidth: true },
                ]
                : []
            }
            onBack={() => navigateTo('contact-us')}
            notFoundMessage={
              target ? '' : 'The requested contact record could not be found.'
            }
          />
        );
      }
      return (
        <ContactUsPage
          contacts={INITIAL_CONTACTS}
          globalSearch={globalSearch}
          defaultPageSize={defaultPageSize}
          onViewContact={(contact) => navigateTo(`contact-us/view/${contact.id}`)}
          onNotify={showToast}
        />
      );
    }

    if (baseMenu === 'shopping-solar-lamps') {
      if (subAction === 'add') {
        return (
          <SolarLampFormPage
            key="solar-lamp-add"
            initialSolarLamp={null}
            onSave={handleSaveSolarLamp}
            onCancel={() => navigateTo('shopping-solar-lamps')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'edit') {
        const target = solarLamps.find((item) => item.id === editItemId) || null;
        return (
          <SolarLampFormPage
            key={`solar-lamp-edit-${target?.id || 'missing'}`}
            initialSolarLamp={target}
            onSave={handleSaveSolarLamp}
            onCancel={() => navigateTo('shopping-solar-lamps')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'view') {
        const target = solarLamps.find((item) => item.id === editItemId) || null;
        return (
          <DetailViewPage
            title={target ? target.name : 'Solar Lamp Details'}
            subtitle="Shopping • Solar Lamp Details"
            fields={
              target
                ? [
                  { label: 'Name', value: target.name },
                  { label: 'Price', value: `₹${target.price}` },
                  { label: 'Specifications', value: target.specifications, fullWidth: true },
                ]
                : []
            }
            previewImage={
              target && target.image
                ? { src: target.image, alt: target.name, label: 'Solar Lamp Image' }
                : null
            }
            editLabel="Edit Solar Lamp"
            onBack={() => navigateTo('shopping-solar-lamps')}
            onEdit={target ? () => navigateTo(`shopping-solar-lamps/edit/${target.id}`) : null}
            notFoundMessage={
              target ? '' : 'The requested solar lamp record could not be found.'
            }
          />
        );
      }
      return (
        <SolarLampsPage
          solarLamps={solarLamps}
          globalSearch={globalSearch}
          defaultPageSize={defaultPageSize}
          onAddSolarLamp={() => navigateTo('shopping-solar-lamps/add')}
          onViewSolarLamp={(item) => navigateTo(`shopping-solar-lamps/view/${item.id}`)}
          onEditSolarLamp={(item) => navigateTo(`shopping-solar-lamps/edit/${item.id}`)}
          onDeleteSolarLamp={handleDeleteSolarLamp}
        />
      );
    }

    if (baseMenu === 'shopping-famous-temples') {
      if (subAction === 'add') {
        return (
          <FamousTempleFormPage
            key="famous-temple-add"
            initialFamousTemple={null}
            onSave={handleSaveFamousTemple}
            onCancel={() => navigateTo('shopping-famous-temples')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'edit') {
        const target = famousTemples.find((item) => item.id === editItemId) || null;
        return (
          <FamousTempleFormPage
            key={`famous-temple-edit-${target?.id || 'missing'}`}
            initialFamousTemple={target}
            onSave={handleSaveFamousTemple}
            onCancel={() => navigateTo('shopping-famous-temples')}
            onNotify={showToast}
          />
        );
      }
      if (subAction === 'view') {
        const target = famousTemples.find((item) => item.id === editItemId) || null;
        return (
          <DetailViewPage
            title={target ? target.templeName : 'Famous Temple Details'}
            subtitle="Shopping • Most Famous Temples Details"
            fields={
              target
                ? [
                  { label: 'Temple Name', value: target.templeName },
                  { label: 'Deity Category', value: target.deityCategory },
                  { label: 'Pooja Cost', value: `₹${target.poojaCost}` },
                  { label: 'Lead Time', value: target.leadTime },
                  { label: 'Main Deity', value: target.mainDeity },
                  { label: 'Other Deities', value: target.otherDeities || '—' },
                  { label: 'Location', value: target.location },
                  { label: 'Nearest Town', value: target.nearestTown },
                  { label: 'District', value: target.district },
                  { label: 'State', value: target.state },
                  { label: 'Description & History', value: target.description, fullWidth: true },
                ]
                : []
            }
            previewImage={
              target && target.image
                ? { src: target.image, alt: target.templeName, label: 'Temple Deity Image' }
                : null
            }
            secondaryImage={
              target && target.galleryImage
                ? { src: target.galleryImage, alt: `${target.templeName} Gallery`, label: 'Temple Gallery Image' }
                : null
            }
            editLabel="Edit Famous Temple"
            onBack={() => navigateTo('shopping-famous-temples')}
            onEdit={target ? () => navigateTo(`shopping-famous-temples/edit/${target.id}`) : null}
            notFoundMessage={
              target ? '' : 'The requested famous temple record could not be found.'
            }
          />
        );
      }
      return (
        <FamousTemplesPage
          famousTemples={famousTemples}
          globalSearch={globalSearch}
          defaultPageSize={defaultPageSize}
          onAddFamousTemple={() => navigateTo('shopping-famous-temples/add')}
          onViewFamousTemple={(item) => navigateTo(`shopping-famous-temples/view/${item.id}`)}
          onEditFamousTemple={(item) => navigateTo(`shopping-famous-temples/edit/${item.id}`)}
          onDeleteFamousTemple={handleDeleteFamousTemple}
        />
      );
    }

    if (baseMenu === 'admin-invoice-document') {
      return (
        <InvoiceReportPage
          invoices={INITIAL_INVOICE_REPORTS}
          onNotify={showToast}
        />
      );
    }

    if (baseMenu === 'admin-update-way-bill') {
      return (
        <UpdateWayBillPage
          orders={wayBillOrders}
          onUpdateOrder={handleUpdateWayBillOrder}
          onNotify={showToast}
        />
      );
    }

    if (baseMenu === 'admin-despatch-mail') {
      return (
        <DespatchMailPage
          orders={wayBillOrders}
          onNotify={showToast}
        />
      );
    }

    if (baseMenu === 'admin-order-confirmation-mail') {
      return (
        <OrderConfirmationMailPage
          orders={INITIAL_ORDER_CONFIRMATION_MAILS}
          onNotify={showToast}
        />
      );
    }

    if (baseMenu === 'admin-order-status-custom-order-nos') {
      return (
        <CustomOrderStatusPage
          orders={INITIAL_APPROVED_ORDERS}
          onNotify={showToast}
        />
      );
    }

    if (baseMenu === 'admin-shipping-address-labels') {
      return (
        <ShippingAddressLabelsPage
          orders={INITIAL_ORDER_CONFIRMATION_MAILS}
          onNotify={showToast}
        />
      );
    }

    if (baseMenu === 'admin-approved-orders-by-date-range') {
      return (
        <ApprovedOrdersReportPage
          orders={INITIAL_APPROVED_ORDERS}
          onNotify={showToast}
        />
      );
    }

    if (baseMenu === 'admin-change-password') {
      return (
        <ChangePasswordPage
          currentPassword={adminPassword}
          onChangePassword={handleChangePassword}
          onNotify={showToast}
        />
      );
    }

    if (baseMenu.startsWith('admin-')) {
      return <AdminMenuPlaceholderPage title={pageMetaMap[baseMenu]} />;
    }

    return (
      <SettingsPage
        settings={settings}
        onSaveSettings={(nextSettings) => {
          setSettings(nextSettings);
          showToast('Settings saved successfully.', 'success');
        }}
        onResetSettings={() => {
          setSettings(DEFAULT_SETTINGS);
          showToast('Restored default EPrarthana admin settings.', 'success');
        }}
        onNotify={showToast}
      />
    );
  };

  if (!authUser) {
    return (
      <>
        <LoginPage onLogin={handleLogin} onNotify={showToast} />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </>
    );
  }

  return (
    <div className="admin-layout">
      <Sidebar
        activeMenu={baseMenu}
        onSelectMenu={(menu) => navigateTo(menu)}
        categoryCount={categories.length}
        subCategoryCount={subCategories.length}
        poojaPackageCount={poojaPackagesPagination.totalItems || poojaPackages.length}
        specificPoojaCount={specificPoojasPagination.totalItems || specificPoojas.length}
        starRaasiPoojaCount={starRaasiPoojasPagination.totalItems || starRaasiPoojas.length}
        monthlyPoojaCount={monthlyPoojasPagination.totalItems || monthlyPoojas.length}
        assignPoojaTempleCount={assignedPoojaTemples.length}
        dailyPoojaCount={dailyPoojas.length}
        fastingDayCount={fastingDays.length}
        raasiCount={raasiList.length}
        templeCount={templesPagination.totalItems || temples.length}
        eventCount={events.length}
        orderCount={INITIAL_ORDERS.length}
        contactCount={INITIAL_CONTACTS.length}
        solarLampCount={solarLamps.length}
        famousTempleCount={famousTemples.length}
        festivalCount={festivals.length}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="admin-main">
        <Topbar
          title={pageTitle}
          searchQuery={globalSearch}
          onSearchChange={handleGlobalSearchChange}
          templeCount={temples.length}
          categoryCount={categories.length}
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          onNavigate={(menu) => navigateTo(menu)}
        />

        <main className="admin-outlet">{renderPage()}</main>
      </div>
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
