# SLEEP ORTHO — Setup & Installation Guide

This guide walks through setting up the SLEEP ORTHO platform for development and production.

---

## Prerequisites

- **Node.js**: v18.x or higher
- **npm**: v9.x or higher (or yarn/bun)
- **PostgreSQL**: v12 or higher (for production)
- **SQLite**: Included with Node.js (for development)

---

## Development Setup

### 1. Install Dependencies

```bash
npm install
# or
yarn install
# or
bun install
```

### 2. Set Up Environment Variables

Copy the example environment file:

```bash
cp .env.example .env
```

The `.env` file is already preconfigured for development with SQLite. For production, update:
- `DATABASE_URL` to your PostgreSQL connection string
- `JWT_SECRET` to a strong random string
- Payment gateway credentials (Razorpay or Stripe)
- Email service credentials (SendGrid)
- AWS S3 credentials (if using cloud storage)

### 3. Set Up Database

Initialize Prisma and create the SQLite database:

```bash
npx prisma migrate dev --name init
```

This will:
- Create the `dev.db` SQLite database file
- Run all migrations
- Generate the Prisma client

### 4. Seed Initial Data (Optional)

Create a seed script to populate initial admin users and products:

```bash
npx prisma db seed
```

(You'll need to create `prisma/seed.ts` for this functionality)

### 5. Start Development Server

```bash
npm run dev
```

The application will be available at `http://localhost:5173`.

---

## Database Management

### Create a Database Migration

After modifying `prisma/schema.prisma`:

```bash
npx prisma migrate dev --name your_migration_name
```

### View Database in Prisma Studio

Visualize and edit your database:

```bash
npx prisma studio
```

Opens at `http://localhost:5555`.

### Reset Database (Development Only)

```bash
npx prisma migrate reset
```

⚠️ **Warning**: This deletes all data and re-runs migrations from scratch.

---

## Admin Dashboard

### Access Admin Panel

Navigate to: `http://localhost:5173/admin`

### Master Admin Credentials

Default credentials (configure in `.env`):

```env
ADMIN_EMAIL=admin@dev.sleeporthо.com
MASTER_ADMIN_PASSWORD=dev-password-123
```

### Admin Capabilities

From the admin dashboard, you can:

- **Products**: Create, edit, delete, duplicate products
- **Pricing**: Update prices, set sale prices, manage discounts
- **Discounts**: Create coupon codes, set discount rules
- **Orders**: View and manage customer orders
- **Reviews**: Approve/reject customer reviews
- **Audit Logs**: Track all administrative actions
- **Settings**: Configure site-wide settings

---

## API Structure

### API Routes

API endpoints follow the pattern `/api/:resource/:action`:

```
GET    /api/products              - List all active products
POST   /api/products              - Create product (admin)
GET    /api/products/:id          - Get product by ID or slug
PUT    /api/products/:id          - Update product (admin)
DELETE /api/products/:id          - Delete product (admin)

GET    /api/discounts             - List active discounts
POST   /api/discounts             - Create discount (admin)
PUT    /api/discounts/:id         - Update discount (admin)
DELETE /api/discounts/:id         - Delete discount (admin)

GET    /api/orders                - List orders (admin)
GET    /api/orders/:id            - Get order details
POST   /api/orders                - Create order (customer)

POST   /api/reviews               - Submit review
GET    /api/reviews/:productId    - Get product reviews
PUT    /api/reviews/:id           - Approve/reject review (admin)
```

### Authentication

API requests require JWT token in `Authorization` header:

```
Authorization: Bearer <jwt_token>
```

Example:

```javascript
const response = await fetch("/api/products", {
  headers: {
    Authorization: `Bearer ${token}`,
  },
});
```

### Error Responses

Consistent error format:

```json
{
  "error": "Error message",
  "code": "ERROR_CODE"
}
```

HTTP Status Codes:
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `429` - Too Many Requests
- `500` - Server Error

---

## Payment Gateway Setup

### Razorpay (India Focus)

1. **Sign up** at https://razorpay.com
2. **Get credentials**:
   - Key ID (from Settings → API Keys)
   - Key Secret
   - Webhook Secret (from Settings → Webhooks)

3. **Configure in .env**:

```env
RAZORPAY_KEY_ID=rzp_test_1234567890
RAZORPAY_KEY_SECRET=test_secret_1234567890
RAZORPAY_WEBHOOK_SECRET=webhook_secret_test
```

4. **Set webhook URL** in Razorpay dashboard:
   - Production: `https://yourdomain.com/api/webhooks/razorpay`
   - Development: Use ngrok for local webhooks

### Stripe (International)

1. **Sign up** at https://stripe.com
2. **Get credentials** from Dashboard → Developers → API Keys
3. **Configure in .env**:

```env
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

---

## Deployment

### Vercel

1. **Connect repository** to Vercel
2. **Set environment variables** in project settings
3. **Configure build**:
   ```json
   {
     "buildCommand": "npm run build",
     "outputDirectory": "dist"
   }
   ```
4. **Deploy**:
   ```bash
   vercel deploy --prod
   ```

### Docker

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

Build and run:

```bash
docker build -t sleeporthо .
docker run -p 3000:3000 sleeporthо
```

### Manual Server Deployment

1. **Build the application**:
   ```bash
   npm run build
   ```

2. **Set environment variables** on server

3. **Run migrations**:
   ```bash
   npx prisma migrate deploy
   ```

4. **Start application**:
   ```bash
   NODE_ENV=production npm start
   ```

---

## Security Checklist

Before deploying to production:

- [ ] Change `JWT_SECRET` to a strong random string
- [ ] Set `NODE_ENV=production`
- [ ] Configure real database (PostgreSQL recommended)
- [ ] Set up proper payment gateway credentials
- [ ] Configure email service (SendGrid/Mailgun)
- [ ] Enable HTTPS (SSL certificate)
- [ ] Set `CORS_ALLOWED_ORIGINS` to your domain only
- [ ] Update `MASTER_ADMIN_PASSWORD` to a strong password
- [ ] Enable rate limiting
- [ ] Configure backups for database
- [ ] Set up monitoring and logging
- [ ] Review security headers
- [ ] Test payment webhook verification
- [ ] Verify audit logging is working

---

## Troubleshooting

### Database Connection Issues

```bash
# Test connection
psql postgresql://user:password@localhost:5432/sleeporthо

# Check .env DATABASE_URL format
# PostgreSQL: postgresql://user:password@host:port/database
# SQLite: file:./dev.db
```

### Migration Issues

```bash
# View migration status
npx prisma migrate status

# Resolve migration conflicts
npx prisma migrate resolve --rolled-back <migration_name>

# Or reset and restart (development only)
npx prisma migrate reset
```

### Build Errors

```bash
# Clear build cache
rm -rf dist .turbo

# Rebuild
npm run build
```

### Port Already in Use

```bash
# Kill process on port 5173
lsof -i :5173
kill -9 <PID>

# Or use different port
npm run dev -- --port 3000
```

---

## Development Workflow

### Code Style

```bash
# Lint code
npm run lint

# Format code
npm run format
```

### Testing (When tests are added)

```bash
npm run test
```

### Updating Dependencies

```bash
npm update
npm outdated  # Check for outdated packages
```

---

## Git Workflow (with Lovable Sync)

⚠️ **Important**: This project is connected to Lovable. Avoid force pushing or rebasing commits that are already pushed, as it will break the Lovable sync.

### Best Practices

1. **Create feature branches**:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Commit regularly**:
   ```bash
   git add .
   git commit -m "Add feature: description"
   ```

3. **Push to feature branch**:
   ```bash
   git push origin feature/your-feature-name
   ```

4. **Create pull request** before merging to main

5. **Never force push to main**:
   ```bash
   # ❌ DO NOT DO THIS
   git push --force-with-lease origin main

   # ✅ DO THIS INSTEAD
   git push origin feature/your-feature
   # Then create PR
   ```

---

## Additional Resources

- [TanStack Router Documentation](https://tanstack.com/router/latest)
- [Prisma Documentation](https://www.prisma.io/docs/)
- [React Documentation](https://react.dev/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Project Context Documentation](./project_context.md)

---

## Support

For issues or questions:

1. Check `project_context.md` for architecture details
2. Review existing code and comments
3. Check Prisma error messages
4. View server logs for debugging

---

Last Updated: August 19, 2026
Version: 1.0.0
