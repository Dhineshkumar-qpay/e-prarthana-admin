import { useState } from 'react';
import appLogo from '../assets/eprarthana-logo.png';
import {
  BellIcon,
  CalendarIcon,
  CategoryIcon,
  ChevronDownIcon,
  ClipboardCheckIcon,
  DashboardIcon,
  EditIcon,
  FestivalIcon,
  FreebiesIcon,
  InvoiceIcon,
  LockIcon,
  LogoutIcon,
  MessageIcon,
  PaymentIcon,
  PoojaIcon,
  ReportIcon,
  SettingsIcon,
  ShoppingIcon,
  StarIcon,
  TempleIcon,
  ToolsIcon,
  TruckIcon,
  UploadIcon,
} from './Icons';

export function Sidebar({
  activeMenu,
  onSelectMenu,
  categoryCount,
  subCategoryCount,
  poojaPackageCount,
  specificPoojaCount,
  starRaasiPoojaCount,
  monthlyPoojaCount,
  assignPoojaTempleCount,
  dailyPoojaCount,
  fastingDayCount,
  raasiCount,
  templeCount,
  eventCount,
  orderCount,
  contactCount,
  solarLampCount,
  famousTempleCount,
  festivalCount,
  isOpen,
  onClose,
}) {
  const isCategoryGroupActive =
    activeMenu === 'pooja-categories' || activeMenu === 'pooja-subcategories';
  const isPoojaGroupActive =
    activeMenu === 'pooja-packages' ||
    activeMenu === 'specific-poojas' ||
    activeMenu === 'star-raasi-poojas' ||
    activeMenu === 'monthly-poojas' ||
    activeMenu === 'assign-pooja-temples' ||
    activeMenu === 'daily-poojas' ||
    activeMenu === 'fasting-days';
  const isFreebiesGroupActive = [
    'freebies-all-gods',
    'freebies-downloads',
    'freebies-egreeting',
    'freebies-image-gallery',
    'freebies-festivals',
  ].includes(activeMenu);
  const isShoppingGroupActive =
    activeMenu === 'shopping-solar-lamps' ||
    activeMenu === 'shopping-famous-temples';
  const isReportsGroupActive =
    activeMenu === 'admin-approved-orders-by-date-range' ||
    activeMenu === 'admin-order-status-custom-order-nos';
  const isToolsGroupActive =
    activeMenu === 'admin-shipping-address-labels' ||
    activeMenu === 'admin-despatch-mail' ||
    activeMenu === 'admin-order-confirmation-mail';

  const [categoryMenuOpen, setCategoryMenuOpen] = useState(false);
  const [poojaMenuOpen, setPoojaMenuOpen] = useState(false);
  const [freebiesMenuOpen, setFreebiesMenuOpen] = useState(false);
  const [shoppingMenuOpen, setShoppingMenuOpen] = useState(false);
  const [reportsMenuOpen, setReportsMenuOpen] = useState(true);
  const [toolsMenuOpen, setToolsMenuOpen] = useState(true);

  const handleSelect = (menuId) => {
    onSelectMenu(menuId);
    onClose();
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'is-open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`admin-sidebar ${isOpen ? 'is-open' : ''}`} aria-label="Admin Navigation">
        <div className="sidebar-brand">
          <div className="brand-logo-card">
            <img
              src={appLogo}
              alt="EPrarthana.com - The Divine Link"
              className="brand-logo-img"
            />
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section-heading">Main Navigation</div>

          <button
            type="button"
            className={`sidebar-nav-item ${activeMenu === 'dashboard' ? 'is-active' : ''}`}
            onClick={() => handleSelect('dashboard')}
          >
            <span className="sidebar-nav-left">
              <span className="sidebar-icon-box">
                <DashboardIcon className="sidebar-nav-icon" />
              </span>
              <span>Dashboard</span>
            </span>
          </button>

          <div className="sidebar-menu-group">
            <button
              type="button"
              className={`sidebar-nav-item ${isCategoryGroupActive ? 'is-parent-active' : ''}`}
              onClick={() => setCategoryMenuOpen((prev) => !prev)}
              aria-expanded={categoryMenuOpen}
            >
              <span className="sidebar-nav-left">
                <span className="sidebar-icon-box">
                  <CategoryIcon className="sidebar-nav-icon" />
                </span>
                <span>Pooja</span>
              </span>
              <ChevronDownIcon
                className={`sidebar-chevron ${categoryMenuOpen ? 'is-open' : ''}`}
              />
            </button>

            {categoryMenuOpen && (
              <div className="sidebar-submenu" role="group" aria-label="Pooja Categories Submenu">
                <button
                  type="button"
                  className={`sidebar-subitem ${activeMenu === 'pooja-categories' ? 'is-active' : ''
                    }`}
                  onClick={() => handleSelect('pooja-categories')}
                >
                  <span className="sidebar-subitem-left">
                    <span className="sidebar-sub-dot" aria-hidden="true" />
                    <span>Main Category</span>
                  </span>
                  <span className="sidebar-nav-count">{categoryCount}</span>
                </button>

                <button
                  type="button"
                  className={`sidebar-subitem ${activeMenu === 'pooja-subcategories' ? 'is-active' : ''
                    }`}
                  onClick={() => handleSelect('pooja-subcategories')}
                >
                  <span className="sidebar-subitem-left">
                    <span className="sidebar-sub-dot" aria-hidden="true" />
                    <span>Sub Category</span>
                  </span>
                  <span className="sidebar-nav-count">{subCategoryCount}</span>
                </button>
              </div>
            )}
          </div>

          <div className="sidebar-menu-group">
            <button
              type="button"
              className={`sidebar-nav-item ${isPoojaGroupActive ? 'is-parent-active' : ''}`}
              onClick={() => setPoojaMenuOpen((prev) => !prev)}
              aria-expanded={poojaMenuOpen}
            >
              <span className="sidebar-nav-left">
                <span className="sidebar-icon-box">
                  <PoojaIcon className="sidebar-nav-icon" />
                </span>
                <span>Poojas</span>
              </span>
              <ChevronDownIcon
                className={`sidebar-chevron ${poojaMenuOpen ? 'is-open' : ''}`}
              />
            </button>

            {poojaMenuOpen && (
              <div className="sidebar-submenu" role="group" aria-label="Poojas Submenu">
                <button
                  type="button"
                  className={`sidebar-subitem ${activeMenu === 'pooja-packages' ? 'is-active' : ''
                    }`}
                  onClick={() => handleSelect('pooja-packages')}
                >
                  <span className="sidebar-subitem-left">
                    <span className="sidebar-sub-dot" aria-hidden="true" />
                    <span>Pooja Packages</span>
                  </span>
                  <span className="sidebar-nav-count">{poojaPackageCount}</span>
                </button>

                <button
                  type="button"
                  className={`sidebar-subitem ${activeMenu === 'specific-poojas' ? 'is-active' : ''
                    }`}
                  onClick={() => handleSelect('specific-poojas')}
                >
                  <span className="sidebar-subitem-left">
                    <span className="sidebar-sub-dot" aria-hidden="true" />
                    <span>Specific Poojas</span>
                  </span>
                  <span className="sidebar-nav-count">{specificPoojaCount}</span>
                </button>

                <button
                  type="button"
                  className={`sidebar-subitem ${activeMenu === 'star-raasi-poojas' ? 'is-active' : ''
                    }`}
                  onClick={() => handleSelect('star-raasi-poojas')}
                >
                  <span className="sidebar-subitem-left">
                    <span className="sidebar-sub-dot" aria-hidden="true" />
                    <span>Star/Raasi Pooja</span>
                  </span>
                  <span className="sidebar-nav-count">{starRaasiPoojaCount}</span>
                </button>

                <button
                  type="button"
                  className={`sidebar-subitem ${activeMenu === 'monthly-poojas' ? 'is-active' : ''
                    }`}
                  onClick={() => handleSelect('monthly-poojas')}
                >
                  <span className="sidebar-subitem-left">
                    <span className="sidebar-sub-dot" aria-hidden="true" />
                    <span>Monthly Pooja</span>
                  </span>
                  <span className="sidebar-nav-count">{monthlyPoojaCount}</span>
                </button>

                <button
                  type="button"
                  className={`sidebar-subitem ${activeMenu === 'assign-pooja-temples' ? 'is-active' : ''
                    }`}
                  onClick={() => handleSelect('assign-pooja-temples')}
                >
                  <span className="sidebar-subitem-left">
                    <span className="sidebar-sub-dot" aria-hidden="true" />
                    <span>Assign Pooja Temple</span>
                  </span>
                  <span className="sidebar-nav-count">{assignPoojaTempleCount}</span>
                </button>

                <button
                  type="button"
                  className={`sidebar-subitem ${activeMenu === 'daily-poojas' ? 'is-active' : ''
                    }`}
                  onClick={() => handleSelect('daily-poojas')}
                >
                  <span className="sidebar-subitem-left">
                    <span className="sidebar-sub-dot" aria-hidden="true" />
                    <span>Daily Pooja List</span>
                  </span>
                  <span className="sidebar-nav-count">{dailyPoojaCount}</span>
                </button>

                <button
                  type="button"
                  className={`sidebar-subitem ${activeMenu === 'fasting-days' ? 'is-active' : ''
                    }`}
                  onClick={() => handleSelect('fasting-days')}
                >
                  <span className="sidebar-subitem-left">
                    <span className="sidebar-sub-dot" aria-hidden="true" />
                    <span>Fasting Days</span>
                  </span>
                  <span className="sidebar-nav-count">{fastingDayCount}</span>
                </button>
              </div>
            )}
          </div>



          <div className="sidebar-menu-group">
            <button
              type="button"
              className={`sidebar-nav-item ${isFreebiesGroupActive ? 'is-parent-active' : ''
                }`}
              onClick={() => setFreebiesMenuOpen((prev) => !prev)}
              aria-expanded={freebiesMenuOpen}
            >
              <span className="sidebar-nav-left">
                <span className="sidebar-icon-box">
                  <FreebiesIcon className="sidebar-nav-icon" />
                </span>
                <span>Freebies</span>
              </span>
              <ChevronDownIcon
                className={`sidebar-chevron ${freebiesMenuOpen ? 'is-open' : ''}`}
              />
            </button>

            {freebiesMenuOpen && (
              <div className="sidebar-submenu" role="group" aria-label="Freebies Submenu">
                {[
                  ['freebies-all-gods', 'All Gods'],
                  ['freebies-downloads', 'Downloads'],
                  ['freebies-egreeting', 'eGreeting'],
                  ['freebies-image-gallery', 'Image Gallery'],
                  ['freebies-festivals', 'Festivals'],
                ].map(([menuId, label]) => (
                  <button
                    key={menuId}
                    type="button"
                    className={`sidebar-subitem ${activeMenu === menuId ? 'is-active' : ''
                      }`}
                    onClick={() => handleSelect(menuId)}
                  >
                    <span className="sidebar-subitem-left">
                      <span className="sidebar-sub-dot" aria-hidden="true" />
                      <span>{label}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="sidebar-menu-group">
            <button
              type="button"
              className={`sidebar-nav-item ${isShoppingGroupActive ? 'is-parent-active' : ''}`}
              onClick={() => setShoppingMenuOpen((prev) => !prev)}
              aria-expanded={shoppingMenuOpen}
            >
              <span className="sidebar-nav-left">
                <span className="sidebar-icon-box">
                  <ShoppingIcon className="sidebar-nav-icon" />
                </span>
                <span>Shopping</span>
              </span>
              <ChevronDownIcon
                className={`sidebar-chevron ${shoppingMenuOpen ? 'is-open' : ''}`}
              />
            </button>

            {shoppingMenuOpen && (
              <div className="sidebar-submenu" role="group" aria-label="Shopping Submenu">
                <button
                  type="button"
                  className={`sidebar-subitem ${activeMenu === 'shopping-solar-lamps' ? 'is-active' : ''
                    }`}
                  onClick={() => handleSelect('shopping-solar-lamps')}
                >
                  <span className="sidebar-subitem-left">
                    <span className="sidebar-sub-dot" aria-hidden="true" />
                    <span>Solar Lamps</span>
                  </span>
                  <span className="sidebar-nav-count">{solarLampCount}</span>
                </button>

                <button
                  type="button"
                  className={`sidebar-subitem ${activeMenu === 'shopping-famous-temples' ? 'is-active' : ''
                    }`}
                  onClick={() => handleSelect('shopping-famous-temples')}
                >
                  <span className="sidebar-subitem-left">
                    <span className="sidebar-sub-dot" aria-hidden="true" />
                    <span>Famous Temples</span>
                  </span>
                  <span className="sidebar-nav-count">{famousTempleCount}</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            className={`sidebar-nav-item ${activeMenu === 'raasi' ? 'is-active' : ''}`}
            onClick={() => handleSelect('raasi')}
          >
            <span className="sidebar-nav-left">
              <span className="sidebar-icon-box">
                <StarIcon className="sidebar-nav-icon" />
              </span>
              <span>Raasi</span>
            </span>
            <span className="sidebar-nav-count">{raasiCount}</span>
          </button>

          <button
            type="button"
            className={`sidebar-nav-item ${activeMenu === 'temples' ? 'is-active' : ''}`}
            onClick={() => handleSelect('temples')}
          >
            <span className="sidebar-nav-left">
              <span className="sidebar-icon-box">
                <TempleIcon className="sidebar-nav-icon" />
              </span>
              <span>Temples</span>
            </span>
            <span className="sidebar-nav-count">{templeCount}</span>
          </button>

          <button
            type="button"
            className={`sidebar-nav-item ${activeMenu === 'events' ? 'is-active' : ''}`}
            onClick={() => handleSelect('events')}
          >
            <span className="sidebar-nav-left">
              <span className="sidebar-icon-box">
                <CalendarIcon className="sidebar-nav-icon" />
              </span>
              <span>Events</span>
            </span>
            <span className="sidebar-nav-count">{eventCount}</span>
          </button>

          <button
            type="button"
            className={`sidebar-nav-item ${activeMenu === 'orders' ? 'is-active' : ''}`}
            onClick={() => handleSelect('orders')}
          >
            <span className="sidebar-nav-left">
              <span className="sidebar-icon-box">
                <ClipboardCheckIcon className="sidebar-nav-icon" />
              </span>
              <span>Orders</span>
            </span>
            <span className="sidebar-nav-count">{orderCount}</span>
          </button>



          <button
            type="button"
            className={`sidebar-nav-item ${activeMenu === 'support-payment-options' ? 'is-active' : ''
              }`}
            onClick={() => handleSelect('support-payment-options')}
          >
            <span className="sidebar-nav-left">
              <span className="sidebar-icon-box">
                <PaymentIcon className="sidebar-nav-icon" />
              </span>
              <span>Support Payment Options</span>
            </span>
          </button>

          <button
            type="button"
            className={`sidebar-nav-item ${activeMenu === 'contact-us' ? 'is-active' : ''}`}
            onClick={() => handleSelect('contact-us')}
          >
            <span className="sidebar-nav-left">
              <span className="sidebar-icon-box">
                <MessageIcon className="sidebar-nav-icon" />
              </span>
              <span>Contact Us</span>
            </span>
            <span className="sidebar-nav-count">{contactCount}</span>
          </button>

          <button
            type="button"
            className={`sidebar-nav-item ${activeMenu === 'settings' ? 'is-active' : ''}`}
            onClick={() => handleSelect('settings')}
          >
            <span className="sidebar-nav-left">
              <span className="sidebar-icon-box">
                <SettingsIcon className="sidebar-nav-icon" />
              </span>
              <span>Settings</span>
            </span>
          </button>

          <div className="sidebar-section-heading is-section-divider">Admin Menu</div>

          {[
            ['admin-order-report', 'Order Report', ReportIcon],
            ['admin-invoice-document', 'Invoice Document', InvoiceIcon],
            ['admin-update-way-bill', 'Update Way Bill', TruckIcon],
            ['admin-alert-mail', 'Alert Mail', BellIcon],
            ['admin-waybill-bulk-upload', 'Waybill Bulk Upload', UploadIcon],
            ['admin-edit-compliments', 'Edit Compliments', EditIcon],
            ['admin-change-password', 'Change Password', LockIcon],
            ['admin-app-order-status', 'App Order Status', ClipboardCheckIcon],
          ].map(([menuId, label, IconComponent]) => (
            <button
              key={menuId}
              type="button"
              className={`sidebar-nav-item ${activeMenu === menuId ? 'is-active' : ''}`}
              onClick={() => handleSelect(menuId)}
            >
              <span className="sidebar-nav-left">
                <span className="sidebar-icon-box">
                  <IconComponent className="sidebar-nav-icon" />
                </span>
                <span>{label}</span>
              </span>
            </button>
          ))}

          <div className="sidebar-menu-group">
            <button
              type="button"
              className={`sidebar-nav-item ${isReportsGroupActive ? 'is-parent-active' : ''}`}
              onClick={() => setReportsMenuOpen((prev) => !prev)}
              aria-expanded={reportsMenuOpen}
            >
              <span className="sidebar-nav-left">
                <span className="sidebar-icon-box">
                  <ReportIcon className="sidebar-nav-icon" />
                </span>
                <span>Reports</span>
              </span>
              <ChevronDownIcon
                className={`sidebar-chevron ${reportsMenuOpen ? 'is-open' : ''}`}
              />
            </button>

            {reportsMenuOpen && (
              <div className="sidebar-submenu" role="group" aria-label="Reports Submenu">
                {[
                  ['admin-approved-orders-by-date-range', 'Approved Orders by Date Range'],
                  ['admin-order-status-custom-order-nos', 'Order Status for Custom Order Nos'],
                ].map(([menuId, label]) => (
                  <button
                    key={menuId}
                    type="button"
                    className={`sidebar-subitem ${activeMenu === menuId ? 'is-active' : ''}`}
                    onClick={() => handleSelect(menuId)}
                  >
                    <span className="sidebar-subitem-left">
                      <span className="sidebar-sub-dot" aria-hidden="true" />
                      <span>{label}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="sidebar-menu-group">
            <button
              type="button"
              className={`sidebar-nav-item ${isToolsGroupActive ? 'is-parent-active' : ''}`}
              onClick={() => setToolsMenuOpen((prev) => !prev)}
              aria-expanded={toolsMenuOpen}
            >
              <span className="sidebar-nav-left">
                <span className="sidebar-icon-box">
                  <ToolsIcon className="sidebar-nav-icon" />
                </span>
                <span>Tools</span>
              </span>
              <ChevronDownIcon
                className={`sidebar-chevron ${toolsMenuOpen ? 'is-open' : ''}`}
              />
            </button>

            {toolsMenuOpen && (
              <div className="sidebar-submenu" role="group" aria-label="Tools Submenu">
                {[
                  ['admin-shipping-address-labels', 'Shipping Address Labels'],
                  ['admin-despatch-mail', 'Despatch Mail'],
                  ['admin-order-confirmation-mail', 'Order Confirmation Mail'],
                ].map(([menuId, label]) => (
                  <button
                    key={menuId}
                    type="button"
                    className={`sidebar-subitem ${activeMenu === menuId ? 'is-active' : ''}`}
                    onClick={() => handleSelect(menuId)}
                  >
                    <span className="sidebar-subitem-left">
                      <span className="sidebar-sub-dot" aria-hidden="true" />
                      <span>{label}</span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            className={`sidebar-nav-item ${activeMenu === 'admin-log-out' ? 'is-active' : ''}`}
            onClick={() => handleSelect('admin-log-out')}
          >
            <span className="sidebar-nav-left">
              <span className="sidebar-icon-box">
                <LogoutIcon className="sidebar-nav-icon" />
              </span>
              <span>Log Out</span>
            </span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <span className="sidebar-footer-title">
            <span className="sidebar-live-dot" aria-hidden="true" />
            <span>EPrarthana Admin Portal</span>
          </span>
          <span className="sidebar-footer-sub">The Divine Link &bull; Management</span>
        </div>
      </aside>
    </>
  );
}
