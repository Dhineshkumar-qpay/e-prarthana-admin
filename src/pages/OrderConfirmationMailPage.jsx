import { useRef, useState } from 'react';

function buildOrderStatusUrl(order) {
  return `http://www.eprarthana.com/orderstatus/orderstatus.asp?ordno=${order.orderNo}&emailid=${order.emailId}&trackit=submit`;
}

function formatConfirmationMailText(order) {
  return [
    'Dear Customer,',
    'Thank you for visiting our site. This is a confirmation message about your recent transaction from our store. Please check the correctness of the order information.',
    '',
    'Note:',
    'Poojas will be performed by our agents in different cities and the Prasadam will be sent to our office from where it will be dispatched to you. Prasadams will reach you within ten days from the last Pooja date in your order.',
    '',
    `Order No. : ${order.orderNo}`,
    `Order Date : ${order.orderDate}`,
    `eMail Id : ${order.emailId}`,
    '',
    'Shipping Information',
    '--------------------',
    `Name : ${order.name}`,
    `Address : ${order.address}`,
    `City-Zip : ${order.cityZip}`,
    `State : ${order.state}`,
    `Country : ${order.country}`,
    '',
    'Payment Details',
    '---------------',
    `Payment Mode : ${order.paymentMode}`,
    `Currency : ${order.currency}`,
    '',
    'Pooja / Archana Details',
    '-----------------------',
    ...(order.poojaDetails || []),
    '',
    'Family members details',
    '----------------------',
    ...(order.familyMembers || []),
    '',
    '================================================',
    '',
    `Invoice Amount : ${order.currency} ${order.invoiceAmount}`,
    '',
    `Shipping Amount : ${order.currency} ${order.shippingAmount}`,
    '',
    `Total Amount : ${order.currency} ${order.totalAmount}`,
    '',
    '================================================',
    '',
    `Shipping Mode : ${order.shippingMode}`,
    '',
    'You can check your order status from our site by clicking the link below or copy and paste the following URL in the address bar of your browser.',
    '',
    buildOrderStatusUrl(order),
    '',
    'Thank You,',
    '',
    'The Management',
    '',
    'www.EPrarthana.com',
  ].join('\n');
}

