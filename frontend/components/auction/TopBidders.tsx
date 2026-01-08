"use client";

interface TopBidder {
  _id: string;
  bidder: {
    _id: string;
    name: string;
    email: string;
  };
  amount: number;
  timestamp: string;
  isWinning: boolean;
}

interface TopBiddersProps {
  topBidders: TopBidder[];
}

export default function TopBidders({ topBidders }: TopBiddersProps) {
  const getBadgeColor = (index: number) => {
    switch (index) {
      case 0: return 'bg-yellow-500'; // Gold
      case 1: return 'bg-gray-400';   // Silver
      case 2: return 'bg-orange-600'; // Bronze
      default: return 'bg-blue-500';
    }
  };

  const getBadgeIcon = (index: number) => {
    switch (index) {
      case 0: return '🥇';
      case 1: return '🥈';
      case 2: return '🥉';
      default: return '🏆';
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm">
      <div className="bg-[#4A5FBF] text-white p-4 rounded-t-lg flex items-center justify-between">
        <h3 className="font-semibold">Top Bidders</h3>
        <span className="text-sm bg-white bg-opacity-20 px-2 py-1 rounded">
          {topBidders.length} bidders
        </span>
      </div>
      
      <div className="p-4">
        {topBidders.length > 0 ? (
          <div className="space-y-3">
            {topBidders.map((bidder, index) => (
              <div 
                key={bidder._id} 
                className={`flex items-center justify-between p-3 rounded-lg transition-colors ${
                  bidder.isWinning ? 'bg-green-50 border border-green-200' : 'bg-gray-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  {/* Rank Badge */}
                  <div className={`w-8 h-8 ${getBadgeColor(index)} rounded-full flex items-center justify-center text-white text-xs font-bold`}>
                    {index + 1}
                  </div>
                  
                  {/* Bidder Info */}
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-gray-900">
                        {bidder.bidder.name}
                      </span>
                      {index < 3 && (
                        <span className="text-lg">{getBadgeIcon(index)}</span>
                      )}
                      {bidder.isWinning && (
                        <span className="bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                          Leading
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-gray-500">
                      {new Date(bidder.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
                
                {/* Bid Amount */}
                <div className="text-right">
                  <p className={`font-bold ${
                    bidder.isWinning ? 'text-green-600' : 'text-gray-900'
                  }`}>
                    ${bidder.amount.toLocaleString()}
                  </p>
                  {bidder.isWinning && (
                    <p className="text-xs text-green-600">Highest Bid</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <div className="text-gray-400 text-4xl mb-2">🏆</div>
            <p className="text-gray-500">No bids yet</p>
            <p className="text-sm text-gray-400">Be the first to place a bid!</p>
          </div>
        )}
      </div>
      
      {/* Live Updates Indicator */}
      {topBidders.length > 0 && (
        <div className="px-4 pb-4">
          <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>Live updates</span>
          </div>
        </div>
      )}
    </div>
  );
}