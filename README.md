# API Gateway

API Gateway built dengan Node.js, Express.js, dan MySQL untuk mengelola dan mengarahkan request ke microservices.

## Features

- 🔐 **Authentication & Authorization** - JWT-based auth dengan role-based access control
- 🚀 **Request Routing** - Proxy request ke microservices yang sesuai
- 📊 **Rate Limiting** - Batasi request per window waktu
- 📝 **Request Logging** - Log semua request ke database MySQL
- 🔒 **Security** - Helmet, CORS, input validation
- ⚡ **Performance** - Compression dan response caching
- 🏥 **Health Checks** - Monitoring status semua services
- 📈 **Dashboard Stats** - Statistik penggunaan API Gateway

## Tech Stack

- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **MySQL** - Database
- **Sequelize** - ORM
- **JWT** - Authentication
- **Winston** - Logging
- **Express Validator** - Input validation

## Project Structure

```
.
├── src/
│   ├── app.js                 # Entry point
│   ├── config/
│   │   ├── database.config.js # Database configuration
│   │   └── env.config.js      # Environment variables
│   ├── controllers/
│   │   ├── auth.controller.js # Auth endpoints
│   │   ├── gateway.controller.js # Gateway management
│   │   └── proxy.controller.js   # Proxy handlers
│   ├── database/
│   │   ├── migrate.js         # Database migration
│   │   ├── schema.sql         # Database schema
│   │   └── seed.js            # Database seeder
│   ├── middlewares/
│   │   ├── auth.middleware.js # JWT authentication
│   │   ├── error.middleware.js # Error handling
│   │   ├── logging.middleware.js # Request logging
│   │   ├── proxy.middleware.js   # Proxy configuration
│   │   └── validation.middleware.js # Input validation
│   ├── models/
│   │   ├── user.model.js      # User model
│   │   ├── token.model.js     # Token model
│   │   ├── apikey.model.js    # API Key model
│   │   ├── requestlog.model.js # Request log model
│   │   └── index.js           # Models index
│   ├── routes/
│   │   ├── index.js           # Routes index
│   │   ├── auth.routes.js     # Auth routes
│   │   ├── gateway.routes.js  # Gateway routes
│   │   └── proxy.routes.js    # Proxy routes
│   ├── services/
│   │   ├── auth.service.js    # Auth business logic
│   │   ├── proxy.service.js   # Proxy service
│   │   └── apigateway.service.js # Gateway service
│   └── utils/
│       ├── logger.util.js     # Winston logger
│       ├── response.util.js   # Response helpers
│       └── helpers.util.js    # Utility functions
├── logs/                      # Log files
├── tests/                     # Test files
├── .env                       # Environment variables
├── .env.example               # Example environment
├── .eslintrc.js              # ESLint config
├── .gitignore                # Git ignore
├── docker-compose.yml        # Docker compose
├── package.json              # Dependencies
└── README.md                 # This file
```

## Installation

1. **Clone repository**
   ```bash
   git clone <repository-url>
   cd api-gateway
   ```

2. **Install dependencies**
   ```bash
   npm install
   # atau
   yarn install
   ```

3. **Setup environment variables**
   ```bash
   cp .env.example .env
   # Edit .env sesuai konfigurasi database Anda
   ```

4. **Setup database MySQL**
   ```bash
   # Jalankan schema.sql di MySQL Anda
   # atau gunakan migration
   npm run db:migrate
   ```

5. **Seed database (optional)**
   ```bash
   npm run db:seed
   ```

## Running the Application

### Development Mode
```bash
npm run dev
```

### Production Mode
```bash
npm start
```

## API Endpoints

### Auth Endpoints
| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | /api/auth/register | Register new user | No |
| POST | /api/auth/login | Login user | No |
| POST | /api/auth/refresh | Refresh access token | No |
| POST | /api/auth/logout | Logout user | No |
| POST | /api/auth/logout-all | Logout all devices | Yes |
| GET | /api/auth/profile | Get user profile | Yes |
| PUT | /api/auth/profile | Update profile | Yes |
| PUT | /api/auth/change-password | Change password | Yes |

### Gateway Management (Admin Only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/gateway/status | Gateway status |
| GET | /api/gateway/config | Gateway configuration |
| GET | /api/gateway/logs | Request logs |
| DELETE | /api/gateway/logs | Clean old logs |
| GET | /api/gateway/stats | Gateway statistics |

### Proxy Routes
| Method | Endpoint | Target Service |
|--------|----------|----------------|
| * | /api/auth/* | Auth Service |
| * | /api/users/* | User Service |
| * | /api/products/* | Product Service |
| * | /api/orders/* | Order Service |

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Server port | `3000` |
| `DB_HOST` | Database host | `localhost` |
| `DB_PORT` | Database port | `3306` |
| `DB_NAME` | Database name | `api_gateway_db` |
| `DB_USER` | Database user | `root` |
| `DB_PASSWORD` | Database password | `` |
| `JWT_SECRET` | JWT secret key | required |
| `JWT_EXPIRES_IN` | JWT expiration | `24h` |
| `AUTH_SERVICE_URL` | Auth service URL | `http://localhost:3001` |
| `USER_SERVICE_URL` | User service URL | `http://localhost:3002` |
| `PRODUCT_SERVICE_URL` | Product service URL | `http://localhost:3003` |
| `ORDER_SERVICE_URL` | Order service URL | `http://localhost:3004` |
| `RATE_LIMIT_WINDOW_MS` | Rate limit window | `900000` (15 min) |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests per window | `100` |

## Default Credentials

Setelah menjalankan `npm run db:seed`:

| Email | Password | Role |
|-------|----------|------|
| admin@example.com | Admin123! | admin |
| user@example.com | User123! | user |

## Docker Setup

```bash
# Build dan jalankan dengan docker-compose
docker-compose up -d

# Stop
docker-compose down
```

## Testing

```bash
# Run all tests
npm test

# Run with coverage
npm run test:coverage
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start production server |
| `npm run dev` | Start development server dengan nodemon |
| `npm run db:migrate` | Run database migration |
| `npm run db:seed` | Seed database dengan data awal |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Fix ESLint errors |

## License

MIT
