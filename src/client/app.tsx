import React, { useState, useEffect } from 'react';
import { Heart, MessageCircle, DollarSign, Clock, MapPin, Share2, Copy, Check, TrendingUp, Users, Gavel, AlertOctagon, Zap } from 'lucide-react';

interface Arrest {
  id: number;
  name: string;
  age: number;
  charges: string;
  location: string;
  arrestTime: string;
  bail: number;
  raised: number;
  supporters: number;
  story: string;
  likes: number;
  trending: boolean;
  category: string;
  image: string;
  fullyFunded?: boolean;
}

interface Comment {
  id: number;
  author: string;
  text: string;
  time: string;
}

const App = () => {
  const [arrests, setArrests] = useState<Arrest[]>([]);
  const [selectedArrest, setSelectedArrest] = useState<number | null>(null);
  const [comments, setComments] = useState<{[key: number]: Comment[]}>({});
  const [newComment, setNewComment] = useState<string>('');
  const [shareModal, setShareModal] = useState<Arrest | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [donationAmount, setDonationAmount] = useState<string>('');
  const [showDonationModal, setShowDonationModal] = useState<Arrest | null>(null);
  const [filter, setFilter] = useState<'all' | 'trending' | 'needsHelp' | 'fullyFunded'>('all');
  const [stats, setStats] = useState({
    totalRaised: 45280,
    peopleBailed: 127,
    activeSupport: 1453
  });

  useEffect(() => {
    const mockArrests = [
      {
        id: 1,
        name: "John D.",
        age: 28,
        charges: "Traffic violation - Suspended license",
        location: "Downtown Precinct",
        arrestTime: "2 hours ago",
        bail: 500,
        raised: 125,
        supporters: 8,
        story: "Arrested during routine traffic stop. No prior record. Court date scheduled for next week.",
        likes: 12,
        trending: true,
        category: 'traffic',
        image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Crect fill='%23ddd' width='200' height='200'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='0.3em' fill='%23666' font-size='20'%3EJ.D.%3C/text%3E%3C/svg%3E"
      },
      {
        id: 2,
        name: "Sarah M.",
        age: 34,
        charges: "Shoplifting - Misdemeanor",
        location: "East Side Station",
        arrestTime: "5 hours ago",
        bail: 1000,
        raised: 780,
        supporters: 23,
        story: "Allegedly took items worth $150 from local store. First offense. Single parent of two children.",
        likes: 34,
        trending: true,
        category: 'misdemeanor',
        image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Crect fill='%23ddd' width='200' height='200'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='0.3em' fill='%23666' font-size='20'%3ES.M.%3C/text%3E%3C/svg%3E"
      },
      {
        id: 3,
        name: "Michael R.",
        age: 42,
        charges: "Public intoxication",
        location: "Central Booking",
        arrestTime: "8 hours ago",
        bail: 250,
        raised: 250,
        supporters: 12,
        story: "Found disoriented in public park. Medical evaluation conducted. No violent behavior.",
        likes: 8,
        trending: false,
        category: 'misdemeanor',
        fullyFunded: true,
        image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Crect fill='%23ddd' width='200' height='200'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='0.3em' fill='%23666' font-size='20'%3EM.R.%3C/text%3E%3C/svg%3E"
      },
      {
        id: 4,
        name: "Lisa K.",
        age: 29,
        charges: "Missed court appearance",
        location: "County Jail",
        arrestTime: "12 hours ago",
        bail: 2500,
        raised: 340,
        supporters: 15,
        story: "Bench warrant issued for missed court date. Mother of three. Lost job last month.",
        likes: 45,
        trending: true,
        category: 'warrant',
        image: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Crect fill='%23ddd' width='200' height='200'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='0.3em' fill='%23666' font-size='20'%3EL.K.%3C/text%3E%3C/svg%3E"
      }
    ];
    setArrests(mockArrests);
    
    const initialComments = {};
    mockArrests.forEach(arrest => {
      initialComments[arrest.id] = [
        { id: 1, author: "Community Member", text: "Hope everything works out", time: "1h ago" }
      ];
    });
    setComments(initialComments);
  }, []);

  const handleLike = (id) => {
    setArrests(arrests.map(arrest => 
      arrest.id === id ? { ...arrest, likes: arrest.likes + 1 } : arrest
    ));
  };

  const handleComment = (arrestId) => {
    if (!newComment.trim()) return;
    
    const comment = {
      id: Date.now(),
      author: "Anonymous User",
      text: newComment,
      time: "Just now"
    };
    
    setComments({
      ...comments,
      [arrestId]: [...(comments[arrestId] || []), comment]
    });
    setNewComment('');
  };

  const handleDonation = (arrest: Arrest) => {
    const amountNum = Number(donationAmount);
    if (isNaN(amountNum) || amountNum <= 0) {
      alert('Please enter a valid amount');
      return;
    }

    const amount = amountNum;
    const platformFee = amount * 0.10;
    const netAmount = amount - platformFee;

    alert(
      `Donation processed!\n\n` +
      `Total: $${amount.toFixed(2)}\n` +
      `Platform fee (10%): $${platformFee.toFixed(2)}\n` +
      `To ${arrest.name}: $${netAmount.toFixed(2)}\n\n` +
      `Thank you for your support!`
    );

    setArrests(arrests.map(a => 
      a.id === arrest.id 
        ? { 
            ...a, 
            raised: a.raised + netAmount,
            supporters: a.supporters + 1,
            fullyFunded: (a.raised + netAmount) >= a.bail
          } 
        : a
    ));

    setStats({
      ...stats,
      totalRaised: stats.totalRaised + netAmount,
      activeSupport: stats.activeSupport + 1
    });

    setDonationAmount('');
    setShowDonationModal(null);
  };

  const getShareUrl = (arrest) => {
    return `${window.location.origin}/?arrest=${arrest.id}`;
  };

  const handleShare = (arrest, platform) => {
    const url = getShareUrl(arrest);
    const text = `Help ${arrest.name} - ${arrest.charges}. $${arrest.raised} of $${arrest.bail} raised.`;
    
    switch(platform) {
      case 'copy':
        navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
        break;
      case 'twitter':
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`);
        break;
      case 'facebook':
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`);
        break;
      case 'whatsapp':
        window.open(`https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`);
        break;
    }
  };

  const filteredArrests = arrests.filter(arrest => {
    if (filter === 'all') return true;
    if (filter === 'trending') return arrest.trending;
    if (filter === 'needsHelp') return arrest.raised < arrest.bail;
    if (filter === 'fullyFunded') return !!arrest.fullyFunded;
    return true;
  });

  const calculateProgress = (arrest) => {
    return Math.min((arrest.raised / arrest.bail) * 100, 100);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-600 via-red-600 to-orange-700 text-white p-6 shadow-2xl border-b-4 border-orange-400">
        <div className="flex items-center gap-3 max-w-2xl mx-auto">
          <Gavel size={32} className="drop-shadow-lg" />
          <div>
            <h1 className="text-3xl md:text-4xl font-black tracking-tight">BailStream</h1>
            <p className="text-lg text-orange-100 font-semibold mt-1">🚨 Live Jail Feed - Beat the Slammer 🚨</p>
          </div>
        </div>
      </div>

      {/* Live indicator */}
      <div className="bg-gradient-to-r from-red-600 via-orange-500 to-red-600 text-white px-6 py-3 flex items-center gap-3 shadow-lg border-b-2 border-red-400 animate-pulse">
        <div className="flex gap-2">
          <div className="w-4 h-4 bg-white rounded-full animate-ping"></div>
          <div className="w-4 h-4 bg-white rounded-full animate-pulse delay-150"></div>
        </div>
        <span className="text-xl font-black tracking-wide uppercase">🚨 LIVE ARREST FEED 🚨</span>
      </div>

      {/* Platform Stats */}
      <div className="bg-white border-b">
        <div className="max-w-2xl mx-auto p-4">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="flex flex-col items-center p-3 bg-gradient-to-b from-orange-50 to-yellow-50 rounded-xl shadow-md">
              <DollarSign size={24} className="text-green-600 mb-2 drop-shadow-sm" />
              <div className="text-3xl font-black text-green-600">${stats.totalRaised.toLocaleString()}</div>
              <div className="text-xs text-gray-700 uppercase font-bold tracking-wide">Total Bail Raised</div>
            </div>
            <div className="flex flex-col items-center p-3 bg-gradient-to-b from-blue-50 to-indigo-50 rounded-xl shadow-md">
              <Users size={24} className="text-blue-600 mb-2 drop-shadow-sm" />
              <div className="text-3xl font-black text-blue-600">{stats.peopleBailed}</div>
              <div className="text-xs text-gray-700 uppercase font-bold tracking-wide">Freed from Cells</div>
            </div>
            <div className="flex flex-col items-center p-3 bg-gradient-to-b from-purple-50 to-pink-50 rounded-xl shadow-md">
              <Heart size={24} className="text-purple-600 mb-2 drop-shadow-sm" />
              <div className="text-3xl font-black text-purple-600">{stats.activeSupport}</div>
              <div className="text-xs text-gray-700 uppercase font-bold tracking-wide">Street Soldiers</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border-b sticky top-0 z-10 shadow-sm">
        <div className="max-w-2xl mx-auto p-3">
          <div className="flex gap-2 overflow-x-auto">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap ${
                filter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
              }`}
            >
              All Cases
            </button>
            <button
              onClick={() => setFilter('trending')}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap flex items-center gap-1 ${
                filter === 'trending' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
              }`}
            >
              <TrendingUp size={16} />
              Trending
            </button>
            <button
              onClick={() => setFilter('needsHelp')}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap ${
                filter === 'needsHelp' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
              }`}
            >
              Needs Help
            </button>
            <button
              onClick={() => setFilter('fullyFunded')}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap ${
                filter === 'fullyFunded' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
              }`}
            >
              Fully Funded
            </button>
          </div>
        </div>
      </div>

      {/* Feed */}
      <div className="max-w-2xl mx-auto p-4 space-y-4">
        {filteredArrests.map((arrest) => (
          <div key={arrest.id} className="bg-white rounded-2xl shadow-2xl overflow-hidden border-4 border-orange-200 relative bg-gradient-to-br from-orange-50/50">
            <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(251,191,36,0.1)20%,transparent60%,rgba(251,191,36,0.1)100%)] animate-shimmer"></div>
            {arrest.trending && (
              <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-3 py-1 text-xs font-bold flex items-center gap-1">
              <div className="bg-gradient-to-r from-yellow-400 to-orange-500 text-black px-4 py-2 text-sm font-black uppercase flex items-center gap-2 shadow-lg animate-bounce">
                <Zap size={16} className="animate-spin" />
                TRENDING HEAT
              </div>
              </div>
            )}
            {arrest.fullyFunded && (
              <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-3 py-1 text-xs font-bold">
              <div className="bg-gradient-to-r from-emerald-500 to-green-600 text-white px-4 py-2 text-sm font-black uppercase flex items-center gap-1 shadow-lg border-b-4 border-green-400">
                <Check size={16} className="animate-pulse" />
                BAIL POSTED - WALKING FREE
              </div>
              </div>
            )}
            
            <div className="p-4">
              <div className="flex gap-4">
                <img 
                  src={arrest.image} 
                  alt="Booking photo"
                  className="w-24 h-24 rounded object-cover"
                />
                <div className="flex-1">
                  <h3 className="font-bold text-lg">{arrest.name}, {arrest.age}</h3>
                  <p className="text-sm text-orange-600 font-black flex items-center gap-2"><AlertOctagon size={16} className="drop-shadow-sm" />{arrest.charges}</p>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                    <span className="flex items-center gap-1">
                      <MapPin size={14} />
                      {arrest.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={14} />
                      {arrest.arrestTime}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 p-3 bg-gray-50 rounded">
                <p className="text-sm text-gray-700">{arrest.story}</p>
              </div>

              {/* Funding Progress */}
              <div className="mt-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-semibold text-gray-700">
                    ${arrest.raised.toFixed(0)} raised
                  </span>
                  <span className="text-gray-500">
                    Goal: ${arrest.bail}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-orange-400 via-yellow-400 to-orange-500 h-full transition-all duration-500 shadow-inner relative overflow-hidden after:absolute after:inset-0 after:bg-gradient-to-r after:from-white/20 after:to-transparent after:animate-shimmer"
                    style={{ width: `${calculateProgress(arrest)}%` }}
                  ></div>
                </div>
                <div className="flex items-center gap-1 mt-2 text-sm text-gray-600">
                  <Users size={14} />
                  <span>{arrest.supporters} supporters</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 mt-4 border-t pt-4">
                <button
                  onClick={() => handleLike(arrest.id)}
                  className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-100 rounded transition"
                >
                  <Heart size={18} className="text-red-500" />
                  <span>{arrest.likes}</span>
                </button>
                <button
                  onClick={() => setSelectedArrest(selectedArrest === arrest.id ? null : arrest.id)}
                  className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-100 rounded transition"
                >
                  <MessageCircle size={18} className="text-blue-500" />
                  <span>{comments[arrest.id]?.length || 0}</span>
                </button>
                <button
                  onClick={() => setShareModal(arrest)}
                  className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-100 rounded transition"
                >
                  <Share2 size={18} className="text-purple-500" />
                  <span>Share</span>
                </button>
              </div>

              {/* Donation Button */}
              <div className="mt-3">
                <button
                  onClick={() => setShowDonationModal(arrest)}
                  className="w-full bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-black px-6 py-4 rounded-2xl font-black text-lg transition-all transform hover:scale-105 shadow-2xl border-4 border-orange-400 flex items-center justify-center gap-3 animate-pulse disabled:opacity-50 disabled:cursor-not-allowed disabled:animate-none"
                  disabled={arrest.fullyFunded}
                >
                  <DollarSign size={20} />
                  {arrest.fullyFunded ? 'Fully Funded!' : 'Contribute Now'}
                </button>
              </div>

              {/* Comments Section */}
              {selectedArrest === arrest.id && (
                <div className="mt-4 border-t pt-4">
                  <div className="space-y-3 mb-4">
                    {comments[arrest.id]?.map((comment) => (
                      <div key={comment.id} className="bg-gray-50 p-3 rounded">
                        <div className="flex justify-between items-start mb-1">
                          <span className="font-semibold text-sm">{comment.author}</span>
                          <span className="text-xs text-gray-500">{comment.time}</span>
                        </div>
                        <p className="text-sm text-gray-700">{comment.text}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Leave a supportive comment..."
                      className="flex-1 px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                      onKeyPress={(e) => e.key === 'Enter' && handleComment(arrest.id)}
                    />
                    <button
                      onClick={() => handleComment(arrest.id)}
                      className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                    >
                      Post
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Share Modal */}
      {shareModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">Share {shareModal.name}'s Case</h3>
            
            <div className="space-y-3 mb-4">
              <button
                onClick={() => handleShare(shareModal, 'twitter')}
                className="w-full bg-blue-400 hover:bg-blue-500 text-white px-4 py-3 rounded-lg font-semibold transition"
              >
                Share on Twitter
              </button>
              <button
                onClick={() => handleShare(shareModal, 'facebook')}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg font-semibold transition"
              >
                Share on Facebook
              </button>
              <button
                onClick={() => handleShare(shareModal, 'whatsapp')}
                className="w-full bg-green-500 hover:bg-green-600 text-white px-4 py-3 rounded-lg font-semibold transition"
              >
                Share on WhatsApp
              </button>
              <button
                onClick={() => handleShare(shareModal, 'copy')}
                className="w-full bg-gray-600 hover:bg-gray-700 text-white px-4 py-3 rounded-lg font-semibold transition flex items-center justify-center gap-2"
              >
                {copied ? <Check size={18} /> : <Copy size={18} />}
                {copied ? 'Link Copied!' : 'Copy Link'}
              </button>
            </div>

            <div className="text-xs text-gray-500 p-3 bg-gray-50 rounded mb-4">
              <strong>Share URL:</strong><br />
              {getShareUrl(shareModal)}
            </div>

            <button
              onClick={() => setShareModal(null)}
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg font-semibold transition"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Donation Modal */}
      {showDonationModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">Support {showDonationModal.name}</h3>
            
            <div className="mb-4 p-3 bg-blue-50 rounded">
              <p className="text-sm text-gray-700 mb-2">{showDonationModal.story}</p>
              <p className="font-semibold text-blue-600">Bail: ${showDonationModal.bail}</p>
              <p className="text-sm text-gray-600">Raised: ${showDonationModal.raised.toFixed(0)}</p>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-semibold mb-2">Contribution Amount</label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-gray-500 text-lg">$</span>
                <input
                  type="number"
                  value={donationAmount}
                  onChange={(e) => setDonationAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full pl-8 pr-3 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-lg"
                />
              </div>
              <div className="flex gap-2 mt-2">
                {[10, 25, 50, 100].map(amount => (
                  <button
                    key={amount}
                    onClick={() => setDonationAmount(amount.toString())}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded text-sm font-semibold transition"
                  >
                    ${amount}
                  </button>
                ))}
              </div>
            </div>

            {donationAmount && !isNaN(donationAmount) && (
              <div className="mb-4 p-3 bg-gray-50 rounded text-sm">
                <div className="flex justify-between mb-1">
                  <span>Your contribution:</span>
                  <span className="font-semibold">${parseFloat(donationAmount).toFixed(2)}</span>
                </div>
                <div className="flex justify-between mb-1">
                  <span>Platform fee (10%):</span>
                  <span className="font-semibold">${(parseFloat(donationAmount) * 0.10).toFixed(2)}</span>
                </div>
                <div className="flex justify-between border-t pt-1 mt-1">
                  <span className="font-bold">To {showDonationModal.name}:</span>
                  <span className="font-bold text-green-600">${(parseFloat(donationAmount) * 0.90).toFixed(2)}</span>
                </div>
              </div>
            )}

            <button
              onClick={() => handleDonation(showDonationModal)}
              className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-4 py-3 rounded-lg font-bold transition mb-2"
            >
              Contribute Now
            </button>
            <button
              onClick={() => {
                setShowDonationModal(null);
                setDonationAmount('');
              }}
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg font-semibold transition"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Disclaimer */}
      <div className="max-w-2xl mx-auto p-4 mt-8 mb-8">
        <div className="bg-gradient-to-r from-orange-100 to-yellow-100 border-4 border-orange-400 rounded-2xl p-6 shadow-xl max-w-2xl mx-auto">
          <div className="flex items-start gap-3 mb-3">
            <AlertOctagon size={28} className="text-orange-600 flex-shrink-0 mt-0.5" />
            <h4 className="text-lg font-black text-orange-900">⚠️ LEGAL DISCLAIMER ⚠️</h4>
          </div>
          <p className="text-sm text-gray-800 leading-relaxed">
            All individuals presumed innocent. 10% platform cut. Demo only - no real funds exchanged.
          </p>
        </div>
      </div>
    </div>
  );
};

export default App;