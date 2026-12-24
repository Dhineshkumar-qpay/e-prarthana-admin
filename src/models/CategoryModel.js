export class CategoryModel {
  constructor(raw = {}) {
    this.id = raw.id ?? null;
    this.categoryname = raw.categoryname ?? raw.name ?? '';
    this.createdat = raw.createdat ?? raw.createdAt ?? '';
    this.updatedat = raw.updatedat ?? raw.updatedAt ?? '';

    // Compatibility aliases
    this.name = this.categoryname;
    this.status = raw.status ?? 'Active';
  }

  toAddPayload() {
    return {
      categoryname: this.categoryname.trim(),
    };
  }

  toEditPayload() {
    return {
      id: Number(this.id) || this.id,
      categoryname: this.categoryname.trim(),
    };
  }
}

export class CategoryListResponseModel {
  constructor(response = {}) {
    this.success = Boolean(response.success);
    this.message = response.message || '';
    const list = Array.isArray(response.data) ? response.data : [];
    this.categories = list.map((item) => new CategoryModel(item));
  }
}

export class SubCategoryModel {
  constructor(raw = {}) {
    this.id = raw.id ?? null;
    this.categoryid = raw.categoryid ?? raw.mainCategoryId ?? null;
    this.subcategoryname = raw.subcategoryname ?? raw.name ?? '';
    this.createdat = raw.createdat ?? raw.createdAt ?? '';
    this.updatedat = raw.updatedat ?? raw.updatedAt ?? '';

    // Compatibility aliases
    this.name = this.subcategoryname;
    this.mainCategoryId =
      this.categoryid !== null && this.categoryid !== undefined
        ? String(this.categoryid)
        : '';
  }

  toAddPayload() {
    return {
      categoryid: Number(this.categoryid) || this.categoryid,
      subcategoryname: this.subcategoryname.trim(),
    };
  }

  toEditPayload() {
    return {
      id: Number(this.id) || this.id,
      categoryid: Number(this.categoryid) || this.categoryid,
      subcategoryname: this.subcategoryname.trim(),
    };
  }
}

export class SubCategoryListResponseModel {
  constructor(response = {}) {
    this.success = Boolean(response.success);
    this.message = response.message || '';
    const list = Array.isArray(response.data) ? response.data : [];
    this.subCategories = list.map((item) => new SubCategoryModel(item));
  }
}
