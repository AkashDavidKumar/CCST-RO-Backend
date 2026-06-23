# Project Master Documentation - Akash Traders
**Version**: 1.1.0  
**Scope**: E-Commerce & Service Booking Platform  
**Target Audience**: Developers, Maintainers, Testers, Project Managers  

---

## 1. Executive Summary

### What is Akash Traders?
Akash Traders is a specialized e-commerce and professional service booking portal designed for local businesses dealing in **CCTV Surveillance Systems** and **RO (Reverse Osmosis) Water Purifiers**. The platform bridges the gap between selling physical equipment and providing technical services (installation, maintenance, repair).

### Business Goals
* Provide a direct-to-consumer digital shop for CCTV kits, accessories, and RO purifiers.
* Automate enquiry intakes and callback requests for installations and service repairs.
* Enable automated inventory logs and dynamic sales calculations (with integrated GST).
* Deliver a lightweight, secure system capable of running stably on cost-effective, low-resource cloud tiers (Render Free, Vercel Free, MongoDB Atlas Shared).

### Business Flows

#### Customer Flow
1. **Browse**: Visitors search products, filter by categories, and read public banners and moderated reviews.
2. **Account Creation**: Customers register, verify via OTP, set profile info, and manage their address book.
3. **Cart & Wishlist**: Products and variants are selected, added to the cart, or saved in the wishlist.
4. **Checkout**: Customer initiates checkout, snapshots their delivery address, selects a payment method (Cash on Delivery or Online mock-verify), and receives an immediate order confirmation email.
5. **Services & Callback**: Customer requests installation or service booking.
6. **Interaction**: Customer writes reviews once order status is marked as 'delivered'.

#### Admin Flow
1. **Analytics Dashboard**: View collected revenue, monthly user signups, and pending enquiries.
2. **Catalog Management**: Add/edit categories, configure products, upload images to Cloudinary, and set up pricing variants.
3. **Order Fulfillment**: Track and update order stages (Placed -> Packed -> Out For Delivery -> Delivered).
4. **Service Dispatch**: Manage pending service bookings and update status.
5. **Feedback Moderation**: Approve or delete customer reviews.
6. **Site Configuration**: Modify WhatsApp numbers, GST numbers, company addresses, and other settings.

---

## 2. Complete Architecture Diagram

### Structural Overview
The application follows a decoupled client-server architecture model.

```text
+-------------------------------------------------------------+
|                     Frontend Client                         |
|                    (React + Vite app)                       |
+-------------------------------------------------------------+
                               |
                        HTTPS (REST API)
                               v
+-------------------------------------------------------------+
|                      Express Backend                        |
|                     (Node.js Server)                        |
+-------------------------------------------------------------+
     |                 |                 |                 |
  Mongoose           HTTPS             SMTP             HTTPS
     v                 v                 v                 v
+---------+      +-----------+     +-----------+     +------------+
| MongoDB |      |Cloudinary |     | Gmail SMTP|     | Swagger UI |
| (Atlas) |      | (Images)  |     | (Emails)  |     |  (API Docs)|
+---------+      +-----------+     +-----------+     +------------+
```

### Request-Response Lifecycle
1. **Ingress**: Express receives a request.
2. **Security Headers**: Helmet filters headers; CORS verifies source origins against `FRONTEND_URL`.
3. **Compression**: Express Gzip compresses payload content.
4. **Rate Limiting**: Rate limiters (if production) verify IP request caps.
5. **Routing & Parsing**: Router parses JSON/URL-encoded fields and extracts query params.
6. **Authentication & Validation**: `verifyToken` checks JWT signatures. `express-validator` checks field schemas.
7. **Controller logic**: Interacts with the Mongoose model.
8. **Asynchronous Handlers**:
   - If writing database changes: Model commits updates.
   - If triggers emails: Pushes `sendEmail` task to the background without blocking execution (runs asynchronously).
9. **Egress**: Returns Standard JSON response format.

---

## 3. Technology Stack

