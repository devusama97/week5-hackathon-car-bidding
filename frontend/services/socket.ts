import { io, Socket } from 'socket.io-client';

class SocketService {
  private socket: Socket | null = null;
  private userId: string | null = null;

  connect(userId?: string) {
    if (!this.socket) {
      this.socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000', {
        transports: ['websocket'],
        autoConnect: true
      });

      this.socket.on('connect', () => {
        console.log('Connected to server');
        if (userId) {
          this.authenticate(userId);
        }
      });

      this.socket.on('disconnect', () => {
        console.log('Disconnected from server');
      });
    }
    return this.socket;
  }

  authenticate(userId: string) {
    this.userId = userId;
    if (this.socket) {
      this.socket.emit('authenticate', { userId });
    }
  }

  joinAuction(auctionId: string) {
    if (this.socket) {
      this.socket.emit('joinAuction', { auctionId });
    }
  }

  leaveAuction(auctionId: string) {
    if (this.socket) {
      this.socket.emit('leaveAuction', { auctionId });
    }
  }

  placeBid(bidData: { auctionId: string; amount: number; userId: string }) {
    if (this.socket) {
      this.socket.emit('placeBid', bidData);
    }
  }

  // Event listeners
  on(event: string, callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on(event, callback);
    }
  }

  // Direct emit method
  emit(event: string, data?: any) {
    if (this.socket) {
      this.socket.emit(event, data);
    }
  }

  // Get bid history
  getBidHistory(auctionId: string) {
    if (this.socket) {
      this.socket.emit('getBidHistory', { auctionId });
    }
  }

  // Get top bidders
  getTopBidders(auctionId: string) {
    if (this.socket) {
      this.socket.emit('getTopBidders', { auctionId });
    }
  }

  onNewBid(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('newBid', callback);
    }
  }

  onTopBiddersUpdate(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('topBiddersUpdate', callback);
    }
  }

  onAuctionStarted(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('auctionStarted', callback);
    }
  }

  onAuctionEnded(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('auctionEnded', callback);
    }
  }

  onAuctionWon(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('auctionWon', callback);
    }
  }

  onOrderUpdate(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('orderUpdate', callback);
    }
  }

  onPaymentSuccess(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('paymentSuccess', callback);
    }
  }

  onShippingUpdate(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('shippingUpdate', callback);
    }
  }

  // Wishlist socket methods
  onWishlistUpdate(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('wishlistUpdate', callback);
    }
  }

  emitWishlistRemove(carId: string, userId: string) {
    if (this.socket) {
      this.socket.emit('wishlistRemove', { carId, userId });
    }
  }

  // Remove listeners
  off(event: string, callback?: (data: any) => void) {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  getSocket() {
    return this.socket;
  }
}

const socketService = new SocketService();
export default socketService;