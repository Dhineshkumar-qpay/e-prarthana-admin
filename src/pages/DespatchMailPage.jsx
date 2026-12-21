import { useRef, useState } from 'react';

const COURIER_OPTIONS = [
  { value: 'DHL', trackingUrl: 'www.dhl.com' },
  { value: 'BlueDart', trackingUrl: 'www.bluedart.com' },
  { value: 'Professional', trackingUrl: 'www.tpcindia.com' },
  { value: 'Aramex', trackingUrl: 'www.aramex.com' },
  { value: 'IPS', trackingUrl: 'www.indiapost.gov.in' },
];

function mapOrderCourier(shipmentCourier) {
  if (shipmentCourier === 'DHL') return 'DHL';
  if (shipmentCourier === 'Blue Dart') return 'BlueDart';
  if (shipmentCourier === 'Indian Postal Service') return 'IPS';
  if (shipmentCourier === 'Professional Courier') return 'Professional';
  return 'Professional';
}

function buildOfferUrl(eventName, shortOrderNo) {
  const normalized = (eventName || '').trim().toLowerCase();
  if (normalized === 'hanuman jayanthi') {
    return `http://www.eprarthana.com/offers/hanumanjayanthi/hanuman_jayanthi.asp?lkf=${shortOrderNo}`;
  }
  const snake = normalized.replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  return `http://www.eprarthana.com/offers/${snake}/${snake}.asp?lkf=${shortOrderNo}`;
}

