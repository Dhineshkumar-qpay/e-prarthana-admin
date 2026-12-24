export const API_BASE_URL = 'http://localhost:3000';

export const API_ROUTES = {
  auth: {
    login: '/api/auth/login',
    changePassword: '/api/auth/change-password',
    logout: '/api/auth/logout',
  },
  dashboard: {
    stats: '/api/dashboard',
  },
  poojaCategories: {
    getAll: '/api/categories/getAll',
    add: '/api/categories/add',
    edit: '/api/categories/edit',
    delete: '/api/categories/delete',
  },
  poojaSubCategories: {
    getAll: '/api/subcategories/getAll',
    add: '/api/subcategories/add',
    edit: '/api/subcategories/edit',
    delete: '/api/subcategories/delete',
  },
  poojaPackages: {
    getAll: '/api/poojas/admin/getAll',
    getById: '/api/poojas/admin/getById',
    add: '/api/poojas/add',
    update: '/api/poojas/update',
    delete: '/api/poojas/delete',
    uploadImage: '/api/uploads/poojas',
  },
  poojaTemples: {
    getDetails: '/api/poojas/temples/getDetails',
    addBulk: '/api/poojas/temples/addBulk',
    update: '/api/poojas/temples/update',
    delete: '/api/poojas/temples/delete',
  },
  specificPoojas: {
    list: '/api/specific-poojas',
    detail: (id) => `/api/specific-poojas/${id}`,
  },
  starRaasiPoojas: {
    list: '/api/star-raasi-poojas',
    detail: (id) => `/api/star-raasi-poojas/${id}`,
  },
  monthlyPoojas: {
    list: '/api/monthly-poojas',
    detail: (id) => `/api/monthly-poojas/${id}`,
  },
  dailyPoojas: {
    getAll: '/api/daily-pooja-temples/getAll',
    add: '/api/daily-pooja-temples/add',
    update: '/api/daily-pooja-temples/update',
    delete: '/api/daily-pooja-temples/delete',
  },
  fastingDays: {
    list: '/api/fasting-days',
    detail: (id) => `/api/fasting-days/${id}`,
  },
  raasi: {
    list: '/api/raasi',
    detail: (id) => `/api/raasi/${id}`,
  },
  temples: {
    getAll: '/api/temples/getAll',
    search: '/api/temples/search',
    add: '/api/temples/add',
    edit: '/api/temples/update',
    delete: '/api/temples/delete',
    uploadImages: '/api/uploads/temples',
  },
  events: {
    list: '/api/events',
    detail: (id) => `/api/events/${id}`,
  },
  orders: {
    list: '/api/orders',
    detail: (id) => `/api/orders/${id}`,
  },
  shopping: {
    solarLamps: '/api/solar-lamps',
    solarLampDetail: (id) => `/api/solar-lamps/${id}`,
    famousTemples: '/api/famous-temples',
    famousTempleDetail: (id) => `/api/famous-temples/${id}`,
  },
  freebies: {
    gods: '/api/freebies/gods',
    downloads: '/api/freebies/downloads',
    egreetings: '/api/freebies/egreetings',
    imageGallery: '/api/freebies/image-gallery',
    festivals: '/api/festivals',
    festivalDetail: (id) => `/api/festivals/${id}`,
  },
  contacts: {
    list: '/api/contacts',
    detail: (id) => `/api/contacts/${id}`,
  },
  settings: {
    base: '/api/settings',
    paymentOptions: '/api/support-payment-options',
  },
  admin: {
    orderReport: '/api/admin/order-report',
    invoiceDocument: '/api/admin/invoice-document',
    updateWayBill: '/api/admin/waybill',
    alertMail: '/api/admin/alert-mail',
    waybillBulkUpload: '/api/admin/waybill-bulk-upload',
    editCompliments: '/api/admin/compliments',
    appOrderStatus: '/api/admin/app-order-status',
    approvedOrdersByDateRange: '/api/admin/approved-orders',
    orderStatusCustomOrderNos: '/api/admin/custom-order-status',
    shippingAddressLabels: '/api/admin/shipping-labels',
    despatchMail: '/api/admin/despatch-mail',
    orderConfirmationMail: '/api/admin/order-confirmation-mail',
  },
};

export function buildApiUrl(endpoint, params) {
  const raw = /^https?:\/\//i.test(endpoint)
    ? endpoint
    : `${API_BASE_URL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  if (!params || typeof params !== 'object') {
    return raw;
  }

  const url = new URL(raw);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  });
  return url.toString();
}
