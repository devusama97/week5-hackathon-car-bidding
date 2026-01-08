# Car Auction Platform - Week 5 Hackathon

A full-stack bidding platform built with Next.js, NestJS, MongoDB, and Socket.IO for real-time auctions.

## 🚀 Features

- **Authentication**: Secure JWT-based login/register
- **Live Auctions**: Real-time bidding with Socket.IO
- **Car Management**: Upload and manage car listings
- **Dynamic Search**: Filter by make, model, year, price
- **Real-time Updates**: Live bid updates and notifications
- **Image Upload**: Cloudinary integration for car images
- **Responsive Design**: Mobile-friendly interface

## 🛠️ Tech Stack

### Frontend
- Next.js 14 (App Router)
- TypeScript
- Redux Toolkit (RTK)
- Tailwind CSS
- Socket.IO Client

### Backend
- NestJS
- TypeScript
- MongoDB with Mongoose
- Socket.IO
- JWT Authentication
- Cloudinary (Image Storage)

## 📦 Installation

### Prerequisites
- Node.js (v18 or higher)
- MongoDB
- Git

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Update .env with your MongoDB URL and other configs
npm run start:dev
```

### Frontend Setup
```bash
cd frontend
npm install
cp .env.local.example .env.local
# Update .env.local with your backend URL
npm run dev
```

## 🔧 Environment Variables

### Backend (.env)
```
DATABASE_URL=mongodb://localhost:27017/car-auction
JWT_SECRET=your-jwt-secret
JWT_EXPIRES_IN=7d
PORT=5000
FRONTEND_URL=http://localhost:3000
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

## 🚀 Usage

1. Start MongoDB service
2. Run backend: `npm run start:dev`
3. Run frontend: `npm run dev`
4. Open http://localhost:3000

## 📱 Features Implemented

- ✅ User Authentication
- ✅ Car Listing & Management
- ✅ Live Auction System
- ✅ Real-time Bidding
- ✅ Image Upload (Cloudinary)
- ✅ Dynamic Search & Filters
- ✅ Responsive Design

## 🔄 Real-time Features

- Live bid updates
- Auction start/end notifications
- Top bidders list
- Bid history

## 📝 API Endpoints

### Authentication
- POST `/api/auth/register`
- POST `/api/auth/login`

### Cars
- GET `/api/cars`
- POST `/api/cars`
- GET `/api/cars/:id`

### Auctions
- GET `/api/auctions`
- GET `/api/auctions/live`
- GET `/api/auctions/:id`

### Bids
- POST `/api/bids`
- GET `/api/bids/auction/:auctionId`

## 🎯 Project Structure

```
hakathon/
├── frontend/          # Next.js frontend
│   ├── app/          # App router pages
│   ├── components/   # Reusable components
│   ├── redux/        # State management
│   └── services/     # API services
├── backend/          # NestJS backend
│   ├── src/
│   │   ├── auth/     # Authentication module
│   │   ├── cars/     # Cars module
│   │   ├── auctions/ # Auctions module
│   │   ├── bids/     # Bidding module
│   │   └── upload/   # File upload module
└── README.md
```

## 👨‍💻 Developer

**Usama Naseem**
- Week 5 Hackathon Project
- NetixSol Technologies

## 📄 License

This project is for educational purposes as part of the Week 5 Hackathon.