import { useRef, useState } from 'react';
import { SearchableSelect } from '../components/SearchableSelect';
import {
  WAYBILL_COURIER_OPTIONS,
  WAYBILL_ORDER_STATUSES,
} from '../data/initialData';

function formatOrderDetailsText(order) {
  const lines = [
    `Order No : ${order.orderNo}`,
    `Email Address : ${order.emailAddress}`,
    `Order Date : ${order.orderDateTime}`,
    `Payment Category : ${order.paymentCategory}`,
    '',
    "Sender's Address:",
    ...(order.senderAddress || []),
    '',
    "Recipient's Address:",
    ...(order.recipientAddress || []),
    '',
    'Temples:',
    ...(order.temples || []).map(
      (t, idx) => `${idx + 1}. ${t.templeName} - ${t.date}`
    ),
    '',
    'Archana Details:',
    ...(order.archanaDetails || []).map(
      (a, idx) => `${idx + 1}. ${a.name} - ${a.star} - ${a.gothram}`
    ),
    '',
    'Upcoming Event(s):',
    ...(order.upcomingEvents || []).map((evt) => `${evt.name} - ${evt.date}`),
    '',
    'Thank you for choosing EPrarthana.com',
  ];
  return lines.join('\n');
}

function extractEditableState(order) {
  return {
    orderStatus: order?.orderStatus || 'Pending',
    processDate: order?.processDate || '',
    remarks: order?.remarks || '',
    shipmentCourier: order?.shipmentCourier || 'None',
    wayBillNo: order?.wayBillNo || '',
    shipmentDate: order?.shipmentDate || '',
    poojaPackage: Boolean(order?.poojaPackage),
    individualPooja: Boolean(order?.individualPooja),
    ecomProducts: Boolean(order?.ecomProducts),
  };
}

