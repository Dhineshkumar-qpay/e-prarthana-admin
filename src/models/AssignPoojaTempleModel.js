export class AssignPoojaTempleModel {
  constructor(raw = {}) {
    const safeRaw = raw && typeof raw === 'object' ? raw : {};
    this.id = safeRaw.id ?? null;
    this.poojaid = safeRaw.poojaid ?? null;
    this.templeid = safeRaw.templeid ?? null;
    this.templename = String(safeRaw.templename ?? '');
    this.thumbnailimage = String(safeRaw.thumbnailimage ?? '');
    this.description = String(safeRaw.description ?? '');
    this.location = String(safeRaw.location ?? '');
    this.diety = String(safeRaw.diety ?? safeRaw.deity ?? safeRaw.maindiety ?? '');
    this.price =
      safeRaw.price !== undefined && safeRaw.price !== null
        ? String(safeRaw.price)
        : '';
    this.poojadate = safeRaw.poojadate ? String(safeRaw.poojadate) : '';
    this.createdat = String(safeRaw.createdat ?? safeRaw.createdAt ?? '');
    this.updatedat = String(safeRaw.updatedat ?? safeRaw.updatedAt ?? '');
  }

  toBulkEntryPayload() {
    const trimmedPrice = String(this.price ?? '').trim();
    const trimmedDate = String(this.poojadate ?? '').trim();

    return {
      templeid: Number(this.templeid) || this.templeid,
      templename: this.templename.trim(),
      thumbnailimage: this.thumbnailimage ? this.thumbnailimage.trim() : '',
      description: this.description.trim(),
      location: this.location.trim(),
      diety: this.diety.trim(),
      price: trimmedPrice !== '' ? Number(trimmedPrice) : null,
      poojadate: trimmedDate !== '' ? trimmedDate : null,
    };
  }

  toUpdatePayload() {
    const trimmedPrice = String(this.price ?? '').trim();
    const trimmedDate = String(this.poojadate ?? '').trim();

    return {
      id: Number(this.id) || this.id,
      poojaid: Number(this.poojaid) || this.poojaid,
      templeid: Number(this.templeid) || this.templeid,
      templename: this.templename.trim(),
      description: this.description.trim(),
      location: this.location.trim(),
      diety: this.diety.trim(),
      price: trimmedPrice !== '' ? Number(trimmedPrice) : null,
      poojadate: trimmedDate !== '' ? trimmedDate : null,
    };
  }
}

export class AssignPoojaTempleBulkModel {
  constructor(raw = {}) {
    const safeRaw = raw && typeof raw === 'object' ? raw : {};
    this.poojaid = safeRaw.poojaid ?? null;
    const list = Array.isArray(safeRaw.temples) ? safeRaw.temples : [];
    this.temples = list.map((item) =>
      item instanceof AssignPoojaTempleModel
        ? item
        : new AssignPoojaTempleModel(item)
    );
  }

  toBulkPayload() {
    return {
      poojaid: Number(this.poojaid) || this.poojaid,
      temples: this.temples.map((item) => item.toBulkEntryPayload()),
    };
  }
}

export class AssignPoojaTempleListResponseModel {
  constructor(response = {}) {
    const safeRes = response && typeof response === 'object' ? response : {};
    this.success = Boolean(safeRes.success);
    this.message = safeRes.message || '';
    const data = safeRes.data;
    const list = Array.isArray(data)
      ? data
      : Array.isArray(data?.temples)
        ? data.temples
        : [];
    this.temples = list.map((item) => new AssignPoojaTempleModel(item));
  }
}
