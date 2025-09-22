# School Payment and Dashboard Application

A comprehensive full-stack application for managing school payments with a modern React frontend and Node.js backend.

## 🚀 Features

### Backend Features

- **REST API** built with Node.js and Express
- **MongoDB Atlas** integration with Mongoose ODM
- **JWT Authentication** for secure API access
- **Payment Gateway Integration** with create-collect-request API
- **Webhook Support** for real-time payment status updates
- **MongoDB Aggregation Pipeline** for efficient data queries
- **Comprehensive Error Handling** and validation
- **Pagination and Sorting** support
- **Data Seeding** for testing

### Frontend Features

- **React 18** with Vite for fast development
- **Tailwind CSS** for modern, responsive design
- **React Router** for client-side routing
- **Context API** for state management
- **Axios** for API communication
- **Responsive Dashboard** with transaction overview
- **Advanced Filtering** and sorting capabilities
- **Real-time Status Updates**
- **Mobile-friendly** design

## 📋 Prerequisites

- Node.js (v16 or higher)
- MongoDB Atlas account
- Git

## 🛠️ Installation

### Backend Setup

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd school-payment-app
   ```

2. **Navigate to backend directory**

   ```bash
   cd backend
   ```

3. **Install dependencies**

   ```bash
   npm install
   ```

4. **Environment Configuration**

   ```bash
   cp config.env.example config.env
   ```

   Update `config.env` with your actual values:

   ```env
   # MongoDB Atlas Connection
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/school-payment?retryWrites=true&w=majority

   # JWT Configuration
   JWT_SECRET=your-super-secret-jwt-key-here
   JWT_EXPIRE=7d

   # Payment Gateway Configuration
   PG_KEY=edvtest01
   API_KEY=your-payment-api-key
   SCHOOL_ID=your-school-id

   # Server Configuration
   PORT=5000
   NODE_ENV=development
   ```

5. **Seed the database with dummy data**

   ```bash
   npm run seed
   ```

6. **Start the development server**
   ```bash
   npm run dev
   ```

### Frontend Setup

1. **Navigate to frontend directory**

   ```bash
   cd frontend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Environment Configuration**
   Create `.env` file:

   ```env
   VITE_API_URL=http://localhost:5000/api
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

## 🗄️ Database Schema

### Order Schema

```javascript
{
  _id: ObjectId,
  school_id: ObjectId,
  trustee_id: ObjectId,
  student_info: {
    name: String,
    id: String,
    email: String
  },
  gateway_name: String,
  custom_order_id: String
}
```

### Order Status Schema

```javascript
{
  collect_id: ObjectId (Reference to Order),
  order_amount: Number,
  transaction_amount: Number,
  payment_mode: String,
  payment_details: String,
  bank_reference: String,
  payment_message: String,
  status: String (pending/success/failed/cancelled),
  error_message: String,
  payment_time: Date
}
```

### User Schema

```javascript
{
  username: String,
  email: String,
  password: String (hashed),
  role: String (admin/school_admin/trustee),
  school_id: ObjectId,
  isActive: Boolean
}
```

## 🔌 API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Payments

- `POST /api/payments/create-payment` - Create new payment
- `POST /api/payments/webhook` - Webhook for payment updates

### Transactions

- `GET /api/transactions` - Get all transactions (with pagination, filtering, sorting)
- `GET /api/transactions/school/:schoolId` - Get transactions by school
- `GET /api/transactions/transaction-status/:customOrderId` - Check transaction status

## 🎯 Usage

### Test Credentials

- **Admin**: admin@school.com / password123
- **School Admin**: school@test.com / password123
- **Trustee**: trustee1@test.com / password123

### Key Features

1. **Dashboard Overview**

   - Transaction statistics
   - Recent transactions
   - Payment summaries

2. **Transaction Management**

   - View all transactions
   - Filter by status, gateway, date range
   - Sort by various fields
   - Pagination support

3. **Transaction Status Check**

   - Search by transaction ID
   - Detailed transaction information
   - Real-time status updates

4. **Payment Creation**
   - Create new payments
   - Integration with payment gateway
   - Automatic status tracking

## 🔧 Development

### Backend Scripts

```bash
npm run dev          # Start development server
npm start            # Start production server
npm run seed         # Seed database with dummy data
```

### Frontend Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
```

## 🧪 Testing

### Using Postman

1. Import the provided Postman collection
2. Set up environment variables
3. Test all API endpoints

### Webhook Testing

Use the webhook endpoint to simulate payment updates:

```bash
curl -X POST http://localhost:5000/api/payments/webhook \
  -H "Content-Type: application/json" \
  -d '{
    "status": 200,
    "order_info": {
      "order_id": "ORDER_1234567890_abc123",
      "order_amount": 2000,
      "transaction_amount": 2200,
      "gateway": "PhonePe",
      "bank_reference": "YESBNK222",
      "status": "success",
      "payment_mode": "upi",
      "payemnt_details": "success@ybl",
      "Payment_message": "payment success",
      "payment_time": "2025-04-23T08:14:21.945+00:00",
      "error_message": "NA"
    }
  }'
```

## 📊 Performance Features

- **Database Indexing** on frequently queried fields
- **Pagination** for large datasets
- **Aggregation Pipelines** for efficient queries
- **Response Caching** where appropriate
- **Error Handling** with proper HTTP status codes

## 🔒 Security Features

- **JWT Authentication** for all protected routes
- **Password Hashing** using bcryptjs
- **Input Validation** using express-validator
- **CORS Configuration** for cross-origin requests
- **Environment Variables** for sensitive data

## 🚀 Deployment

### Backend Deployment

1. Set up MongoDB Atlas cluster
2. Configure environment variables
3. Deploy to your preferred platform (Heroku, AWS, etc.)

### Frontend Deployment

1. Build the production bundle
2. Deploy to static hosting (Vercel, Netlify, etc.)
3. Update API URL in environment variables

## 📝 API Documentation

### Request/Response Examples

#### Create Payment

```javascript
POST /api/payments/create-payment
{
  "student_info": {
    "name": "John Doe",
    "id": "STU001",
    "email": "john@student.com"
  },
  "order_amount": 2000,
  "gateway_name": "PhonePe"
}
```

#### Get Transactions

```javascript
GET /api/transactions?page=1&limit=10&status=success&sort=payment_time&order=desc
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the ISC License.

## 🆘 Support

For support and questions, please contact the development team or create an issue in the repository.

---

**Note**: Make sure to update the MongoDB connection string and payment gateway credentials before running the application in production.