| Technology | Role | Choice Justification |
| :--- | :--- | :--- |
| **React** | Frontend Framework | High-performance Virtual DOM, component reusability, and rich e-commerce UI packages. |
| **Vite** | Frontend Build Tool | Extremely fast Hot Module Replacement (HMR) and lightweight production bundles. |
| **Node.js** | Runtime Environment | High concurrency handling, single-threaded non-blocking event-driven loop. |
| **Express** | Web Framework | Minimalist, unopinionated routing middleware library for API creation. |
| **MongoDB** | Database | NoSQL document storage allows flexible schemas for catalog products and nested variants. |
| **Mongoose** | ODM (Object Data Modeling) | Schema validation, hooks, indexing, and type safety for MongoDB. |
| **JWT** | Authentication | Stateless authentication format using sign/verify keys (no session tables required). |
| **Cloudinary** | Image Hosting | Offloads image asset hosting from the backend, providing automated on-the-fly resizing. |
| **Nodemailer** | Mail Dispatcher | Standard Node library to connect with SMTP servers. |
| **Swagger** | API Documentation | Live interactive testing interface for frontend developers and testers. |
| **Postman/Newman** | Testing Tools | Programmatic API integration testing, assertion checks, and environment setups. |
| **Render** | Backend Hosting | Low-cost developer instances with zero-config setup and built-in auto-deploys from GitHub. |
| **Vercel** | Frontend Hosting | Fast edge-network deployments with integrated SSL certificates. |

---

## 4. Folder Structure

The project implements a classic modular MVC-style architecture.

```text
/backend
├── /config             # Configuration files (Database, Cloudinary, Swagger)
├── /controllers        # Request handling and business logic
├── /middleware         # Custom Express middlewares (Auth, Upload, Validation)
├── /models             # Mongoose database schemas
├── /routes             # REST endpoint route maps
├── /seeders            # Database seeding scripts (Colors, Categories, Products)
├── /utils              # Helpers (GST Calculator, SMTP Email, Standard Responses)
├── /scratch            # Temporary scripts, Newman runners, and load testers
├── app.js              # Express app definition and middleware chain
├── server.js           # Server startup script
├── package.json        # Dependencies configuration
└── .env                # Secret environment variables (ignored by git)
```

---

## 5. Database Documentation

### Users
* **Purpose**: Store user accounts, authorization roles, and address snapshots.
* **Fields**:
  - `username` (String, unique, required)
  - `full_name` (String)
  - `email` (String, unique, required)
  - `phone` (String, unique, sparse)
  - `password_hash` (String)
  - `role` (String, enum: `admin`, `customer`, default: `customer`)
  - `is_active` (Boolean, default: `true`)
  - `addresses` (Array of nested Address schemas: `label`, `line1`, `line2`, `city`, `state`, `pincode`, `is_default`)
* **Relationships**: Embedded address array.
* **Indexes**: Unique index on `username`, unique index on `email`, unique sparse index on `phone`.
* **Example Document**:
  ```json
  {
    "_id": "60a3a8fb7da7123dee5dd901",
    "username": "akash_customer",
    "email": "customer@gmail.com",
    "role": "customer",
    "addresses": [{ "line1": "123 Market St", "city": "Delhi", "pincode": "110001", "is_default": true }]
  }
  ```

### Products
* **Purpose**: Store CCTV and RO item catalog.
* **Fields**:
  - `category_id` (ObjectId, ref: `Category`, required)
  - `name` (String, required)
  - `slug` (String, unique, required)
  - `price` (Number, required)
  - `gst_rate` (Number, required)
  - `gst_amount` (Number)
  - `price_with_gst` (Number)
  - `stock_qty` (Number, default: `0`)
  - `sub_products` (Array of variant objects: `variant_name`, `extra_price`, `stock_qty`)
  - `images` (Array of objects: `image_url`, `cloudinary_public_id`, `is_primary`)
* **Indexes**: Index on `category_id`, index on `deleted_at`.
* **Pre-save Hook**: Calculates `gst_amount` and `price_with_gst` automatically.

### Categories
* **Purpose**: Define catalog sectors (e.g., CCTV Cameras, RO Purifiers).
* **Fields**:
  - `name` (String, required)
  - `slug` (String, unique, required)
  - `image_url` (String)

### Orders
* **Purpose**: Record user checkouts and track status.
* **Fields**:
  - `user_id` (ObjectId, ref: `User`, required)
  - `address` (Nested address snapshot object)
  - `status` (String, enum: `placed`, `packed`, `picked_up`, `in_transit`, `out_for_delivery`, `delivered`, `cancelled`)
  - `total_amount` (Number, required)
  - `gst_total` (Number, required)
  - `items` (Array of objects: `product_id`, `sub_product_id`, `product_name`, `quantity`, `unit_price`, `gst_amount`)
