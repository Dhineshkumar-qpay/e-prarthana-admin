export function getCurrentMonthDateRange() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const pad = (val) => String(val).padStart(2, '0');
  const lastDay = new Date(year, month + 1, 0).getDate();
  return {
    fromdate: `${year}-${pad(month + 1)}-01`,
    todate: `${year}-${pad(month + 1)}-${pad(lastDay)}`,
  };
}

export class DailyPoojaTempleEntryModel {
  constructor(raw = {}) {
    const safeRaw = raw && typeof raw === 'object' ? raw : {};
    this.templid = safeRaw.templid ?? safeRaw.templeid ?? safeRaw.id ?? null;
    this.templename = String(safeRaw.templename ?? safeRaw.temple ?? '');
    this.location = String(safeRaw.location ?? '');
    this.price =
      safeRaw.price !== undefined && safeRaw.price !== null
        ? String(safeRaw.price)
        : '';
  }

  toPayload() {
    const trimmedPrice = String(this.price ?? '').trim();
    const hasTemplId =
      this.templid !== null &&
      this.templid !== undefined &&
      String(this.templid).trim() !== '';
    const parsedId = Number(this.templid);

    return {
      ...(hasTemplId
        ? { templid: Number.isNaN(parsedId) ? this.templid : parsedId }
        : {}),
      templename: this.templename.trim(),
      location: this.location.trim(),
      price: trimmedPrice !== '' ? Number(trimmedPrice) : 0,
    };
  }
}

export class DailyPoojaModel {
  constructor(raw = {}) {
    const safeRaw = raw && typeof raw === 'object' ? raw : {};
    this.id = safeRaw.id ?? null;
    this.categoryid = safeRaw.categoryid ?? safeRaw.categoryId ?? null;
    this.subcategoryid = safeRaw.subcategoryid ?? safeRaw.subcategoryId ?? null;
    this.poojadate = String(safeRaw.poojadate ?? safeRaw.date ?? '');
    const list = Array.isArray(safeRaw.temples)
      ? safeRaw.temples
      : Array.isArray(safeRaw.temple)
        ? safeRaw.temple
        : [];
    this.temples = list.map((item) =>
      item instanceof DailyPoojaTempleEntryModel
        ? item
        : new DailyPoojaTempleEntryModel(item)
    );
    this.createdat = String(safeRaw.createdat ?? safeRaw.createdAt ?? '');
    this.updatedat = String(safeRaw.updatedat ?? safeRaw.updatedAt ?? '');
  }

  toAddPayload() {
    return {
      categoryid: Number(this.categoryid) || this.categoryid,
      subcategoryid: Number(this.subcategoryid) || this.subcategoryid,
      poojadate: this.poojadate.trim(),
      temples: this.temples.map((entry) => entry.toPayload()),
    };
  }

  toUpdatePayload() {
    return {
      id: Number(this.id) || this.id,
      categoryid: Number(this.categoryid) || this.categoryid,
      subcategoryid: Number(this.subcategoryid) || this.subcategoryid,
      poojadate: this.poojadate.trim(),
      temples: this.temples.map((entry) => entry.toPayload()),
    };
  }
}

export class DailyPoojaListResponseModel {
  constructor(response = {}) {
    const safeRes = response && typeof response === 'object' ? response : {};
    this.success = Boolean(safeRes.success);
    this.message = safeRes.message || '';
    const data = safeRes.data;
    const list = Array.isArray(data)
      ? data
      : Array.isArray(data?.dailyPoojas)
        ? data.dailyPoojas
        : Array.isArray(data?.poojas)
          ? data.poojas
          : [];
    this.dailyPoojas = list.map((item) => new DailyPoojaModel(item));
  }
}
