
import { useEffect, useState } from "react";
import {
  LayoutDashboard, Users, ShoppingCart, Package, Mail, Bell,
  TrendingUp, IndianRupee, ClipboardList, Search, RefreshCw,
  MapPin, Phone, Calendar, Eye, ChevronDown, ExternalLink,
  CheckCircle, Clock, Truck, XCircle
} from "lucide-react";
import "./App.css";

const API_URL = "http://localhost:5000/api";

const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;

const dateFormat = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      })
    : "-";

const fullName = (person) =>
  `${person?.first_name || ""} ${person?.last_name || ""}`.trim() || "Guest";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [expandedOrder, setExpandedOrder] = useState(null);
  const [expandedCustomer, setExpandedCustomer] = useState(null);
  const [lastUpdated, setLastUpdated] = useState("");

  async function fetchCRMData() {
    try {
      setLoading(true);
      setError("");

      const [customerResponse, orderResponse, productResponse] =
        await Promise.all([
          fetch(`${API_URL}/customers`),
          fetch(`${API_URL}/orders`),
          fetch(`${API_URL}/products`)
        ]);

      if (!customerResponse.ok || !orderResponse.ok || !productResponse.ok) {
        throw new Error("Unable to fetch data. Check that your backend is running.");
      }

      const [customerData, orderData, productData] = await Promise.all([
        customerResponse.json(),
        orderResponse.json(),
        productResponse.json()
      ]);

      if (!customerData.success || !orderData.success || !productData.success) {
        throw new Error("WooCommerce returned an unsuccessful response.");
      }

      setCustomers(customerData.customers || []);
      setOrders(orderData.orders || []);
      setProducts(productData.products || []);
      setLastUpdated(new Date().toLocaleTimeString("en-IN"));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCRMData();
  }, []);

  // Use order billing details when the customer's own billing fields are empty.
  const customerDetails = customers.map((customer) => {
    const customerOrders = orders.filter(
      (order) => Number(order.customer_id) === Number(customer.id)
    );
    const latestOrder = customerOrders[0];
    const billing = customer.billing || {};
    const orderBilling = latestOrder?.billing || {};

    return {
      ...customer,
      displayPhone: billing.phone || orderBilling.phone || "-",
      displayCity: billing.city || orderBilling.city || "-",
      displayAddress: billing.address_1 || orderBilling.address_1 || "-",
      displayPostcode: billing.postcode || orderBilling.postcode || "-",
      displayState: billing.state || orderBilling.state || "-",
      displayCountry: billing.country || orderBilling.country || "-",
      orderCount: customerOrders.length,
      totalSpent: customerOrders.reduce(
        (sum, order) => sum + Number(order.total || 0), 0
      )
    };
  });

  const totalSales = orders.reduce(
    (sum, order) => sum + Number(order.total || 0), 0
  );

  const completedOrders = orders.filter(
    (order) => order.status === "completed"
  ).length;

  const pendingOrders = orders.filter(
    (order) => ["pending", "on-hold"].includes(order.status)
  ).length;

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Customers", icon: Users },
    { name: "Orders", icon: ShoppingCart },
    { name: "Products", icon: Package },
    { name: "Communication", icon: Mail }
  ];

  const stats = [
    {
      title: "Total Customers",
      value: customers.length,
      note: "Registered customers",
      icon: Users,
      color: "purple"
    },
    {
      title: "Total Orders",
      value: orders.length,
      note: "Orders received",
      icon: ShoppingCart,
      color: "blue"
    },
    {
      title: "Total Products",
      value: products.length,
      note: "Products in store",
      icon: Package,
      color: "orange"
    },
    {
      title: "Total Sales",
      value: money(totalSales),
      note: "Value of fetched orders",
      icon: IndianRupee,
      color: "green"
    }
  ];

  const filteredCustomers = customerDetails.filter((customer) =>
    `${fullName(customer)} ${customer.email} ${customer.username}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const filteredOrders = orders.filter((order) =>
    `${order.id} ${fullName(order.billing)} ${order.billing?.email || ""} ${order.status}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const filteredProducts = products.filter((product) =>
    `${product.name} ${product.sku} ${product.categories?.map(c => c.name).join(" ")}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const statusIcon = (status) => {
    if (status === "completed") return <CheckCircle size={15} />;
    if (status === "processing") return <Truck size={15} />;
    if (status === "cancelled" || status === "failed") return <XCircle size={15} />;
    return <Clock size={15} />;
  };

  const statusLabel = (status) =>
    (status || "unknown").replaceAll("-", " ");

  const billingAddress = (billing = {}) =>
    [
      billing.address_1,
      billing.address_2,
      billing.city,
      billing.state,
      billing.postcode,
      billing.country
    ].filter(Boolean).join(", ") || "-";

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><ShoppingCart size={23} /></div>
          <h2>WooCRM</h2>
        </div>

        <p className="sidebar-label">WORKSPACE</p>

        <nav>
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                className={`menu-item ${activePage === item.name ? "active" : ""}`}
                onClick={() => {
                  setActivePage(item.name);
                  setSearch("");
                }}
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-bottom-icon"><ClipboardList size={19} /></div>
          <div>
            <strong>WooCommerce CRM</strong>
            <small>Store management system</small>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>{activePage}</h1>
            <p>Manage your WooCommerce store from one place.</p>
          </div>

          <div className="topbar-right">
            <button
              className="refresh-button"
              onClick={fetchCRMData}
              title="Refresh store data"
            >
              <RefreshCw size={17} /> Refresh
            </button>
            <button className="icon-button" aria-label="Notifications">
              <Bell size={20} />
            </button>
            <div className="profile">
              <div className="avatar">A</div>
              <span>Admin</span>
            </div>
          </div>
        </header>

        {loading ? (
          <section className="content-card loading-card">
            <RefreshCw className="spin" size={30} />
            <h2>Loading your CRM...</h2>
            <p>Connecting to your WooCommerce store.</p>
          </section>
        ) : error ? (
          <section className="content-card error-card">
            <h2>Connection Error</h2>
            <p>{error}</p>
            <button className="primary-button" onClick={fetchCRMData}>
              Try Again
            </button>
          </section>
        ) : (
          <>
            {activePage === "Dashboard" && (
              <>
                <section className="hero-banner">
                  <div>
                    <span className="hero-tag">STORE OVERVIEW</span>
                    <h2>Welcome back, Admin! 👋</h2>
                    <p>Your WooCommerce store is connected. Here's what's happening today.</p>
                    <span className="updated-text">Last updated: {lastUpdated}</span>
                  </div>
                  <div className="hero-art">
                    <ShoppingCart size={75} strokeWidth={1.3} />
                    <TrendingUp size={35} />
                  </div>
                </section>

                <section className="stats-grid">
                  {stats.map((stat) => {
                    const Icon = stat.icon;
                    return (
                      <div className="stat-card" key={stat.title}>
                        <div className={`stat-icon ${stat.color}`}>
                          <Icon size={23} />
                        </div>
                        <p>{stat.title}</p>
                        <h2>{stat.value}</h2>
                        <small>{stat.note}</small>
                      </div>
                    );
                  })}
                </section>

                <section className="dashboard-grid">
                  <div className="content-card">
                    <div className="card-heading">
                      <div>
                        <h2>Order Summary</h2>
                        <p>Current order status overview</p>
                      </div>
                      <ShoppingCart size={21} />
                    </div>
                    <div className="summary-row">
                      <span><CheckCircle size={17} /> Completed</span>
                      <strong>{completedOrders}</strong>
                    </div>
                    <div className="summary-row">
                      <span><Clock size={17} /> Pending / On hold</span>
                      <strong>{pendingOrders}</strong>
                    </div>
                    <div className="summary-row">
                      <span><Truck size={17} /> Processing</span>
                      <strong>{orders.filter(o => o.status === "processing").length}</strong>
                    </div>
                    <div className="summary-row">
                      <span><XCircle size={17} /> Cancelled / Failed</span>
                      <strong>{orders.filter(o => ["cancelled", "failed"].includes(o.status)).length}</strong>
                    </div>
                  </div>

                  <div className="content-card">
                    <div className="card-heading">
                      <div>
                        <h2>Store Highlights</h2>
                        <p>Your current store activity</p>
                      </div>
                      <TrendingUp size={21} />
                    </div>
                    <div className="highlight-box">
                      <span>Total items sold</span>
                      <strong>{products.reduce((sum, p) => sum + Number(p.total_sales || 0), 0)}</strong>
                    </div>
                    <div className="highlight-box">
                      <span>Customers with orders</span>
                      <strong>{customerDetails.filter(c => c.orderCount > 0).length}</strong>
                    </div>
                    <div className="highlight-box">
                      <span>Average order value</span>
                      <strong>{money(orders.length ? totalSales / orders.length : 0)}</strong>
                    </div>
                  </div>
                </section>

                <section className="content-card">
                  <div className="card-heading">
                    <div>
                      <h2>Recent Orders</h2>
                      <p>Latest orders from your WooCommerce store</p>
                    </div>
                    <button className="text-button" onClick={() => setActivePage("Orders")}>
                      View all
                    </button>
                  </div>
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          <th>Order</th>
                          <th>Customer</th>
                          <th>Date</th>
                          <th>Total</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.slice(0, 5).map(order => (
                          <tr key={order.id}>
                            <td>#{order.number || order.id}</td>
                            <td>{fullName(order.billing)}</td>
                            <td>{dateFormat(order.date_created)}</td>
                            <td>{money(order.total)}</td>
                            <td>
                              <span className={`status status-${order.status}`}>
                                {statusIcon(order.status)} {statusLabel(order.status)}
                              </span>
                            </td>
                          </tr>
                        ))}
                        {orders.length === 0 && (
                          <tr><td colSpan="5">No orders found.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>
              </>
            )}

            {activePage === "Customers" && (
              <section className="content-card">
                <div className="section-heading">
                  <div>
                    <h2>Customer Management</h2>
                    <p>View customer profiles and their contact information.</p>
                  </div>
                  <span className="count-pill">{customers.length} Customers</span>
                </div>

                <div className="toolbar">
                  <div className="search-box">
                    <Search size={18} />
                    <input
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                      placeholder="Search name, email or username..."
                    />
                  </div>
                </div>

                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Customer</th>
                        <th>Email</th>
                        <th>Phone</th>
                        <th>City</th>
                        <th>Orders</th>
                        <th>Joined</th>
                        <th>Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCustomers.map(customer => (
                        <>
                          <tr key={customer.id}>
                            <td>
                              <div className="customer-cell">
                                <div className="mini-avatar">
                                  {fullName(customer).charAt(0)}
                                </div>
                                <div>
                                  <strong>{fullName(customer)}</strong>
                                  <small>@{customer.username || "customer"}</small>
                                </div>
                              </div>
                            </td>
                            <td>{customer.email || "-"}</td>
                            <td>{customer.displayPhone}</td>
                            <td>{customer.displayCity}</td>
                            <td>{customer.orderCount}</td>
                            <td>{dateFormat(customer.date_created)}</td>
                            <td>
                              <button
                                className="details-button"
                                onClick={() => setExpandedCustomer(
                                  expandedCustomer === customer.id ? null : customer.id
                                )}
                              >
                                <Eye size={15} /> View
                              </button>
                            </td>
                          </tr>
                          {expandedCustomer === customer.id && (
                            <tr key={`${customer.id}-details`}>
                              <td colSpan="7">
                                <div className="details-panel">
                                  <h3>Customer Details — {fullName(customer)}</h3>
                                  <div className="details-grid">
                                    <p><strong>Customer ID:</strong> {customer.id}</p>
                                    <p><strong>Username:</strong> {customer.username || "-"}</p>
                                    <p><strong>Email:</strong> {customer.email || "-"}</p>
                                    <p><strong>Phone:</strong> {customer.displayPhone}</p>
                                    <p><strong>Address:</strong> {customer.displayAddress}</p>
                                    <p><strong>City:</strong> {customer.displayCity}</p>
                                    <p><strong>State:</strong> {customer.displayState}</p>
                                    <p><strong>Postcode:</strong> {customer.displayPostcode}</p>
                                    <p><strong>Country:</strong> {customer.displayCountry}</p>
                                    <p><strong>Role:</strong> {customer.role || "-"}</p>
                                    <p><strong>Paying customer:</strong> {customer.is_paying_customer ? "Yes" : "No"}</p>
                                    <p><strong>Total orders:</strong> {customer.orderCount}</p>
                                    <p><strong>Total order value:</strong> {money(customer.totalSpent)}</p>
                                    <p><strong>Registered:</strong> {dateFormat(customer.date_created)}</p>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </>
                      ))}
                      {filteredCustomers.length === 0 && (
                        <tr><td colSpan="7">No customers found.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {activePage === "Orders" && (
              <section className="content-card">
                <div className="section-heading">
                  <div>
                    <h2>Order Tracking</h2>
                    <p>Review purchases, customer information and payment totals.</p>
                  </div>
                  <span className="count-pill">{orders.length} Orders</span>
                </div>

                <div className="toolbar">
                  <div className="search-box">
                    <Search size={18} />
                    <input
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                      placeholder="Search order ID, customer or status..."
                    />
                  </div>
                </div>

                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Order</th>
                        <th>Customer</th>
                        <th>Date</th>
                        <th>Items</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredOrders.map(order => (
                        <>
                          <tr key={order.id}>
                            <td><strong>#{order.number || order.id}</strong></td>
                            <td>
                              <strong>{fullName(order.billing)}</strong>
                              <small className="table-subtext">{order.billing?.email || "-"}</small>
                            </td>
                            <td>{dateFormat(order.date_created)}</td>
                            <td>{order.line_items?.length || 0} product(s)</td>
                            <td><strong>{money(order.total)}</strong></td>
                            <td>
                              <span className={`status status-${order.status}`}>
                                {statusIcon(order.status)} {statusLabel(order.status)}
                              </span>
                            </td>
                            <td>
                              <button
                                className="details-button"
                                onClick={() => setExpandedOrder(
                                  expandedOrder === order.id ? null : order.id
                                )}
                              >
                                <Eye size={15} /> View
                              </button>
                            </td>
                          </tr>
                          {expandedOrder === order.id && (
                            <tr key={`${order.id}-details`}>
                              <td colSpan="7">
                                <div className="details-panel">
                                  <h3>Order #{order.number || order.id} Details</h3>
                                  <div className="details-grid">
                                    <p><strong>Customer:</strong> {fullName(order.billing)}</p>
                                    <p><strong>Customer ID:</strong> {order.customer_id || "Guest"}</p>
                                    <p><strong>Email:</strong> {order.billing?.email || "-"}</p>
                                    <p><strong>Phone:</strong> {order.billing?.phone || "-"}</p>
                                    <p><strong>Billing address:</strong> {billingAddress(order.billing)}</p>
                                    <p><strong>Payment method:</strong> {order.payment_method_title || order.payment_method || "Not specified"}</p>
                                    <p><strong>Currency:</strong> {order.currency || "INR"}</p>
                                    <p><strong>Created via:</strong> {order.created_via || "-"}</p>
                                    <p><strong>Created:</strong> {dateFormat(order.date_created)}</p>
                                    <p><strong>Paid date:</strong> {dateFormat(order.date_paid)}</p>
                                    <p><strong>Completed date:</strong> {dateFormat(order.date_completed)}</p>
                                    <p><strong>Transaction ID:</strong> {order.transaction_id || "-"}</p>
                                    <p><strong>Customer note:</strong> {order.customer_note || "-"}</p>
                                  </div>

                                  <h4>Products in this order</h4>
                                  <div className="table-wrapper">
                                    <table>
                                      <thead>
                                        <tr>
                                          <th>Product</th>
                                          <th>Product ID</th>
                                          <th>Quantity</th>
                                          <th>Unit Price</th>
                                          <th>Subtotal</th>
                                          <th>Total</th>
                                        </tr>
                                      </thead>
                                      <tbody>
                                        {(order.line_items || []).map(item => (
                                          <tr key={item.id}>
                                            <td>{item.name}</td>
                                            <td>{item.product_id}</td>
                                            <td>{item.quantity}</td>
                                            <td>{money(item.price)}</td>
                                            <td>{money(item.subtotal)}</td>
                                            <td>{money(item.total)}</td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>

                                  <div className="order-totals">
                                    <p>Subtotal <strong>{money(order.line_items?.reduce((s, item) => s + Number(item.subtotal || 0), 0))}</strong></p>
                                    <p>Discount <strong>{money(order.discount_total)}</strong></p>
                                    <p>Shipping <strong>{money(order.shipping_total)}</strong></p>
                                    <p>Tax <strong>{money(Number(order.total_tax || 0))}</strong></p>
                                    <p className="grand-total">Order Total <strong>{money(order.total)}</strong></p>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </>
                      ))}
                      {filteredOrders.length === 0 && (
                        <tr><td colSpan="7">No orders found.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {activePage === "Products" && (
              <section className="content-card">
                <div className="section-heading">
                  <div>
                    <h2>Product Management</h2>
                    <p>View product details, prices, categories and stock information.</p>
                  </div>
                  <span className="count-pill">{products.length} Products</span>
                </div>

                <div className="toolbar">
                  <div className="search-box">
                    <Search size={18} />
                    <input
                      value={search}
                      onChange={e => setSearch(e.target.value)}
                      placeholder="Search product or category..."
                    />
                  </div>
                </div>

                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>SKU</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Units Sold</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredProducts.map(product => (
                        <tr key={product.id}>
                          <td>
                            <strong>{product.name}</strong>
                            <small className="table-subtext">ID: {product.id}</small>
                          </td>
                          <td>{product.sku || "-"}</td>
                          <td>{product.categories?.map(c => c.name).join(", ") || "-"}</td>
                          <td>
                            <strong>{money(product.price)}</strong>
                            {product.sale_price && (
                              <small className="table-subtext">
                                Regular: {money(product.regular_price)}
                              </small>
                            )}
                          </td>
                          <td>
                            <span className={`status ${product.stock_status === "instock" ? "status-completed" : "status-cancelled"}`}>
                              {product.stock_status || "Unknown"}
                            </span>
                            {product.manage_stock && (
                              <small className="table-subtext">
                                Quantity: {product.stock_quantity ?? 0}
                              </small>
                            )}
                          </td>
                          <td>{product.total_sales ?? 0}</td>
                          <td>{product.status || "-"}</td>
                        </tr>
                      ))}
                      {filteredProducts.length === 0 && (
                        <tr><td colSpan="7">No products found.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="product-extra-grid">
                  {filteredProducts.map(product => (
                    <div className="product-extra" key={`${product.id}-extra`}>
                      <h3>{product.name}</h3>
                      <p>{product.short_description?.replace(/<[^>]*>/g, "").trim() ||
                        product.description?.replace(/<[^>]*>/g, "").trim() ||
                        "No description available."}</p>
                      <div className="product-extra-info">
                        <span>Type: {product.type || "-"}</span>
                        <span>Reviews: {product.rating_count ?? 0}</span>
                        <span>Rating: {product.average_rating || "0.00"}</span>
                      </div>
                      <a href={product.permalink} target="_blank" rel="noreferrer">
                        View in store <ExternalLink size={14} />
                      </a>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {activePage === "Communication" && (
              <section className="content-card">
                <div className="section-heading">
                  <div>
                    <h2>Communication Workflows</h2>
                    <p>Customer contact information for your communication activities.</p>
                  </div>
                </div>
                <div className="communication-banner">
                  <Mail size={35} />
                  <div>
                    <h3>Customer communication</h3>
                    <p>
                      Your customer contact list is available below. Email sending
                      can be connected as the next project feature.
                    </p>
                  </div>
                </div>
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr><th>Customer</th><th>Email</th><th>Phone</th><th>Orders</th></tr>
                    </thead>
                    <tbody>
                      {customerDetails.map(customer => (
                        <tr key={customer.id}>
                          <td>{fullName(customer)}</td>
                          <td>{customer.email || "-"}</td>
                          <td>{customer.displayPhone}</td>
                          <td>{customer.orderCount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}

export default App;
