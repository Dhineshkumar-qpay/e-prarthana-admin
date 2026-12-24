import { TemplePaginationModel } from './TempleModel';

function parseSpecifications(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item ?? '').trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed || trimmed === '[]') return [];
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item ?? '').trim()).filter(Boolean);
      }
    } catch {
      return trimmed
        .split(/\r?\n|,/)
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }
  return [];
}

export class PoojaTempleItemModel {
  constructor(raw = {}) {
    this.id = raw.id ?? null;
    this.poojaid = raw.poojaid ?? null;
    this.templeid = raw.templeid ?? null;
    this.templename = raw.templename ?? '';
    this.description = raw.description ?? '';
    this.location = raw.location ?? '';
    this.diety = raw.diety ?? raw.maindiety ?? '';
    this.price =
      raw.price !== undefined && raw.price !== null ? String(raw.price) : '';
    this.poojadate = raw.poojadate ?? '';
    this.createdat = raw.createdat ?? raw.createdAt ?? '';
    this.updatedat = raw.updatedat ?? raw.updatedAt ?? '';
  }
}

export class PoojaPackageModel {
  constructor(raw = {}) {
    this.id = raw.id ?? null;
    this.categoryid = raw.categoryid ?? null;
    this.subcategoryid = raw.subcategoryid ?? null;
    this.poojaname = raw.poojaname ?? raw.packagename ?? '';
    this.image = raw.image ?? '';
    this.description = raw.description ?? '';
    this.specifications = parseSpecifications(raw.specifications);
    this.packageprice =
      raw.packageprice !== undefined && raw.packageprice !== null
        ? String(raw.packageprice)
        : raw.packagecost !== undefined && raw.packagecost !== null
          ? String(raw.packagecost)
          : '';
    this.poojatype = raw.poojatype ?? 'package';
    this.status = raw.status ?? 'active';
    this.createdat = raw.createdat ?? raw.createdAt ?? '';
    this.updatedat = raw.updatedat ?? raw.updatedAt ?? '';
    this.category = raw.category
      ? {
          id: raw.category.id ?? null,
          categoryname: raw.category.categoryname ?? '',
        }
      : null;
    this.subcategory = raw.subcategory
      ? {
          id: raw.subcategory.id ?? null,
          categoryid: raw.subcategory.categoryid ?? null,
          subcategoryname: raw.subcategory.subcategoryname ?? '',
        }
      : null;
    this.poojatemples = Array.isArray(raw.poojatemples)
      ? raw.poojatemples.map((item) => new PoojaTempleItemModel(item))
      : [];

    // Compatibility aliases
    this.packagename = this.poojaname;
    this.specificpoojaname = this.poojaname;
    this.packagecost = this.packageprice;
  }

  toAddPayload() {
    const normalizedType = (this.poojatype || 'package').trim().toLowerCase();
    const trimmedImage = this.image ? this.image.trim() : '';

    if (normalizedType === 'monthly' || normalizedType === 'star_rasi') {
      return {
        categoryid: Number(this.categoryid) || this.categoryid,
        subcategoryid: Number(this.subcategoryid) || this.subcategoryid,
        poojaname: this.poojaname.trim(),
        image: trimmedImage || null,
        description: this.description.trim(),
        specifications: null,
        packageprice: null,
        poojatype: normalizedType,
        status: (this.status || 'active').trim().toLowerCase(),
      };
    }

    const payload = {
      categoryid: Number(this.categoryid) || this.categoryid,
      subcategoryid: Number(this.subcategoryid) || this.subcategoryid,
      poojaname: this.poojaname.trim(),
      image: trimmedImage,
      description: this.description.trim(),
      poojatype: normalizedType,
      status: (this.status || 'active').trim().toLowerCase(),
    };

    if (normalizedType === 'package') {
      payload.specifications = this.specifications
        .map((item) => String(item ?? '').trim())
        .filter(Boolean);
      payload.packageprice = Number(this.packageprice) || 0;
    }

    return payload;
  }

  toEditPayload() {
    return {
      id: Number(this.id) || this.id,
      ...this.toAddPayload(),
    };
  }
}

export class PoojaPackageListResponseModel {
  constructor(response = {}) {
    this.success = Boolean(response.success);
    this.message = response.message || '';
    const data = response.data || {};
    const list = Array.isArray(data.poojas) ? data.poojas : [];
    this.poojas = list.map((item) => new PoojaPackageModel(item));
    this.pagination = new TemplePaginationModel(data.pagination || {});
  }
}

export class PoojaPackageDetailResponseModel {
  constructor(response = {}) {
    this.success = Boolean(response.success);
    this.message = response.message || '';
    const data = response.data || {};
    this.pooja = data && data.id ? new PoojaPackageModel(data) : null;
    this.poojatemples = this.pooja ? this.pooja.poojatemples : [];
  }
}