export function OrderConfirmationMailPage({ orders = [], onNotify }) {
  const defaultOrder = orders[0] || null;
  const [orderQuery, setOrderQuery] = useState(defaultOrder?.shortOrderNo || '');
  const [activeOrder, setActiveOrder] = useState(defaultOrder);
  const mailBodyRef = useRef(null);

  const findOrderByQuery = (rawQuery) => {
    const cleaned = rawQuery.trim().toLowerCase();
    if (!cleaned) return null;
    return orders.find((ord) => {
      const shortNum = (ord.shortOrderNo || '').toLowerCase();
      const fullNum = (ord.orderNo || '').toLowerCase();
      return (
        shortNum === cleaned ||
        fullNum === cleaned ||
        fullNum.endsWith(cleaned)
      );
    });
  };

  const handleSendMail = (e) => {
    e.preventDefault();
    if (!orderQuery.trim()) {
      if (onNotify) onNotify('Please enter an Order No.', 'error');
      return;
    }

    const found = findOrderByQuery(orderQuery);
    if (!found) {
      setActiveOrder(null);
      if (onNotify) onNotify(`Order "${orderQuery.trim()}" not found.`, 'error');
      return;
    }

    setActiveOrder(found);
    if (onNotify) onNotify('Mail Sent Successfully!', 'success');
  };

  const handleQuickSelect = (ord) => {
    setOrderQuery(ord.shortOrderNo);
    setActiveOrder(ord);
  };

  const handleSelectAll = async () => {
    if (!activeOrder) {
      if (onNotify) {
        onNotify('Load an order first to select and copy confirmation mail.', 'error');
      }
      return;
    }

    if (mailBodyRef.current && window.getSelection) {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(mailBodyRef.current);
      selection.removeAllRanges();
      selection.addRange(range);
    }

    const copyText = formatConfirmationMailText(activeOrder);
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
        onNotify(`Selected & copied confirmation mail for ${activeOrder.orderNo}.`, 'success');
      }
    } catch {
      if (onNotify) {
        onNotify('Unable to copy confirmation mail automatically.', 'error');
      }
    }
  };

  return (
    <div className="page-content">
      <section
        className="despatch-toolbar-card"
        aria-label="Order Confirmation Mail Generator"
      >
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
                onClick={() => handleQuickSelect(ord)}
              >
                {ord.shortOrderNo}
              </button>
            ))}
          </div>
          <h2 className="invoice-toolbar-heading">
            Order Confirmation Mail Generator
          </h2>
        </div>

        <form className="confirm-controls-body" onSubmit={handleSendMail}>
          <label className="invoice-order-label" htmlFor="confirm-order-no">
            Enter Order No:
          </label>
          <input
            id="confirm-order-no"
            type="text"
            className="invoice-order-input"
            value={orderQuery}
            onChange={(e) => setOrderQuery(e.target.value)}
            placeholder="e.g., 191246"
          />
          <button type="submit" className="btn invoice-action-btn is-primary">
            Send Mail
          </button>
          <button
            type="button"
            className="btn invoice-action-btn"
            onClick={handleSelectAll}
          >
            SelectAll
          </button>
        </form>
      </section>

      {!activeOrder ? (
        <section className="panel-card" aria-label="No Confirmation Order Loaded">
          <div className="panel-card-body">
            <div className="empty-state">
              <p className="empty-state-title">No Order Loaded</p>
              <p>Enter a valid Order No (e.g., 191246) and click Send Mail.</p>
            </div>
          </div>
        </section>
      ) : (
        <article
          ref={mailBodyRef}
          className="confirm-mail-card"
          aria-label={`Order Confirmation Mail ${activeOrder.orderNo}`}
        >
          <div className="confirm-mail-section">
            <p>Dear Customer,</p>
            <p>
              Thank you for visiting our site. This is a confirmation message about
              your recent transaction from our store. Please check the correctness of
              the order information.
            </p>
          </div>

          <div className="confirm-mail-section">
            <p>Note:</p>
            <p>
              Poojas will be performed by our agents in different cities and the
              Prasadam will be sent to our office from where it will be dispatched to
              you. Prasadams will reach you within ten days from the last Pooja date
              in your order.
            </p>
          </div>

          <div className="confirm-mail-section">
            <p>Order No. : {activeOrder.orderNo}</p>
            <p>Order Date : {activeOrder.orderDate}</p>
            <p>eMail Id : {activeOrder.emailId}</p>
          </div>

          <div className="confirm-mail-section">
            <p className="confirm-mail-heading">Shipping Information</p>
            <p className="confirm-mail-dash">--------------------</p>
            <p>Name : {activeOrder.name}</p>
            <p>Address : {activeOrder.address}</p>
            <p>City-Zip : {activeOrder.cityZip}</p>
            <p>State : {activeOrder.state}</p>
            <p>Country : {activeOrder.country}</p>
          </div>

          <div className="confirm-mail-section">
            <p className="confirm-mail-heading">Payment Details</p>
            <p className="confirm-mail-dash">---------------</p>
            <p>Payment Mode : {activeOrder.paymentMode}</p>
            <p>Currency : {activeOrder.currency}</p>
          </div>

          <div className="confirm-mail-section">
            <p className="confirm-mail-heading">Pooja / Archana Details</p>
            <p className="confirm-mail-dash">-----------------------</p>
            {(activeOrder.poojaDetails || []).map((line, idx) => (
              <p key={`pooja-det-${idx}`}>{line}</p>
            ))}
          </div>

          <div className="confirm-mail-section">
            <p className="confirm-mail-heading">Family members details</p>
            <p className="confirm-mail-dash">----------------------</p>
            {(activeOrder.familyMembers || []).map((member, idx) => (
              <p key={`fam-det-${idx}`}>{member}</p>
            ))}
          </div>

          <div className="confirm-mail-section">
            <p className="confirm-mail-equals">
              ================================================
            </p>
            <div className="confirm-mail-amounts">
              <p>
                Invoice Amount : {activeOrder.currency} {activeOrder.invoiceAmount}
              </p>
              <p>
                Shipping Amount : {activeOrder.currency} {activeOrder.shippingAmount}
              </p>
              <p>
                Total Amount : {activeOrder.currency} {activeOrder.totalAmount}
              </p>
            </div>
            <p className="confirm-mail-equals">
              ================================================
            </p>
          </div>

          <div className="confirm-mail-section">
            <p>Shipping Mode : {activeOrder.shippingMode}</p>
            <p>
              You can check your order status from our site by clicking the link below
              or copy and paste the following URL in the address bar of your browser.
            </p>
            <p className="confirm-mail-url">{buildOrderStatusUrl(activeOrder)}</p>
          </div>

          <div className="confirm-mail-signoff">
            <p>Thank You,</p>
            <p>The Management</p>
            <p>www.EPrarthana.com</p>
          </div>
        </article>
      )}
    </div>
  );
}