export function DespatchMailPage({ orders = [], onNotify }) {
  const defaultOrder = orders[0] || null;
  const [orderQuery, setOrderQuery] = useState(defaultOrder?.shortOrderNo || '');
  const [loadedOrderId, setLoadedOrderId] = useState(defaultOrder?.id || '');
  const [specialCompliment, setSpecialCompliment] = useState(false);
  const [regularCompliment, setRegularCompliment] = useState(false);
  const [courier, setCourier] = useState(() =>
    mapOrderCourier(defaultOrder?.shipmentCourier)
  );
  const [shippingDate, setShippingDate] = useState('');
  const mailContentRef = useRef(null);

  const activeOrder = orders.find((o) => o.id === loadedOrderId) || null;
  const activeCourierMeta =
    COURIER_OPTIONS.find((opt) => opt.value === courier) || COURIER_OPTIONS[2];

  const loadOrder = (ord) => {
    setLoadedOrderId(ord.id);
    setOrderQuery(ord.shortOrderNo);
    setCourier(mapOrderCourier(ord.shipmentCourier));
  };

  const handleShowMailContent = (e) => {
    if (e) e.preventDefault();
    const cleaned = orderQuery.trim().toLowerCase();
    if (!cleaned) {
      if (onNotify) onNotify('Please enter an Order No.', 'error');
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

    loadOrder(found);
    if (onNotify) onNotify(`Loaded despatch mail content for #${found.shortOrderNo}.`, 'success');
  };

  const selectedCompliments = [
    specialCompliment ? 'Special Compliment' : null,
    regularCompliment ? 'Regular Compliment' : null,
  ].filter(Boolean);

  const formatMailCopyText = () => {
    if (!activeOrder) return '';
    const complimentSuffix =
      selectedCompliments.length > 0
        ? ` (${selectedCompliments.join(' & ')})`
        : '';
    const wayBillPart = activeOrder.wayBillNo ? `${activeOrder.wayBillNo} ` : '';
    const shipDatePart = shippingDate.trim() ? ` ${shippingDate.trim()}` : '';

    const eventBlocks = (activeOrder.upcomingEvents || []).flatMap((evt) => [
      `${evt.name} - ${evt.date}`,
      buildOfferUrl(evt.name, activeOrder.shortOrderNo),
    ]);

    return [
      activeOrder.emailAddress,
      '',
      `Your order #${activeOrder.shortOrderNo} at EPrarthana.com has been dispatched`,
      '',
      'Dear Customer,',
      '',
      'Greetings from EPrarthana.com.',
      '',
      `The Archanas you ordered were performed and the Prasadams shipped to the recipient along with our compliments${complimentSuffix}.`,
      '',
      `You can track your shipment at ${activeCourierMeta.trackingUrl}`,
      '',
      `Your Air Waybill Number ${wayBillPart}/${shipDatePart}`,
      '',
      'Thank you for choosing EPrarthana.com',
      '',
      'Thanking you',
      '',
      'Customer Care',
      'www.eprarthana.com',
      '',
      'Upcoming Event(s):',
      ...eventBlocks,
      '',
      'Thank you for choosing EPrarthana.com',
      '',
      'Visit www.EPrarthana.com to order your poojas online and to buy Laminated Photo Frames.',
    ].join('\n');
  };

  const handleSelectAll = async () => {
    if (!activeOrder) {
      if (onNotify) onNotify('Load an order first to select and copy mail content.', 'error');
      return;
    }

    if (mailContentRef.current && window.getSelection) {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(mailContentRef.current);
      selection.removeAllRanges();
      selection.addRange(range);
    }

    const copyText = formatMailCopyText();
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
        onNotify(`Selected & copied despatch mail for #${activeOrder.shortOrderNo}.`, 'success');
      }
    } catch {
      if (onNotify) {
        onNotify('Unable to copy mail content automatically.', 'error');
      }
    }
  };

  return (
    <div className="page-content">
      <section className="despatch-toolbar-card" aria-label="Despatch Mail Controls">
        <div className="despatch-toolbar-top">
          <div className="invoice-sample-hint">
            <span>Orders:</span>
            {orders.map((ord) => (
              <button
                key={ord.id}
                type="button"
                className={`invoice-sample-chip ${
                  activeOrder?.id === ord.id ? 'is-active' : ''
                }`}
                onClick={() => loadOrder(ord)}
              >
                {ord.shortOrderNo}
              </button>
            ))}
          </div>
          <h2 className="invoice-toolbar-heading">Despatch Mail</h2>
        </div>

        <form className="despatch-controls-body" onSubmit={handleShowMailContent}>
          <div className="despatch-controls-grid">
            <div className="despatch-controls-row">
              <label className="invoice-order-label" htmlFor="despatch-order-no">
                Enter Order No:
              </label>
              <input
                id="despatch-order-no"
                type="text"
                className="invoice-order-input"
                value={orderQuery}
                onChange={(e) => setOrderQuery(e.target.value)}
                placeholder="e.g., 191246"
              />
              <button type="submit" className="btn invoice-action-btn is-primary">
                Show Mail Content
              </button>
              <button
                type="button"
                className="btn invoice-action-btn"
                onClick={handleSelectAll}
              >
                SelectAll
              </button>
            </div>

            <div className="despatch-compliments-row">
              <label className="invoice-checkbox-label">
                <input
                  type="checkbox"
                  className="table-checkbox"
                  checked={specialCompliment}
                  onChange={(e) => setSpecialCompliment(e.target.checked)}
                />
                <span>Special Compliment</span>
              </label>

              <label className="invoice-checkbox-label">
                <input
                  type="checkbox"
                  className="table-checkbox"
                  checked={regularCompliment}
                  onChange={(e) => setRegularCompliment(e.target.checked)}
                />
                <span>Regular Compliment</span>
              </label>
            </div>

            <div className="despatch-courier-row">
              <span className="despatch-control-label">Choose Courier :</span>
              <div className="despatch-courier-radios" role="radiogroup" aria-label="Choose Courier">
                {COURIER_OPTIONS.map((opt) => (
                  <label key={opt.value} className="waybill-radio-item">
                    <input
                      type="radio"
                      name="despatchCourier"
                      value={opt.value}
                      checked={courier === opt.value}
                      onChange={(e) => setCourier(e.target.value)}
                    />
                    <span>{opt.value}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="despatch-shipdate-row">
              <label className="despatch-control-label" htmlFor="despatch-shipping-date">
                Shipping Date :
              </label>
              <input
                id="despatch-shipping-date"
                type="text"
                className="despatch-shipdate-input"
                value={shippingDate}
                onChange={(e) => setShippingDate(e.target.value)}
                placeholder="e.g., 01/Dec/2026"
              />
            </div>
          </div>
        </form>
      </section>

      {!activeOrder ? (
        <section className="panel-card" aria-label="No Despatch Mail Loaded">
          <div className="panel-card-body">
            <div className="empty-state">
              <p className="empty-state-title">No Order Loaded</p>
              <p>Enter a valid Order No (e.g., 191246) and click Show Mail Content.</p>
            </div>
          </div>
        </section>
      ) : (
        <article
          ref={mailContentRef}
          className="despatch-mail-card"
          aria-label={`Despatch Mail ${activeOrder.shortOrderNo}`}
        >
          <div className="despatch-mail-body">
            <p className="despatch-mail-line">{activeOrder.emailAddress}</p>
            <p className="despatch-mail-line">
              Your order #{activeOrder.shortOrderNo} at EPrarthana.com has been dispatched
            </p>
            <p className="despatch-mail-line">Dear Customer,</p>
            <p className="despatch-mail-line">Greetings from EPrarthana.com.</p>
            <p className="despatch-mail-line">
              The Archanas you ordered were performed and the Prasadams shipped to the recipient
              along with our compliments
              {selectedCompliments.length > 0 ? ` (${selectedCompliments.join(' & ')})` : ''}.
            </p>
            <p className="despatch-mail-line">
              You can track your shipment at {activeCourierMeta.trackingUrl}
            </p>
            <p className="despatch-mail-line">
              Your Air Waybill Number {activeOrder.wayBillNo ? `${activeOrder.wayBillNo} ` : ''}/
              {shippingDate.trim() ? ` ${shippingDate.trim()}` : ''}
            </p>
            <p className="despatch-mail-line">Thank you for choosing EPrarthana.com</p>
            <p className="despatch-mail-line">Thanking you</p>
            <div className="despatch-signature">
              <div>Customer Care</div>
              <div>www.eprarthana.com</div>
            </div>
          </div>

          <hr className="despatch-divider" />

          <div className="despatch-upcoming-section">
            <div className="invoice-upcoming-heading">Upcoming Event(s):</div>
            <div className="despatch-events-list">
              {(activeOrder.upcomingEvents || []).map((evt, idx) => (
                <div key={`dm-evt-${idx}`} className="despatch-event-item">
                  <div>
                    <span className="invoice-upcoming-link">{evt.name}</span>
                    <span> - {evt.date}</span>
                  </div>
                  <div className="despatch-offer-url">
                    {buildOfferUrl(evt.name, activeOrder.shortOrderNo)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="invoice-signoff">
            <p>Thank you for choosing EPrarthana.com</p>
            <p>
              Visit www.EPrarthana.com to order your poojas online and to buy Laminated Photo
              Frames.
            </p>
          </div>
        </article>
      )}
    </div>
  );
}
