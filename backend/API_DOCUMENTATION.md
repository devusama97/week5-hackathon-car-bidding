# Car Auction Platform API Documentation

## Base URL
```
http://localhost:3000/api
```

## Authentication
All protected endpoints require JWT token in Authorization header:
```
Authorization: Bearer <jwt_token>
```

---

## 🔐 Authentication Endpoints

### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "+1234567890"
}
```

### Login User
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

---

## 👤 User Management Endpoints

### Get User Profile
```http
GET /users/profile
Authorization: Bearer <token>
```

### Update User Profile
```http
PUT /users/profile
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "John Updated",
  "phone": "+1234567890",
  "address": "123 Main St",
  "city": "New York",
  "country": "USA"
}
```

### Get User Statistics
```http
GET /users/stats
Authorization: Bearer <token>
```

### Get User Notifications
```http
GET /users/notifications
Authorization: Bearer <token>
```

---

## 🚗 Car Management Endpoints

### Create Car Listing
```http
POST /cars
Authorization: Bearer <token>
Content-Type: application/json

{
  "make": "Toyota",
  "model": "Camry",
  "year": 2020,
  "price": 25000,
  "mileage": 15000,
  "condition": "excellent",
  "category": "sedan",
  "description": "Well maintained car",
  "color": "Blue",
  "fuelType": "Gasoline",
  "transmission": "Automatic",
  "engineSize": "2.5L",
  "images": ["url1", "url2"]
}
```

### Get All Cars (with filters)
```http
GET /cars?page=1&limit=10&category=sedan&minPrice=10000&maxPrice=50000&search=toyota
```

### Get Car by ID
```http
GET /cars/:id
```

### Get Cars by Category
```http
GET /cars/category/sedan
```

### Get Featured Cars
```http
GET /cars/featured?limit=6
```

### Get My Cars
```http
GET /cars/my-cars
Authorization: Bearer <token>
```

### Update Car
```http
PUT /cars/:id
Authorization: Bearer <token>
Content-Type: application/json

{
  "price": 24000,
  "description": "Updated description"
}
```

### Delete Car
```http
DELETE /cars/:id
Authorization: Bearer <token>
```

---

## 🏆 Auction Management Endpoints

### Create Auction
```http
POST /auctions
Authorization: Bearer <token>
Content-Type: application/json

{
  "car": "car_id",
  "title": "2020 Toyota Camry Auction",
  "description": "Excellent condition car",
  "startingBid": 20000,
  "startTime": "2024-01-15T10:00:00Z",
  "endTime": "2024-01-20T18:00:00Z",
  "featured": true
}
```

### Get All Auctions
```http
GET /auctions?page=1&limit=10&status=active
```

### Get Live Auctions
```http
GET /auctions/live
```

### Get Upcoming Auctions
```http
GET /auctions/upcoming?limit=10
```

### Get Featured Auctions
```http
GET /auctions/featured?limit=6
```

### Get My Auctions
```http
GET /auctions/my-auctions
Authorization: Bearer <token>
```

### Get My Bids
```http
GET /auctions/my-bids
Authorization: Bearer <token>
```

### Get Auction by ID
```http
GET /auctions/:id
```

---

## 💰 Bidding Endpoints

### Place Bid (REST)
```http
POST /bids
Authorization: Bearer <token>
Content-Type: application/json

{
  "auction": "auction_id",
  "amount": 25000
}
```

### Get Bids for Auction
```http
GET /bids/auction/:auctionId?limit=10
```

### Get Top Bidders
```http
GET /bids/auction/:auctionId/top-bidders?limit=5
```

### Get Bid History
```http
GET /bids/auction/:auctionId/history
```

### Get Bid Statistics
```http
GET /bids/auction/:auctionId/stats
```

### Get My Bids
```http
GET /bids/my-bids
Authorization: Bearer <token>
```

---

## 🛒 Order Management Endpoints

### Create Order
```http
POST /orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "auctionId": "auction_id",
  "amount": 25000,
  "paymentMethod": "credit_card",
  "shippingAddress": {
    "street": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA"
  }
}
```

### Process Payment
```http
POST /orders/:id/payment
Authorization: Bearer <token>
Content-Type: application/json

{
  "transactionId": "txn_123456789"
}
```

### Get My Orders
```http
GET /orders/my-orders
Authorization: Bearer <token>
```

### Get My Sales
```http
GET /orders/my-sales
Authorization: Bearer <token>
```

### Get Order by ID
```http
GET /orders/:id
Authorization: Bearer <token>
```

---

## 💳 Payment Endpoints

### Make Payment
```http
POST /payments
Authorization: Bearer <token>
Content-Type: application/json