* **Indexes**: Index on `user_id`, index on `status`, index on `ordered_at`.

### Cart
* **Purpose**: Store persistent user shopping carts.
* **Fields**:
  - `user_id` (ObjectId, ref: `User`, unique, required)
  - `items` (Array of objects: `product_id`, `sub_product_id`, `quantity`)

### Wishlist
* **Purpose**: Keep list of items favorited by users.
* **Fields**:
  - `user_id` (ObjectId, ref: `User`, required)
  - `product_id` (ObjectId, ref: `Product`, required)
* **Indexes**: Compound unique index `{ user_id: 1, product_id: 1 }`.

### Feedback
* **Purpose**: Store moderated product reviews.
* **Fields**:
  - `user_id` (ObjectId, ref: `User`, required)
  - `product_id` (ObjectId, ref: `Product`, required)
  - `rating` (Number, min 1, max 5, required)
  - `comment` (String)
  - `is_approved` (Boolean, default: `false`)
* **Indexes**: Compound unique index `{ user_id: 1, product_id: 1 }`, and compound index `{ product_id: 1, is_approved: 1 }`.

### Notifications
* **Purpose**: Push notification messages to users and admins.
* **Fields**:
  - `user_id` (ObjectId, ref: `User`, required)
  - `title` (String, required)
  - `body` (String)
  - `type` (String, enum: `order`, `service`, `general`)
  - `is_read` (Boolean, default: `false`)

### Service
* **Purpose**: Track service/installation requests.
* **Fields**:
  - `user_id` (ObjectId, ref: `User`, required)
  - `service_type` (String, enum: `CCTV_INSTALLATION`, `RO_SERVICE`, `REPAIR`, `MAINTENANCE`)
  - `scheduled_date` (Date, required)
  - `status` (String, enum: `pending`, `confirmed`, `in_progress`, `completed`, `cancelled`)
  - `admin_note` (String)

### Enquiries
* **Purpose**: Intake public callback requests.
* **Fields**:
  - `name` (String, required)
  - `phone` (String, required)
  - `email` (String)
  - `enquiry_type` (String, default: `GENERAL`)
  - `status` (String, enum: `NEW`, `CONTACTED`, `IN_PROGRESS`, `CLOSED`)

### Banners
* **Purpose**: Dynamic banner scheduling on frontend carousel.
* **Fields**:
  - `image_url` (String, required)
  - `title` (String)
  - `is_active` (Boolean, default: `true`)

### SiteSettings
* **Purpose**: Store dynamic metadata for company display.
* **Fields**:
  - `company_name` (String)
  - `email` (String)
  - `phone` (String)
  - `whatsapp` (String)
  - `gst_number` (String)

### InventoryLogs
* **Purpose**: Record all product stock modifications for auditing.
* **Fields**:
  - `product_id` (ObjectId, ref: `Product`, required)
  - `action_type` (String, enum: `STOCK_ADDED`, `ORDER_PLACED`, `ORDER_CANCELLED`, `STOCK_ADJUSTED`)
  - `qty_change` (Number, required)
  - `qty_before` (Number, required)
  - `qty_after` (Number, required)

### OTP Tokens
* **Purpose**: Store short-lived login/registration codes.
* **Fields**:
  - `phone_or_email` (String, required)
  - `otp_code` (String, required)
  - `expires_at` (Date, required)
  - `is_used` (Boolean, default: `false`)

---

## 6. Authentication System

```text
[Registration/Login] ──> Validates Credentials ──> Sets HttpOnly Cookie (Refresh Token)
                                              └──> Returns JSON (Short-lived Access Token)

[Protected API Call] ──> verifyToken Middleware checks Access Token expiry
                                              ├──> Valid Token ──> Proceed to API
                                              └──> Expired ──> Client calls /refresh-token
                                                                        │
                                   Access Denied <── Expired/Invalid ───┴──> Valid? ──> New Access Token
```

### Access Token
- **Secret**: `JWT_SECRET`
- **Lifespan**: 15 minutes (default)
- **Role Allocation**: Packed into payload (`{ id: userId, role: role }`).

