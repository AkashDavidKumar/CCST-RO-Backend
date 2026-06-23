# Akash Traders Backend - E-Commerce & Service Booking Platform

> [!IMPORTANT]
> **Complete Project Specifications**: For a detailed developer guide, database schemas, complete API endpoints lists, request lifecycles, performance benchmark metrics, and hosting setup instructions, please refer to the [PROJECT_MASTER_DOCUMENTATION.md](PROJECT_MASTER_DOCUMENTATION.md) file located in the root of this repository.

Akash Traders is a production-ready, highly optimized backend for a specialized local E-Commerce and Service Booking platform. The business domain focuses on **CCTV Surveillance Systems** and **RO (Reverse Osmosis) Water Purifiers**, offering a unified web experience for catalog shopping and technical service dispatches.

Designed for low-resource cloud hosting (such as the Render Free Tier and Vercel Free Tier), this backend incorporates non-blocking asynchronous email queues, high-performance native cryptography, and strict file validations to achieve stability and performance.

---

## Tech Stack

### Backend
* **Node.js** - High-concurrency, asynchronous runtime environment.
* **Express.js** - Minimalist and flexible web application framework.
* **MongoDB Atlas** - Cloud document database for catalog and user records.
* **Mongoose** - Object Data Modeling (ODM) library for MongoDB schema safety.
* **JWT (JSON Web Tokens)** - Secure, stateless customer authentication.
* **Cloudinary** - Dynamic image hosting and stream upload processing.
* **Nodemailer** - SMTP mail dispatch for OTPs and transaction alerts.
* **Helmet** - HTTP security header protection middleware.
* **Compression** - Gzip compression middleware to minimize response size.

### Frontend (Supported Deployment)
* **React** - Component-based user interface.
* **Vite** - High-speed build utility.

### Hosting
* **Backend** → Render (Free Web Service)
* **Frontend** → Vercel (Free Web hosting)
* **Database** → MongoDB Atlas (Shared Free Tier Cluster)

---

## Features

* **Authentication & OTP**: JWT-based authentication with cookie-based refresh tokens (HttpOnly, strict SameSite). Secure OTP verification via email.
* **User Management**: Structured profile management and nested address books.
* **Product Catalog**: Paginated product listings, text search, brand filters, and dynamically computed variant prices.
* **GST & Tax Engine**: Pre-save model hooks to calculate GST amounts (default 18%) and total taxed pricing automatically.
* **Cart & Wishlist**: Persistent database shopping cart and wishlist favorite indexing.
* **Fulfillment & Checkout**: Address-snapshot order creation, secure checkout workflows, and automated confirmation dispatches.
* **Order Tracking**: Dynamic tracking stages (Placed -> Packed -> Picked Up -> In Transit -> Out For Delivery -> Delivered).
* **Service Bookings**: Technical service request intake (CCTV installations, RO servicing) and status tracking.
* **Feedback Moderation**: Verified buyer constraint checks (only delivered product purchases can be reviewed) with admin moderation status.
* **Enquiry System**: Public callback request intake with admin tracking and status management.
* **System Alerts**: Notification creation for order dispatches, cancellations, and enquiry intakes.
* **Banner Management**: Slide carousel creations, banner state toggles, and soft-delete setups.
* **Site Settings**: Dynamic global company parameters (WhatsApp link, support phone, GSTIN number) editable via admin APIs.
* **Inventory Logs**: Automated change logs recording stock adjustments (`ORDER_PLACED`, `STOCK_ADDED`) for auditing.

---

## Folder Structure

```text
/backend
├── /config             # Configuration files (Database connection, Cloudinary, Swagger)
├── /controllers        # API request handlers and business logic controllers
├── /middleware         # Express middlewares (Auth check, file upload filters, schema validation)
├── /models             # Mongoose schemas and indexes
├── /routes             # Route endpoints mapping and middleware attachments
├── /seeders            # DB Seeding scripts (Colors, Categories, Products)
├── /utils              # Helpers (GST calculations, SMTP emails, standard API responses)
├── app.js              # Express app initialization and global middleware chain
└── server.js           # Server startup script and auto-seed orchestrator
```

---

## Environment Variables

Create a `.env` file in the root of the project with the following configuration:

```env
PORT=5000
MONGO_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_jwt_access_secret_key
JWT_REFRESH_SECRET=your_jwt_refresh_secret_key
FRONTEND_URL=your_vercel_frontend_url
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_gmail_email_address
EMAIL_PASS=your_gmail_16_character_app_password
```

*Note: Never commit your `.env` file containing secrets to GitHub.*

---

## Local Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Database Seeders (Optional)
```bash
npm run seed
```

### 3. Run Development Server
```bash
npm run dev
```

The server runs on `http://localhost:5000` by default.

---

## API Documentation

The backend includes a built-in Swagger UI documentation interface. Once the server is running locally, navigate to:
```text
http://localhost:5000/api-docs
```
You can inspect request payloads, verify response models, and execute test calls directly.

---

## Testing

* **Postman Integration**: A complete QA regression collection is included under the platform specification.
* **Newman Automated Testing**: Integration endpoints can be programmatically tested locally using:
  ```bash
  npm run test:qa
  ```
  *(Note: Newman testing runs 24 API endpoints checking schema structures, response codes, and roles with a verified 100% success rate).*

---

## Deployment

### Backend to Render
1. Create a Web Service on Render and link your GitHub repository.
2. Select runtime: **Node**, build command: `npm install`, start command: `node server.js`.
3. Add all environment variables from your `.env` file under the Render Environment dashboard.
4. Configure the Health Check path to `/health` (returns status 200).

### Frontend to Vercel
1. Link your React frontend code to Vercel.
2. Define the build command and set the output directory (e.g. `dist`).
3. Set environment variable `VITE_API_URL` pointing to your Render backend domain.

---

## Security Features

* **JSON Web Tokens (JWT)**: Secure, signed stateless sessions with a 15-minute access expiry.
* **Refresh Cookies**: Refresh tokens are returned exclusively via secure HttpOnly, SameSite strict cookies.
* **Role-Based Access Control (RBAC)**: Route-level middleware (`verifyToken`, `isAdmin`) filters request access based on user credentials.
* **HTTP Security Headers**: Express Helmet is configured to set standard security headers.
* **Rate Limiting**: IP rate limiters are mounted on authentication and transactional routes in production mode.
* **Input Validation**: Mongoose type definitions combined with `express-validator` filter out NoSQL injection payloads.

---

## License

This project is licensed under the MIT License.
