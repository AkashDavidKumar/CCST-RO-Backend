const swaggerUi = require('swagger-ui-express');

const swaggerDocument = {
  openapi: "3.0.0",
  info: {
    title: "Akash Traders API",
    version: "1.0.0",
    description: "Production-grade Node.js + Express.js REST API for Akash Traders (CCTV and RO Water Purifier e-commerce & service booking platfrom)"
  },
  servers: [
    {
      url: "http://localhost:5000",
      description: "Development Server"
    }
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT"
      }
    }
  },
  paths: {
    "/api/auth/register": {
      post: {
        summary: "Register a new customer",
        tags: ["Auth"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  username: { type: "string" },
                  full_name: { type: "string" },
                  email: { type: "string" },
                  phone: { type: "string" },
                  password: { type: "string" }
                },
                required: ["username", "email", "phone", "password"]
              }
            }
          }
        },
        responses: {
          201: { description: "User registered successfully" },
          422: { description: "Validation errors" }
        }
      }
    },
    "/api/auth/login": {
      post: {
        summary: "Log in a user",
        tags: ["Auth"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  email: { type: "string" },
                  password: { type: "string" }
                },
                required: ["email", "password"]
              }
            }
          }
        },
        responses: {
          200: { description: "Login successful" },
          401: { description: "Invalid credentials" }
        }
      }
    },
    "/api/auth/refresh-token": {
      post: {
        summary: "Refresh access token using refresh token cookie",
        tags: ["Auth"],
        responses: {
          200: { description: "New access token returned" },
          401: { description: "Unauthorized / Missing or invalid refresh token" }
        }
      }
    },
    "/api/auth/logout": {
      post: {
        summary: "Logout and clear refresh token cookie",
        tags: ["Auth"],
        responses: {
          200: { description: "Logged out successfully" }
        }
      }
    },
    "/api/auth/send-otp": {
      post: {
        summary: "Send a 6-digit OTP code to email or phone",
        tags: ["Auth"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  phone_or_email: { type: "string" }
                },
                required: ["phone_or_email"]
              }
            }
          }
        },
        responses: {
          200: { description: "OTP sent successfully" }
        }
      }
    },
    "/api/auth/verify-otp": {
      post: {
        summary: "Verify OTP code",
        tags: ["Auth"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  phone_or_email: { type: "string" },
                  otp_code: { type: "string" }
                },
                required: ["phone_or_email", "otp_code"]
              }
            }
          }
        },
        responses: {
          200: { description: "OTP verified successfully" },
          400: { description: "Invalid or expired OTP" }
        }
      }
    },
    "/api/colors": {
      get: {
        summary: "Get UI key colors",
        tags: ["Colors"],
        responses: {
          200: { description: "Success" }
        }
      }
    },
    "/api/colors/{id}": {
      put: {
        summary: "Update color value (Admin only)",
        tags: ["Colors"],
        security: [{ BearerAuth: [] }],
        parameters: [
          { name: "id", in: "path", required: true, schema: { type: "string" } }
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  value: { type: "string" }
                },
                required: ["value"]
              }
            }
          }
        },
        responses: {
          200: { description: "Color updated successfully" }
        }
      }
    },
    "/api/categories": {
      get: {
        summary: "List active categories",
        tags: ["Categories"],
        responses: {
          200: { description: "Success" }
        }
      },
      post: {
        summary: "Create a new category (Admin only)",
        tags: ["Categories"],
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  image_url: { type: "string" }
                },
                required: ["name"]
              }
            }
          }
        },
        responses: {
          201: { description: "Category created" }
        }
      }
    },
    "/api/products": {
      get: {
        summary: "List active products",
        tags: ["Products"],
        parameters: [
          { name: "category", in: "query", schema: { type: "string" } },
          { name: "search", in: "query", schema: { type: "string" } },
          { name: "page", in: "query", schema: { type: "integer" } },
          { name: "limit", in: "query", schema: { type: "integer" } }
        ],
        responses: {
          200: { description: "Success" }
        }
      },
      post: {
        summary: "Create a product (Admin only)",
        tags: ["Products"],
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  category_id: { type: "string" },
                  name: { type: "string" },
                  description: { type: "string" },
                  brand: { type: "string" },
                  model_no: { type: "string" },
                  price: { type: "number" },
                  gst_rate: { type: "number" },
                  stock_qty: { type: "number" },
                  warranty_months: { type: "number" },
                  sub_products: { type: "array", items: { type: "object" } }
                },
                required: ["category_id", "name", "price", "gst_rate"]
              }
            }
          }
        },
        responses: {
          201: { description: "Product created" }
        }
      }
    },
    "/api/cart": {
      get: {
        summary: "Get user's cart details",
        tags: ["Cart"],
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: "Success" }
        }
      },
      post: {
        summary: "Add or increment an item in the cart",
        tags: ["Cart"],
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  product_id: { type: "string" },
                  sub_product_id: { type: "string" },
                  quantity: { type: "integer", default: 1 }
                },
                required: ["product_id"]
              }
            }
          }
        },
        responses: {
          200: { description: "Item added/updated" }
        }
      },
      delete: {
        summary: "Clear user's cart",
        tags: ["Cart"],
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: "Cart cleared" }
        }
      }
    },
    "/api/orders": {
      post: {
        summary: "Place a new order",
        tags: ["Orders"],
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  address_id: { type: "string" },
                  payment_method: { type: "string", enum: ["cod", "online", "upi"] }
                },
                required: ["address_id", "payment_method"]
              }
            }
          }
        },
        responses: {
          201: { description: "Order placed successfully" }
        }
      },
      get: {
        summary: "Get logged-in user's orders",
        tags: ["Orders"],
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: "Success" }
        }
      }
    },
    "/api/services": {
      post: {
        summary: "Book a service request (CCTV or RO Installation/Repair)",
        tags: ["Services"],
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  service_type: { type: "string", enum: ["RO_INSTALLATION", "RO_AMC", "RO_REPAIR", "CCTV_INSTALLATION", "CCTV_REPAIR"] },
                  description: { type: "string" },
                  preferred_date: { type: "string", format: "date" },
                  preferred_time: { type: "string" }
                },
                required: ["service_type", "preferred_date"]
              }
            }
          }
        },
        responses: {
          201: { description: "Service booked successfully" }
        }
      }
    },
    "/api/wishlist": {
      get: {
        summary: "Get logged-in user's wishlist",
        tags: ["Wishlist"],
        security: [{ BearerAuth: [] }],
        responses: {
          200: { description: "Success" }
        }
      },
      post: {
        summary: "Add product to wishlist",
        tags: ["Wishlist"],
        security: [{ BearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  product_id: { type: "string" }
                },
                required: ["product_id"]
              }
            }
          }
        },
        responses: {
          200: { description: "Added to wishlist" }
        }
      }
    },
    "/api/enquiries": {
      post: {
        summary: "Submit a visitor inquiry / quotation request",
        tags: ["Enquiry"],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  phone: { type: "string" },
                  email: { type: "string" },
                  product_id: { type: "string" },
                  enquiry_type: { type: "string", enum: ["PRODUCT_ENQUIRY", "QUOTE_REQUEST", "INSTALLATION", "AMC", "GENERAL"] },
                  message: { type: "string" }
                },
                required: ["name", "phone", "message"]
              }
            }
          }
        },
        responses: {
          201: { description: "Enquiry submitted successfully" }
        }
      }
    },
    "/api/settings": {
      get: {
        summary: "Get public site settings configuration",
        tags: ["SiteSettings"],
        responses: {
          200: { description: "Success" }
        }
      }
    }
  }
};

module.exports = {
  swaggerUi,
  swaggerDocument
};