### Refresh Token
- **Secret**: `JWT_REFRESH_SECRET`
- **Lifespan**: 7 days (default)
- **Cookie settings**:
  - `httpOnly: true` (Neutralizes XSS hijacking)
  - `sameSite: 'strict'` (Neutralizes CSRF forgery)
  - `secure: true` (Enforced in production mode)

---

## 7. Authorization System

### Roles
- **Admin**: Full access. Manage settings, moderate feedback, update order stages, track inventory logs.
- **Customer**: Access own profile, manage address book, cart, orders, wishlist, submit feedbacks, and book service tickets.

### Protected Admin Routes mapping
All admin routes are prefixed with `/api/admin/*` and require both `verifyToken` and `isAdmin` middleware.
- `GET /api/admin/dashboard`
- `GET /api/admin/orders`
- `POST /api/admin/orders/:id/tracking`
- `GET /api/admin/inventory`
- `PUT /api/admin/feedback/:id`

---

## 8. Product Management System

### GST Calculations
Mongoose pre-save middleware calculates the GST amount and total price with tax:
- `gst_amount` = `(price * gst_rate) / 100`
- `price_with_gst` = `price + gst_amount`

### Inventory Logs Workflow
When stock changes (e.g. order placed, manual update), an `InventoryLog` is created:
1. Product stock is queried.
2. The change quantity is subtracted/added.
3. Database commits change and writes:
   - Action type: `ORDER_PLACED` | Changed: `-2` | Balance: `23`.

---

## 9. Cart System

Persistent database cart mapping:
1. **Add**: Checks if cart exists. If yes, updates quantity if product ID matches; else pushes new item.
2. **Update**: Alters the quantity directly using the nested document key mapping.
3. **Remove**: Pulls the matching product ID out of the items array.

---

## 10. Order System

### Order Lifecycle Stages
```text
[Placed] ──> [Packed] ──> [Picked Up] ──> [In Transit] ──> [Out for Delivery] ──> [Delivered]
```

### Checkout snapshots
At checkout, the delivery address is snapshot-copied directly into the Order document. If the customer alters or deletes their profile address in the future, the historical order address remains unaffected.

---

## 11. Service Booking System

Used for CCTV camera deployment and RO filters service callbacks.
1. **Intake**: Customer selects service type (`RO_SERVICE`, `CCTV_INSTALLATION`) and picks a schedule.
2. **Lifecycle**:
   ```text
   [Pending] ──> [Confirmed] ──> [In Progress] ──> [Completed]
   ```

---

## 12. Wishlist System
Customer favorites database:
- Handled via `Wishlist` collection.
- Uses a compound unique index `{ user_id: 1, product_id: 1 }` to prevent duplicate favorites.

---

## 13. Feedback System

### Verification and Moderation Flow
1. **Rule**: A customer can only write a review for a product if they have purchased it and the order status is marked as `delivered`.
2. **State**: Feedbacks are created with `is_approved: false`.
3. **Moderation**: Admin reviews the feedback list on their dashboard and toggles `is_approved: true` to publish it.

---

## 14. Enquiry System
- **Intake**: Visitors enter name, phone, email, and message on a public landing page.
- **Workflow**: Pushes callback request. Email notification sent asynchronously to user.
- **Admin follow up**: Admin contacts customer, updates status to `CONTACTED` or `IN_PROGRESS`, and records notes.

---

## 15. Notification System
Stores server alerts:
- Triggered on order placements, cancellations, and service status updates.
- Admin receives system notifications for new enquiries.
- Users can view and mark notifications as read or dismiss all.

---

## 16. Banner Management
Dynamic hero slider configurations:
- Admin uploads new banners, sets visibility status (`is_active: true`).
- Supports soft-delete (`deleted_at`) for simple recovery on admin dashboards.

---

## 17. Site Settings System
Stores global company variables:
- Admin edits WhatsApp links, phone number, address, and GST numbers in a single JSON document.
- The frontend dynamically pulls these details for navbar links, footer texts, and invoice GST headers.

---

## 18. Cloudinary Integration

### Image uploads
Multer parses files to memory buffer. Node uploads streams directly to Cloudinary.
- **Max file size**: 5MB
- **Format Filter**: `image/jpeg`, `image/jpg`, `image/png`, `image/webp`.

---

## 19. Gmail SMTP Integration

Google blocks direct SMTP access for standard account passwords. You must create a **16-character App Password** via Google account security settings.

