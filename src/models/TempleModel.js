function parseStringArray(value) {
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
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }
  return [];
}

export class TempleModel {
  constructor(raw = {}) {
    this.id = raw.id ?? null;
    this.templename = raw.templename ?? raw.templeName ?? '';
    this.thumbnailimage = raw.thumbnailimage ?? '';
    this.templeimages = parseStringArray(raw.templeimages);
    this.price =
      raw.price !== undefined && raw.price !== null ? String(raw.price) : '';
    this.leadtime = raw.leadtime ?? raw.leadTime ?? '';
    this.location = raw.location ?? '';
    this.maindiety = raw.maindiety ?? raw.mainDeity ?? '';
    this.otherdieties = parseStringArray(raw.otherdieties);
    this.nearestdown = raw.nearestdown ?? raw.nearestTown ?? raw.city ?? '';
    this.district = raw.district ?? '';
    this.state = raw.state ?? '';
    this.description = raw.description ?? '';
    this.createdat = raw.createdat ?? raw.createdAt ?? '';
    this.updatedat = raw.updatedat ?? raw.updatedAt ?? '';

    // Compatibility aliases used across pooja/dashboard pages
    this.templeName = this.templename;
    this.mainDeity = this.maindiety;
    this.nearestTown = this.nearestdown;
    this.leadTime = this.leadtime;
    this.city = raw.city ?? this.nearestdown;
  }

  toAddPayload() {
    const cleanedOtherDeities = this.otherdieties
      .map((item) => item.trim())
      .filter(Boolean);

    return {
      templename: this.templename.trim(),
      thumbnailimage: this.thumbnailimage ? this.thumbnailimage.trim() : '',
      templeimages: this.templeimages.map((url) => url.trim()).filter(Boolean),
      price: Number(this.price) || 0,
      leadtime: this.leadtime.trim(),
      location: this.location.trim(),
      maindiety: this.maindiety.trim(),
      otherdieties: cleanedOtherDeities.length > 0 ? cleanedOtherDeities : [''],
      nearestdown: this.nearestdown.trim(),
      district: this.district.trim(),
      state: this.state.trim(),
      description: this.description ? this.description.trim() : '',
    };
  }

  toEditPayload() {
    return {
      id: Number(this.id) || this.id,
      ...this.toAddPayload(),
    };
  }
}

export class TemplePaginationModel {
  constructor(raw = {}) {
    this.totalItems = Number(raw.totalitems ?? raw.totalItems ?? 0);
    this.totalPages = Math.max(1, Number(raw.totalpages ?? raw.totalPages ?? 1));
    this.currentPage = Math.max(
      1,
      Number(raw.currentpage ?? raw.currentPage ?? 1)
    );
    this.perPage = Number(raw.perpage ?? raw.perPage ?? 30);
    this.hasNextPage = Boolean(raw.hasnextpage ?? raw.hasNextPage);
    this.hasPrevPage = Boolean(raw.hasprevpage ?? raw.hasPrevPage);
  }
}

export class TempleListResponseModel {
  constructor(response = {}) {
    this.success = Boolean(response.success);
    this.message = response.message || '';
    const data = response.data || {};
    const list = Array.isArray(data.temples) ? data.temples : [];
    this.temples = list.map((item) => new TempleModel(item));
    this.pagination = new TemplePaginationModel(data.pagination || {});
  }
}

export class TempleSearchResponseModel {
  constructor(response = {}) {
    this.success = Boolean(response.success);
    this.message = response.message || '';
    const list = Array.isArray(response.data)
      ? response.data
      : Array.isArray(response.data?.temples)
        ? response.data.temples
        : [];
    this.temples = list.map((item) => new TempleModel(item));
  }
}