export function UpdateWayBillPage({ orders = [], onUpdateOrder, onNotify }) {
  const initialOrder = orders[0] || null;
  const [orderQuery, setOrderQuery] = useState(initialOrder?.shortOrderNo || '');
  const [loadedOrderId, setLoadedOrderId] = useState(initialOrder?.id || '');
  const [formState, setFormState] = useState(() => extractEditableState(initialOrder));
  const detailsRef = useRef(null);

  const activeOrder = orders.find((o) => o.id === loadedOrderId) || null;

  const loadOrderIntoForm = (order) => {
    setLoadedOrderId(order.id);
    setOrderQuery(order.shortOrderNo);
    setFormState(extractEditableState(order));
  };

  const handleFindOrder = (e) => {
    if (e) e.preventDefault();
    const cleaned = orderQuery.trim().toLowerCase();
    if (!cleaned) {
      if (onNotify) onNotify('Please enter an Order Id.', 'error');
      return;
    }

    const found = orders.find((ord) => {
      const shortNum = (ord.shortOrderNo || '').toLowerCase();
      const fullNum = (ord.orderNo || '').toLowerCase();
      return (
        shortNum === cleaned ||
        fullNum === cleaned ||
        fullNum.endsWith(cleaned)
      );
    });

    if (!found) {
      setLoadedOrderId('');
      if (onNotify) onNotify(`Order "${orderQuery.trim()}" not found.`, 'error');
      return;
    }

    loadOrderIntoForm(found);
    if (onNotify) onNotify(`Loaded order ${found.orderNo}.`, 'success');
  };

  const handleFieldChange = (field, value) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

  const handleSelectAll = async () => {
    if (!activeOrder) {
      if (onNotify) onNotify('Please load an order first to copy details.', 'error');
      return;
    }

    if (detailsRef.current && window.getSelection) {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(detailsRef.current);
      selection.removeAllRanges();
      selection.addRange(range);
    }

    const copyText = formatOrderDetailsText(activeOrder);

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(copyText);
      } else {
        const helper = document.createElement('textarea');
        helper.value = copyText;
        helper.setAttribute('readonly', '');
        helper.className = 'sr-only-copy-area';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        document.body.removeChild(helper);
      }
      if (onNotify) {
        onNotify(`Copied all order details for ${activeOrder.orderNo}.`, 'success');
      }
    } catch {
      if (onNotify) {
        onNotify('Unable to copy order details automatically.', 'error');
      }
    }
  };

  const handleUpdate = () => {
    if (!activeOrder) {
      if (onNotify) onNotify('Please find and load a valid order first.', 'error');
      return;
    }
    if (!formState.orderStatus.trim()) {
      if (onNotify) onNotify('Please select an Order Status.', 'error');
      return;
    }
    if (
      formState.shipmentCourier !== 'None' &&
      formState.shipmentCourier !== 'Digital Service' &&
      !formState.wayBillNo.trim()
    ) {
      if (onNotify) onNotify('Please enter Way Bill No for the selected courier.', 'error');
      return;
    }

    onUpdateOrder({
      ...activeOrder,
      ...formState,
      wayBillNo: formState.wayBillNo.trim(),
      remarks: formState.remarks.trim(),
    });
  };

  const handleReset = () => {
    if (!activeOrder) {
      setFormState(extractEditableState(null));
      return;
    }
    setFormState(extractEditableState(activeOrder));
    if (onNotify) onNotify(`Reset form fields for ${activeOrder.orderNo}.`, 'success');
  };

  return (
    <div className="page-content">
      <section className="waybill-card" aria-label="WayBill/Order Status Updation">
        <div className="waybill-header-band">
          <h2 className="waybill-header-title">WayBill/Order Status Updation</h2>
          <div className="invoice-sample-hint">
            <span>Orders:</span>
            {orders.map((ord) => (
              <button
                key={ord.id}
                type="button"
                className={`invoice-sample-chip ${activeOrder?.id === ord.id ? 'is-active' : ''
                  }`}
                onClick={() => loadOrderIntoForm(ord)}
              >
                {ord.shortOrderNo}
              </button>
            ))}
          </div>
        </div>

        <form className="waybill-find-row" onSubmit={handleFindOrder}>
          <label className="waybill-find-label" htmlFor="waybill-order-id">
            Enter Order Id
          </label>
          <div className="waybill-find-controls">
            <input
              id="waybill-order-id"
              type="text"
              className="waybill-input"
              value={orderQuery}
              onChange={(e) => setOrderQuery(e.target.value)}
              placeholder="e.g., 191246"
            />
            <button type="submit" className="btn waybill-btn">
              Find
            </button>

            <div className="waybill-type-checks">
              <label className="invoice-checkbox-label">
                <input
                  type="checkbox"
                  className="table-checkbox"
                  checked={formState.poojaPackage}
                  onChange={(e) => handleFieldChange('poojaPackage', e.target.checked)}
                />
                <span>Pooja Package</span>
              </label>

              <label className="invoice-checkbox-label">
                <input
                  type="checkbox"
                  className="table-checkbox"
                  checked={formState.individualPooja}
                  onChange={(e) => handleFieldChange('individualPooja', e.target.checked)}
                />
                <span>Individual Pooja</span>
              </label>

              <label className="invoice-checkbox-label">
                <input
                  type="checkbox"
                  className="table-checkbox"
                  checked={formState.ecomProducts}
                  onChange={(e) => handleFieldChange('ecomProducts', e.target.checked)}
                />
                <span>Ecom.Products</span>
              </label>
            </div>
          </div>
        </form>

        <div className="waybill-form-grid">
          <div className="waybill-col-left">
            <div className="waybill-field-row">
              <label className="waybill-field-label" htmlFor="waybill-status">
                Order Status
              </label>
              <div className="waybill-field-input-wrap">
                <SearchableSelect
                  id="waybill-status"
                  value={formState.orderStatus}
                  options={WAYBILL_ORDER_STATUSES}
                  onChange={(nextStatus) => handleFieldChange('orderStatus', nextStatus)}
                  placeholder="Select Order Status"
                  searchPlaceholder="Search status..."
                  ariaLabel="Order Status"
                />
              </div>
            </div>

            <div className="waybill-field-row">
              <label className="waybill-field-label" htmlFor="waybill-process-date">
                Process Date
              </label>
              <div className="waybill-field-input-wrap">
                <input
                  id="waybill-process-date"
                  type="date"
                  className="waybill-input waybill-input-full"
                  value={formState.processDate}
                  onChange={(e) => handleFieldChange('processDate', e.target.value)}
                />
              </div>
            </div>

            <div className="waybill-field-row is-top">
              <label className="waybill-field-label" htmlFor="waybill-remarks">
                Remarks
              </label>
              <div className="waybill-field-input-wrap">
                <textarea
                  id="waybill-remarks"
                  rows="5"
                  className="waybill-textarea"
                  value={formState.remarks}
                  onChange={(e) => handleFieldChange('remarks', e.target.value)}
                  placeholder="Enter order processing remarks..."
                />
              </div>
            </div>
          </div>

          <div className="waybill-col-right">
            <div className="waybill-field-row is-top">
              <span className="waybill-field-label">Shipment Details</span>
              <div className="waybill-radio-list" role="radiogroup" aria-label="Shipment Details">
                {WAYBILL_COURIER_OPTIONS.map((courier) => (
                  <label key={courier} className="waybill-radio-item">
                    <input
                      type="radio"
                      name="shipmentCourier"
                      value={courier}
                      checked={formState.shipmentCourier === courier}
                      onChange={(e) => handleFieldChange('shipmentCourier', e.target.value)}
                    />
                    <span>{courier}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="waybill-field-row">
              <label className="waybill-field-label" htmlFor="waybill-number">
                Way Bill No
              </label>
              <div className="waybill-field-input-wrap">
                <input
                  id="waybill-number"
                  type="text"
                  className="waybill-input waybill-input-full"
                  value={formState.wayBillNo}
                  onChange={(e) => handleFieldChange('wayBillNo', e.target.value)}
                  placeholder="e.g., EDQ16189932"
                />
              </div>
            </div>

            <div className="waybill-field-row">
              <label className="waybill-field-label" htmlFor="waybill-ship-date">
                ShipmentDate
              </label>
              <div className="waybill-field-input-wrap">
                <input
                  id="waybill-ship-date"
                  type="date"
                  className="waybill-input waybill-input-full"
                  value={formState.shipmentDate}
                  onChange={(e) => handleFieldChange('shipmentDate', e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="waybill-action-bar">
          <button
            type="button"
            className="btn waybill-btn"
            onClick={handleSelectAll}
          >
            Select All
          </button>
          <button
            type="button"
            className="btn waybill-btn is-primary"
            onClick={handleUpdate}
          >
            Update
          </button>
          <button
            type="button"
            className="btn waybill-btn"
            onClick={handleReset}
          >
            Reset
          </button>
        </div>
      </section>

      {!activeOrder ? (
        <section className="panel-card" aria-label="No Order Loaded">
          <div className="panel-card-body">
            <div className="empty-state">
              <p className="empty-state-title">No Order Loaded</p>
              <p>Enter a valid Order Id (e.g., 191246) and click Find.</p>
            </div>
          </div>
        </section>
      ) : (
        <section
          ref={detailsRef}
          className="waybill-details-stack"
          aria-label={`Order Details ${activeOrder.orderNo}`}
        >
          <div className="waybill-box">
            <div className="waybill-meta-grid">
              <div className="waybill-meta-cell">
                <span className="waybill-meta-key">Order No</span>
                <span className="waybill-meta-sep">:</span>
                <span className="waybill-meta-val">{activeOrder.orderNo}</span>
              </div>
              <div className="waybill-meta-cell">
                <span className="waybill-meta-key">Email Address</span>
                <span className="waybill-meta-sep">:</span>
                <span className="waybill-meta-val">{activeOrder.emailAddress}</span>
              </div>
              <div className="waybill-meta-cell">
                <span className="waybill-meta-key">Order Date</span>
                <span className="waybill-meta-sep">:</span>
                <span className="waybill-meta-val">{activeOrder.orderDateTime}</span>
              </div>
              <div className="waybill-meta-cell">
                <span className="waybill-meta-key">Payment Category</span>
                <span className="waybill-meta-sep">:</span>
                <span className="waybill-meta-val">{activeOrder.paymentCategory}</span>
              </div>
            </div>
          </div>

          <div className="waybill-box">
            <div className="waybill-address-grid">
              <div className="waybill-address-col">
                <div className="waybill-address-title">Sender&apos;s Address</div>
                {activeOrder.senderAddress.map((line, idx) => (
                  <div key={`sender-${idx}`} className="waybill-address-line">
                    {line}
                  </div>
                ))}
              </div>
              <div className="waybill-address-col">
                <div className="waybill-address-title">Recipient&apos;s Address</div>
                {activeOrder.recipientAddress.map((line, idx) => (
                  <div key={`recipient-${idx}`} className="waybill-address-line">
                    {line}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="waybill-table-wrap">
            <table className="waybill-table">
              <thead>
                <tr>
                  <th className="waybill-col-sno">Sno</th>
                  <th>Temple Name</th>
                  <th className="waybill-col-date">Date</th>
                </tr>
              </thead>
              <tbody>
                {activeOrder.temples.map((item, idx) => (
                  <tr key={`wb-temple-${idx}`}>
                    <td className="waybill-col-sno">{idx + 1}</td>
                    <td>{item.templeName}</td>
                    <td className="waybill-col-date">{item.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="waybill-table-wrap">
            <table className="waybill-table">
              <thead>
                <tr>
                  <th colSpan={4} className="waybill-group-th">
                    Archana Details
                  </th>
                </tr>
                <tr>
                  <th className="waybill-col-sno">#</th>
                  <th>Name</th>
                  <th>Star</th>
                  <th>Gothram</th>
                </tr>
              </thead>
              <tbody>
                {activeOrder.archanaDetails.map((row, idx) => (
                  <tr key={`wb-archana-${idx}`}>
                    <td className="waybill-col-sno">{idx + 1}</td>
                    <td>{row.name}</td>
                    <td>{row.star}</td>
                    <td>{row.gothram}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="waybill-box">
            <div className="waybill-band-header">Upcoming Event(s)</div>
            <div className="waybill-upcoming-list">
              {activeOrder.upcomingEvents.map((evt, idx) => (
                <div key={`wb-evt-${idx}`} className="waybill-upcoming-line">
                  {evt.name} - {evt.date}
                </div>
              ))}
            </div>
          </div>

          <div className="waybill-footer-box">Thank you for choosing EPrarthana.com <br /><br />Visit www.EPrarthana.com to order your poojas online and to buy Religious Books, CD's, Cassettes, Laminated Photo Frames And complimentary articles.</div>

        </section>
      )}
    </div>
  );
}