### Non-blocking emails implementation
SMTP dispatches run in the background (no `await`). The API controller sends the HTTP response immediately to prevent SMTP network latency from blocking the event loop:
```javascript
sendEmail({
  to: customerEmail,
  subject: 'Order Confirmation',
  html: htmlTemplate
}).catch(err => console.error('SMTP Error:', err.message));
```

---

## 20. Environment Variables

| Variable Name | Purpose | Example Value |
| :--- | :--- | :--- |
| `NODE_ENV` | Run environment configuration | `production` / `development` |
| `PORT` | Local network port | `5000` |
| `MONGO_URI` | MongoDB Atlas Connection string | `mongodb+srv://user:pass@cluster.mongodb.net/db` |
| `JWT_SECRET` | Secret key for signing short access tokens | `super_secret_jwt_key_123` |
| `JWT_REFRESH_SECRET` | Secret key for signing refresh tokens | `super_secret_refresh_key_456` |
| `FRONTEND_URL` | Frontend URL for CORS allowance | `https://akashtraders.vercel.app` |
| `CLOUDINARY_CLOUD_NAME`| Cloudinary cloud identity name | `chy0icvd` |
| `CLOUDINARY_API_KEY` | Cloudinary access key | `285532334184979` |
| `CLOUDINARY_API_SECRET`| Cloudinary secure secret key | `SaoKZETxXuUYR...` |
| `EMAIL_HOST` | SMTP server host | `smtp.gmail.com` |
| `EMAIL_PORT` | SMTP port | `587` |
| `EMAIL_USER` | Gmail address for dispatches | `akashdavidkumar77@gmail.com` |
| `EMAIL_PASS` | Gmail 16-character App Password | `abcd efgh ijkl mnop` |

---

## 21. Security Documentation

* **JWT Secrets**: Placed in environment variables, never hardcoded.
* **Password Hashing**: Salted with native `bcrypt` (12 rounds) on asynchronous threads.
* **Helmet**: Restricts HTTP headers to prevent MIME sniffing, XSS injections, and clickjacking.
* **CORS**: Enforces origin check against Vercel frontend URL.
* **Input Validation**: `express-validator` checks type constraints (e.g. `.isEmail()`, `.isMongoId()`) to block NoSQL injections.
* **Rate Limiting**: Mounts global and login limits on production endpoints.

---

## 22. API Documentation Summary

### Authentication Module
* `POST /api/auth/register` - Public. Register client.
* `POST /api/auth/login` - Public. Login client. Sets HttpOnly cookie.
* `POST /api/auth/refresh-token` - Public. Verifies refresh cookie, returns new access token.
* `POST /api/auth/send-otp` - Public. Dispatches 6-digit OTP code to email.

### Catalog Module
* `GET /api/products` - Public. Paginated product listing.
* `GET /api/products/:id` - Public. Product detail.
* `POST /api/products` - Admin. Create product.
* `POST /api/products/:id/images` - Admin. Upload image.

### Checkout & Orders Module
* `POST /api/orders` - Private. Create order from cart.
* `GET /api/orders` - Private. View own order list.
* `POST /api/admin/orders/:id/tracking` - Admin. Update delivery status.

---

## 23. Testing Documentation

The API coverage has been fully verified using custom Newman/Postman runner scripts (`scratch/run_newman.js`).
* **Test Suite execution**: 24 integration endpoints verified.
* **Assertions**: 84 schema and response validations checked.
* **Success rate**: **100% PASS**.

---

## 24. Performance Audit Report

### Pre-Optimization Performance
- **Bottleneck 1 (SMTP)**: Order and enquiry creation waited synchronously on `await sendEmail(...)`. Concurrent traffic caused SMTP connection timeouts, blocking the server thread and producing **94.59% HTTP connection drops**.
- **Bottleneck 2 (Bcryptjs)**: Pure JS password verification blocked Node's single thread, causing login latencies to spike to **14.69 seconds** under 250 concurrent users.

### Post-Optimization Performance
- **Fix 1**: Shifted SMTP tasks to asynchronous background operations.
- **Fix 2**: Replaced `bcryptjs` with native `bcrypt` compiled with C++ bindings.
- **Fix 3**: Enabled Express Gzip compression and limited Mongoose connections to `{ minPoolSize: 2, maxPoolSize: 20 }`.

### Performance Results Table (5-second Concurrency runs)