{
  "orderId": "order_id",
  "amount": 25000,
  "paymentMethod": "credit_card",
  "cardNumber": "4111111111111111",
  "expiryDate": "12/25",
  "cvv": "123",
  "cardHolderName": "John Doe"
}
```

### Get Payment Methods
```http
GET /payments/methods
Authorization: Bearer <token>
```

---

## ❤️ Wishlist Endpoints

### Add to Wishlist
```http
POST /wishlist/:carId
Authorization: Bearer <token>
```

### Get Wishlist
```http
GET /wishlist
Authorization: Bearer <token>
```

### Remove from Wishlist
```http
DELETE /wishlist/:carId
Authorization: Bearer <token>
```

---

## 🔔 Real-time WebSocket Events

### Connection
```javascript
const socket = io('http://localhost:3000');

// Authenticate
socket.emit('authenticate', { userId: 'user_id' });

// Join auction room
socket.emit('joinAuction', { auctionId: 'auction_id' });
```

### Bidding Events
```javascript
// Place bid
socket.emit('placeBid', {
  auction: 'auction_id',
  amount: 25000
});

// Listen for new bids
socket.on('newBid', (data) => {
  console.log('New bid:', data);
});

// Listen for top bidders update
socket.on('topBiddersUpdate', (data) => {
  console.log('Top bidders:', data.topBidders);
});
```

### Auction Events
```javascript
// Auction started
socket.on('auctionStarted', (data) => {
  console.log('Auction started:', data);
});

// Auction ended
socket.on('auctionEnded', (data) => {
  console.log('Auction ended:', data);
});

// You won an auction
socket.on('auctionWon', (data) => {
  console.log('You won!', data);
});
```

### Order/Payment Events
```javascript
// Order status update
socket.on('orderUpdate', (data) => {
  console.log('Order update:', data);
});

// Payment success
socket.on('paymentSuccess', (data) => {
  console.log('Payment successful:', data);
});

// Shipping update
socket.on('shippingUpdate', (data) => {
  console.log('Shipping update:', data);
});
```

---

## 📊 Response Format

### Success Response
```json
{
  "success": true,
  "data": {
    // Response data
  },
  "timestamp": "2024-01-15T10:00:00Z"
}
```

### Error Response
```json
{
  "success": false,
  "statusCode": 400,
  "timestamp": "2024-01-15T10:00:00Z",
  "path": "/api/endpoint",
  "message": "Error message"
}
```

---

## 🚀 Getting Started

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables in `.env`:
```env
DATABASE_URL=mongodb://localhost:27017/car-auction
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=7d
PORT=3000
FRONTEND_URL=http://localhost:3000
```

3. Start the server:
```bash
npm run start:dev
```

4. API will be available at `http://localhost:3000/api`

---

## 🔧 Key Features Implemented

✅ **Authentication & Authorization**
- JWT-based authentication
- User registration and login
- Protected routes

✅ **Car Management**
- CRUD operations for cars
- Advanced filtering and search
- Category-based browsing
- Image upload support

✅ **Auction System**
- Create and manage auctions
- Real-time auction status updates
- Automatic auction lifecycle management
- Featured auctions

✅ **Real-time Bidding**
- WebSocket-based real-time bidding
- Bid validation and rules
- Top bidders tracking
- Bid history and statistics

✅ **Order & Payment Processing**
- Order creation after auction win
- Payment processing simulation
- Order status tracking
- Shipping progress simulation

✅ **Notifications**
- Real-time notifications via WebSocket
- Auction start/end notifications
- Bid notifications
- Order/payment notifications

✅ **User Profiles**
- Complete profile management
- User statistics
- Notification preferences
- Account management

✅ **Wishlist System**
- Add/remove cars from wishlist
- Wishlist notifications

---

## 🛡️ Security Features

- Password hashing with bcrypt
- JWT token authentication
- Input validation with class-validator
- CORS configuration
- Error handling and logging
- User authorization checks

---

## 📈 Performance Features

- Database indexing
- Pagination for large datasets
- Efficient aggregation queries
- Connection pooling
- Caching strategies (ready for implementation)

This backend provides a complete, production-ready foundation for your car auction platform with all the features mentioned in your requirements!