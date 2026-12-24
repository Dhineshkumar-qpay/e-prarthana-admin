import { API_ROUTES, buildApiUrl } from './api_routes';
import {
  AssignPoojaTempleBulkModel,
  AssignPoojaTempleListResponseModel,
  AssignPoojaTempleModel,
} from '../models/AssignPoojaTempleModel';
import {
  CategoryListResponseModel,
  CategoryModel,
  SubCategoryListResponseModel,
  SubCategoryModel,
} from '../models/CategoryModel';
import {
  DailyPoojaListResponseModel,
  DailyPoojaModel,
  getCurrentMonthDateRange,
} from '../models/DailyPoojaModel';
import {
  PoojaPackageDetailResponseModel,
  PoojaPackageListResponseModel,
  PoojaPackageModel,
} from '../models/PoojaPackageModel';
import {
  TempleListResponseModel,
  TempleModel,
  TempleSearchResponseModel,
} from '../models/TempleModel';

export const AUTH_STORAGE_KEYS = {
  token: 'token',
  userid: 'userid',
};

export function getAuthToken() {
  try {
    return window.localStorage.getItem(AUTH_STORAGE_KEYS.token) || '';
  } catch {
    return '';
  }
}

export function getAuthUserId() {
  try {
    return window.localStorage.getItem(AUTH_STORAGE_KEYS.userid) || '';
  } catch {
    return '';
  }
}

export function setAuthSession({ token, userid }) {
  try {
    if (token) {
      window.localStorage.setItem(AUTH_STORAGE_KEYS.token, String(token));
    }
    if (userid !== undefined && userid !== null && userid !== '') {
      window.localStorage.setItem(AUTH_STORAGE_KEYS.userid, String(userid));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function clearAuthSession() {
  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEYS.token);
    window.localStorage.removeItem(AUTH_STORAGE_KEYS.userid);
  } catch {
    // Ignore storage remove errors
  }
}

function isPlainObject(value) {
  if (!value || typeof value !== 'object') return false;
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

function toLowerCaseBodyFields(value) {
  if (typeof FormData !== 'undefined' && value instanceof FormData) {
    const normalized = new FormData();
    value.forEach((entryValue, key) => {
      normalized.append(String(key).toLowerCase(), entryValue);
    });
    return normalized;
  }

  if (Array.isArray(value)) {
    return value.map((item) => toLowerCaseBodyFields(item));
  }

  if (isPlainObject(value)) {
    return Object.keys(value).reduce((acc, key) => {
      acc[String(key).toLowerCase()] = toLowerCaseBodyFields(value[key]);
      return acc;
    }, {});
  }

  return value;
}

async function parseResponseBody(response) {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return { message: text };
  }
}

async function request(endpoint, options = {}) {
  const {
    method = 'GET',
    body,
    params,
    headers = {},
    skipAuth = false,
  } = options;

  const url = buildApiUrl(endpoint, params);
  const requestHeaders = {
    Accept: 'application/json',
    ...headers,
  };

  const normalizedBody =
    body === undefined ? undefined : toLowerCaseBodyFields(body);
  const isFormData =
    typeof FormData !== 'undefined' && normalizedBody instanceof FormData;
  if (
    normalizedBody !== undefined &&
    !isFormData &&
    !requestHeaders['Content-Type']
  ) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  if (!skipAuth) {
    const token = getAuthToken();
    if (token && !requestHeaders.Authorization) {
      requestHeaders.Authorization = `Bearer ${token}`;
    }
  }

  let response;
  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      body:
        normalizedBody === undefined
          ? undefined
          : isFormData
            ? normalizedBody
            : JSON.stringify(normalizedBody),
    });
  } catch {
    throw new Error('Unable to reach the server. Please verify the API is running.');
  }

  const payload = await parseResponseBody(response);

  if (!response.ok || payload?.success === false) {
    const error = new Error(
      payload?.message || `Request failed with status ${response.status}`
    );
    error.status = response.status;
    error.data = payload;
    throw error;
  }

  return payload;
}