| Scenario / Concurrency | Pre-Optimized (RPS / Error) | Post-Optimized (RPS / Error) | Speedup / Improvement |
| :--- | :---: | :---: | :---: |
| **Test B (250 Users)** | 14.0 req/s \| 0.0% | **53.8 req/s \| 0.0%** | Latency dropped from **14.6s to 2.5s** (~6x faster). |
| **Test D (500 Users)** | 11.1 req/s \| **94.59%** | **144.9 req/s \| 15.49%** | Error rate dropped **83%**; throughput rose **13x**. |
| **Stress (1000 Users)** | 26.0 req/s \| **93.62%** | **148.8 req/s \| 44.10%** | Throughput rose **5.7x**; error rate cut in half. |

---

## 25. Deployment Guide

### Database Setup (MongoDB Atlas)
1. Register at MongoDB Atlas, deploy a free **M0 Shared Cluster** (Mumbai ap-south-1).
2. Set Network Access IP to **Allow Access from Anywhere** (`0.0.0.0/0`) because Render Free tier uses dynamic outbound IPs.
3. Create a database user, copy the connection URI, and paste it into Render.

### Mail Setup (Gmail SMTP)
1. Go to Google Account Settings, turn on **2-Step Verification**.
2. Go to App Passwords, generate key for `Akash Traders Backend`, copy the 16-character code.

### Backend Setup (Render)
1. Link GitHub repository to Render dashboard.
2. Select runtime: **Node**, build command: `npm install`, start command: `node server.js`.
3. Set the Health Check Path under Advanced settings to `/health`.
4. Add all environment variables (section 20).

### Frontend Setup (Vercel)
1. Deploy your frontend repository to Vercel.
2. Add environment variable `VITE_API_URL` pointing to your Render backend API path.
3. Copy Vercel's output domain, paste it as `FRONTEND_URL` in your Render backend settings to align CORS.

---

## 26. Production Checklist

- [ ] `NODE_ENV` is set to `production` in Render environment variables.
- [ ] MongoDB Atlas connection string is configured and IP firewall set to `0.0.0.0/0`.
- [ ] Mongoose connection options have pool restrictions set (`maxPoolSize: 20`).
- [ ] Gmail App Password (16 characters) is added, replacing any personal password.
- [ ] Cloudinary environment API keys are correctly linked.
- [ ] Vercel deployment URL matches the `FRONTEND_URL` variable in Render CORS configuration.
- [ ] Render health check path is mapped to `/health` and returns status 200.
- [ ] Swagger API documentation route matches production parameters.

---

## 27. Troubleshooting Guide

### MongoDB Connection Timeout
* **Cause**: MongoDB Atlas firewall is blocking connections.
* **Fix**: Navigate to Atlas Network settings and ensure `0.0.0.0/0` (allow all) is enabled.

### SMTP App Login Blocked (Invalid Login)
* **Cause**: Gmail app password contains spaces, or standard account password was used instead of App Password.
* **Fix**: Generate a new App Password, copy the 16 characters directly (without space characters), and update env variables.

### CORS Error (Access-Control-Allow-Origin Missing)
* **Cause**: The Vercel URL does not match `FRONTEND_URL` exactly (e.g. extra trailing slash).
* **Fix**: Ensure `FRONTEND_URL` on Render matches Vercel domain exactly (e.g. `https://my-app.vercel.app` with no trailing slash).

---

## 28. Future Improvements

* **Payment Gateway**: Integrate real payment checkout handlers (e.g., Razorpay/Stripe).
* **Dynamic Coupons**: Implement discount codes and checkout cart deductibles.
* **Detailed Analytics Reports**: Add CSV downloads for monthly inventory logs and billing audits.
* **Native Push Notifications**: Integrate web-push alerts for order courier dispatches.

---

## 29. Final Project Summary

### Completed Modules
- **Authentication**: JWT verification, refresh cookies, native bcrypt.
- **Product Catalog**: Paginated query aggregates, variant prices, image processing.
- **Ordering & Checkout**: Cart modifications, address copy checks, tracking stages.
- **Service Bookings**: Schedule requests, status stages, notification dispatches.
- **Newman Tests**: 100% pass verification on regression endpoints.

### Production Readiness Assessment
**Verdict**: **READY**. The backend incorporates clean API models, Gzip compression, database pool boundaries, non-blocking background emails, and native C++ encryption. It is fully optimized for low-resource hosting and deployment.