export const apiService = {
  request,
  get: (endpoint, options = {}) => request(endpoint, { ...options, method: 'GET' }),
  post: (endpoint, body, options = {}) =>
    request(endpoint, { ...options, method: 'POST', body }),
  put: (endpoint, body, options = {}) =>
    request(endpoint, { ...options, method: 'PUT', body }),
  patch: (endpoint, body, options = {}) =>
    request(endpoint, { ...options, method: 'PATCH', body }),
  delete: (endpoint, options = {}) =>
    request(endpoint, { ...options, method: 'DELETE' }),

  async login({ email, password }) {
    const payload = await request(API_ROUTES.auth.login, {
      method: 'POST',
      body: { email, password },
      skipAuth: true,
    });

    const token = payload?.data?.token;
    const userid = payload?.data?.userid;

    if (!token) {
      throw new Error('Authentication succeeded without a valid token.');
    }

    setAuthSession({ token, userid });
    return payload;
  },

  async uploadTempleImage(imageFile) {
    if (!imageFile) return null;
    const formData = new FormData();
    formData.append('image', imageFile);
    const payload = await request(API_ROUTES.temples.uploadImages, {
      method: 'POST',
      body: formData,
    });
    return payload?.data?.imageurl ?? payload?.data?.imageUrl ?? null;
  },

  async uploadTempleImages(imageFiles = []) {
    const files = Array.isArray(imageFiles) ? imageFiles.filter(Boolean) : [];
    if (files.length === 0) return [];
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('images', file);
    });
    const payload = await request(API_ROUTES.temples.uploadImages, {
      method: 'POST',
      body: formData,
    });
    const urls = payload?.data?.imageurls ?? payload?.data?.imageUrls;
    return Array.isArray(urls) ? urls : [];
  },

  async prepareTemplePayload(
    templeInput,
    { thumbnailFile = null, templeImageFiles = [] } = {}
  ) {
    const baseModel =
      templeInput instanceof TempleModel
        ? templeInput
        : new TempleModel(templeInput);

    let nextThumbnail = baseModel.thumbnailimage;
    if (thumbnailFile !== null && thumbnailFile !== undefined) {
      const uploadedUrl = await apiService.uploadTempleImage(thumbnailFile);
      if (!uploadedUrl) {
        throw new Error('Thumbnail image upload did not return an image URL.');
      }
      nextThumbnail = uploadedUrl;
    }

    let nextGalleryUrls = Array.isArray(baseModel.templeimages)
      ? [...baseModel.templeimages]
      : [];
    const filesToUpload = Array.isArray(templeImageFiles)
      ? templeImageFiles.filter(Boolean)
      : [];
    if (filesToUpload.length > 0) {
      const uploadedUrls = await apiService.uploadTempleImages(filesToUpload);
      if (uploadedUrls.length === 0) {
        throw new Error('Temple images upload did not return any image URLs.');
      }
      nextGalleryUrls = [...nextGalleryUrls, ...uploadedUrls].filter(Boolean);
    }

    return new TempleModel({
      ...baseModel,
      thumbnailimage: nextThumbnail,
      templeimages: nextGalleryUrls,
    });
  },

  async getTemples(page = 1) {
    const payload = await request(API_ROUTES.temples.getAll, {
      method: 'POST',
      body: { page },
    });
    return new TempleListResponseModel(payload);
  },

  async searchTemples(search) {
    const payload = await request(API_ROUTES.temples.search, {
      method: 'POST',
      body: { search: String(search || '').trim() },
    });
    return new TempleSearchResponseModel(payload);
  },

  async addTemple(templeInput, uploadOptions) {
    const templeModel = await apiService.prepareTemplePayload(
      templeInput,
      uploadOptions
    );
    return request(API_ROUTES.temples.add, {
      method: 'POST',
      body: templeModel.toAddPayload(),
    });
  },

  async editTemple(templeInput, uploadOptions) {
    const templeModel = await apiService.prepareTemplePayload(
      templeInput,
      uploadOptions
    );
    return request(API_ROUTES.temples.edit, {
      method: 'POST',
      body: templeModel.toEditPayload(),
    });
  },

  async deleteTemple(id) {
    return request(API_ROUTES.temples.delete, {
      method: 'POST',
      body: { id: Number(id) || id },
    });
  },

  async getCategories() {
    try {
      const payload = await request(API_ROUTES.poojaCategories.getAll, {
        method: 'POST',
      });
      return new CategoryListResponseModel(payload);
    } catch (error) {
      if (error?.status === 404 || error?.status === 405) {
        const payload = await request(API_ROUTES.poojaCategories.getAll, {
          method: 'GET',
        });
        return new CategoryListResponseModel(payload);
      }
      throw error;
    }
  },

  async addCategory(categoryInput) {
    const categoryModel =
      categoryInput instanceof CategoryModel
        ? categoryInput
        : new CategoryModel(categoryInput);
    return request(API_ROUTES.poojaCategories.add, {
      method: 'POST',
      body: categoryModel.toAddPayload(),
    });
  },

  async editCategory(categoryInput) {
    const categoryModel =
      categoryInput instanceof CategoryModel
        ? categoryInput
        : new CategoryModel(categoryInput);
    return request(API_ROUTES.poojaCategories.edit, {
      method: 'POST',
      body: categoryModel.toEditPayload(),
    });
  },

  async deleteCategory(id) {
    return request(API_ROUTES.poojaCategories.delete, {
      method: 'POST',
      body: { id: Number(id) || id },
    });
  },

  async getSubCategories(categoryid) {
    const payload = await request(API_ROUTES.poojaSubCategories.getAll, {
      method: 'POST',
      body: { categoryid: Number(categoryid) || categoryid },
    });
    return new SubCategoryListResponseModel(payload);
  },

  async getAllSubCategories(categoryIds = []) {
    const uniqueIds = Array.from(
      new Set(
        (categoryIds || [])
          .filter((id) => id !== null && id !== undefined && id !== '')
          .map((id) => Number(id) || id)
      )
    );
    if (uniqueIds.length === 0) return [];

    const settled = await Promise.allSettled(
      uniqueIds.map((catId) => apiService.getSubCategories(catId))
    );

    const byId = new Map();
    settled.forEach((entry) => {
      if (entry.status === 'fulfilled') {
        entry.value.subCategories.forEach((sub) => {
          byId.set(String(sub.id), sub);
        });
      }
    });
    return Array.from(byId.values());
  },

  async addSubCategory(subCategoryInput) {
    const subCategoryModel =
      subCategoryInput instanceof SubCategoryModel
        ? subCategoryInput
        : new SubCategoryModel(subCategoryInput);
    return request(API_ROUTES.poojaSubCategories.add, {
      method: 'POST',
      body: subCategoryModel.toAddPayload(),
    });
  },

  async editSubCategory(subCategoryInput) {
    const subCategoryModel =
      subCategoryInput instanceof SubCategoryModel
        ? subCategoryInput
        : new SubCategoryModel(subCategoryInput);
    return request(API_ROUTES.poojaSubCategories.edit, {
      method: 'POST',
      body: subCategoryModel.toEditPayload(),
    });
  },

  async deleteSubCategory(id) {
    return request(API_ROUTES.poojaSubCategories.delete, {
      method: 'POST',
      body: { id: Number(id) || id },
    });
  },

  async uploadPoojaImage(imageFile) {
    if (!imageFile) return null;
    const formData = new FormData();
    formData.append('image', imageFile);
    const payload = await request(API_ROUTES.poojaPackages.uploadImage, {
      method: 'POST',
      body: formData,
    });
    return payload?.data?.imageurl ?? payload?.data?.imageUrl ?? null;
  },

  async preparePoojaPackagePayload(poojaInput, { imageFile = null } = {}) {
    const baseModel =
      poojaInput instanceof PoojaPackageModel
        ? poojaInput
        : new PoojaPackageModel(poojaInput);

    let nextImage = baseModel.image;
    if (imageFile !== null && imageFile !== undefined) {
      const uploadedUrl = await apiService.uploadPoojaImage(imageFile);
      if (!uploadedUrl) {
        throw new Error('Pooja image upload did not return an image URL.');
      }
      nextImage = uploadedUrl;
    }

    return new PoojaPackageModel({
      ...baseModel,
      image: nextImage,
    });
  },

  async getPoojaPackages({
    categoryid = '',
    subcategoryid = '',
    poojatype = 'package',
    status = 'active',
    page = 1,
    limit = 30,
  } = {}) {
    const body = {
      poojatype: (poojatype || 'package').toLowerCase(),
      page: Number(page) || 1,
      limit: Number(limit) || 30,
    };
    if (categoryid !== '' && categoryid !== null && categoryid !== undefined) {
      body.categoryid = Number(categoryid) || categoryid;
    }
    if (
      subcategoryid !== '' &&
      subcategoryid !== null &&
      subcategoryid !== undefined
    ) {
      body.subcategoryid = Number(subcategoryid) || subcategoryid;
    }
    if (status) {
      body.status = String(status).trim().toLowerCase();
    }

    const payload = await request(API_ROUTES.poojaPackages.getAll, {
      method: 'POST',
      body,
    });
    return new PoojaPackageListResponseModel(payload);
  },

  async getPoojaPackageById(id) {
    const payload = await request(API_ROUTES.poojaPackages.getById, {
      method: 'POST',
      body: { id: Number(id) || id },
    });
    return new PoojaPackageDetailResponseModel(payload);
  },

  async addPoojaPackage(poojaInput, uploadOptions) {
    const poojaModel = await apiService.preparePoojaPackagePayload(
      poojaInput,
      uploadOptions
    );
    return request(API_ROUTES.poojaPackages.add, {
      method: 'POST',
      body: poojaModel.toAddPayload(),
    });
  },

  async updatePoojaPackage(poojaInput, uploadOptions) {
    const poojaModel = await apiService.preparePoojaPackagePayload(
      poojaInput,
      uploadOptions
    );
    return request(API_ROUTES.poojaPackages.update, {
      method: 'POST',
      body: poojaModel.toEditPayload(),
    });
  },

  async deletePoojaPackage(id) {
    return request(API_ROUTES.poojaPackages.delete, {
      method: 'POST',
      body: { id: Number(id) || id },
    });
  },

  async getPoojaTempleDetails({ poojaid, poojadate = '' } = {}) {
    if (!poojaid) {
      return new AssignPoojaTempleListResponseModel({ data: [] });
    }
    const body = {
      poojaid: Number(poojaid) || poojaid,
    };
    const trimmedDate = String(poojadate || '').trim();
    if (trimmedDate) {
      body.poojadate = trimmedDate;
    }
    const payload = await request(API_ROUTES.poojaTemples.getDetails, {
      method: 'POST',
      body,
    });
    return new AssignPoojaTempleListResponseModel(payload);
  },

  async addBulkPoojaTemples(bulkInput) {
    const bulkModel =
      bulkInput instanceof AssignPoojaTempleBulkModel
        ? bulkInput
        : new AssignPoojaTempleBulkModel(bulkInput);
    return request(API_ROUTES.poojaTemples.addBulk, {
      method: 'POST',
      body: bulkModel.toBulkPayload(),
    });
  },

  async updatePoojaTemple(entryInput) {
    const entryModel =
      entryInput instanceof AssignPoojaTempleModel
        ? entryInput
        : new AssignPoojaTempleModel(entryInput);
    return request(API_ROUTES.poojaTemples.update, {
      method: 'POST',
      body: entryModel.toUpdatePayload(),
    });
  },

  async deletePoojaTemple(id) {
    return request(API_ROUTES.poojaTemples.delete, {
      method: 'POST',
      body: { id: Number(id) || id },
    });
  },

  async getDailyPoojas({ fromdate = '', todate = '' } = {}) {
    const fallbackRange = getCurrentMonthDateRange();
    const payload = await request(API_ROUTES.dailyPoojas.getAll, {
      method: 'POST',
      body: {
        fromdate: String(fromdate || fallbackRange.fromdate).trim(),
        todate: String(todate || fallbackRange.todate).trim(),
      },
    });
    return new DailyPoojaListResponseModel(payload);
  },

  async addDailyPooja(dailyInput) {
    const dailyModel =
      dailyInput instanceof DailyPoojaModel
        ? dailyInput
        : new DailyPoojaModel(dailyInput);
    return request(API_ROUTES.dailyPoojas.add, {
      method: 'POST',
      body: dailyModel.toAddPayload(),
    });
  },

  async updateDailyPooja(dailyInput) {
    const dailyModel =
      dailyInput instanceof DailyPoojaModel
        ? dailyInput
        : new DailyPoojaModel(dailyInput);
    return request(API_ROUTES.dailyPoojas.update, {
      method: 'POST',
      body: dailyModel.toUpdatePayload(),
    });
  },

  async deleteDailyPooja(id) {
    return request(API_ROUTES.dailyPoojas.delete, {
      method: 'POST',
      body: { id: Number(id) || id },
    });
  },
};
