import React, { useState, useEffect } from 'react';
import { Heart, MessageCircle, DollarSign, Clock, MapPin, Share2, Copy, Check, TrendingUp, Users } from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryClient } from './rpc-client';

// Helper to format time ago
const formatTimeAgo = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 60) return `${diffMins} minutes ago`;
  if (diffHours < 24) return `${diffHours} hours ago`;
  return `${diffDays} days ago`;
};

// Helper to generate placeholder image
const generatePlaceholderImage = (name: string) => {
  const initials = name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Crect fill='%23ddd' width='200' height='200'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='0.3em' fill='%23666' font-size='20'%3E${initials}%3C/text%3E%3C/svg%3E`;
};

// Helper to estimate bail amount (since Jailbase doesn't provide it)
const estimateBail = (charges: string) => {
  const lower = charges.toLowerCase();
  if (lower.includes('felony') || lower.includes('assault') || lower.includes('weapon')) {
    return Math.floor(Math.random() * 5000) + 5000; // $5k-$10k
  }
  if (lower.includes('dui') || lower.includes('dwi')) {
    return Math.floor(Math.random() * 2000) + 1000; // $1k-$3k
  }
  if (lower.includes('warrant') || lower.includes('failure to appear')) {
    return Math.floor(Math.random() * 3000) + 1000; // $1k-$4k
  }
  return Math.floor(Math.random() * 1500) + 250; // $250-$1750
};

const App = () => {
  const [selectedArrest, setSelectedArrest] = useState<string | null>(null);
  const [newComment, setNewComment] = useState('');
  const [shareModal, setShareModal] = useState<any>(null);
  const [copied, setCopied] = useState(false);
  const [donationAmount, setDonationAmount] = useState('');
  const [showDonationModal, setShowDonationModal] = useState<any>(null);
  const [filter, setFilter] = useState('all');
  const reactQueryClient = useQueryClient();

  // Live query for cases - updates in real-time
  const { data: cases = [] } = useQuery(
    queryClient.bailstream.live.list.experimental_liveOptions()
  );

  // Live query for stats - updates in real-time
  const { data: stats } = useQuery(
    queryClient.bailstream.live.stats.experimental_liveOptions()
  );

  // Load recent arrests and create cases on mount
  // Try unified API first (with API key), then fallback to mock data
  const { mutate: loadRecentArrests, isPending: isLoadingRecent, error: apiError } = useMutation(
    queryClient.arrestApi.recent.mutationOptions()
  );
  
  // Fallback to mock data if API fails
  const { mutate: loadMockArrests } = useMutation(
    queryClient.mockArrests.recent.mutationOptions()
  );

  const { mutate: createCase } = useMutation(
    queryClient.bailstream.createCase.mutationOptions()
  );

  // Create demo cases as fallback
  const createDemoCases = React.useCallback(() => {
    const demoArrests = [
      {
        arrestId: 'demo-1',
        name: 'Marcus J.',
        age: 32,
        charges: 'Marijuana possession - Misdemeanor',
        location: 'Brooklyn, NY',
        bail: 2500,
        story: 'Arrested for possessing a small amount of cannabis for personal use. Works as a delivery driver. Has young daughter who needs him home.',
        category: 'misdemeanor',
        image: generatePlaceholderImage('Marcus J.'),
        bookingDate: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
      },
      {
        arrestId: 'demo-2',
        name: 'Tina W.',
        age: 42,
        charges: 'Protest-related trespassing',
        location: 'Portland, OR',
        bail: 5000,
        story: 'Community organizer arrested during peaceful demonstration. Mother of three. Local teacher who helps at-risk youth in her free time.',
        category: 'non-violent',
        image: generatePlaceholderImage('Tina W.'),
        bookingDate: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      },
      {
        arrestId: 'demo-3',
        name: 'Robert C.',
        age: 55,
        charges: 'Homelessness ordinance violation',
        location: 'Los Angeles, CA',
        bail: 1500,
        story: 'Veteran experiencing homelessness. Arrested for sleeping in public space. Seeking shelter and job opportunities through local programs.',
        category: 'non-violent',
        image: generatePlaceholderImage('Robert C.'),
        bookingDate: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      },
      {
        arrestId: 'demo-4',
        name: 'Maria L.',
        age: 25,
        charges: 'Traffic warrant - Failure to appear',
        location: 'Houston, TX',
        bail: 3000,
        story: 'Single mother missed court date for traffic ticket due to childcare issues. Works two jobs to support her family.',
        category: 'warrant',
        image: generatePlaceholderImage('Maria L.'),
        bookingDate: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
      },
      {
        arrestId: 'demo-5',
        name: 'James K.',
        age: 28,
        charges: 'Minor theft - First offense',
        location: 'Chicago, IL',
        bail: 4000,
        story: 'College student struggling with food insecurity. Took groceries from store to feed himself and roommates. No prior record.',
        category: 'theft',
        image: generatePlaceholderImage('James K.'),
        bookingDate: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
      },
    ];

    // Add initial donations and likes for demo cases
    const enhancedCases = demoArrests.map(arrest => ({
      ...arrest,
      raised: Math.round(Math.max(arrest.bail * 0.4, arrest.bail * Math.random())), // Start with 40-100% raised
      likes: Math.floor(5 + Math.random() * 15), // Random likes between 5-20
      supporters: Math.floor(3 + Math.random() * 10), // Random supporters
    }));

    enhancedCases.forEach((arrest) => {
      createCase(arrest);
    });
  }, [createCase]);

  // Load recent arrests on mount
  useEffect(() => {
    // Only load if we don't have any cases yet
    if (cases.length === 0) {
      loadRecentArrests({ limit: 20 }, {
        onSuccess: (data) => {
          console.log('🔍 API Response:', { 
            success: data.success, 
            recordCount: data.records?.length || 0,
            error: data.error,
            provider: data.provider 
          });
          
          if (data.success && data.records && data.records.length > 0) {
            console.log('✅ Using real arrest data from', data.provider);
            // Create cases from real arrests
            data.records.forEach((record: any) => {
              createCase({
                arrestId: record.id,
                name: record.name,
                age: record.age,
                charges: record.charges,
                location: `${record.county}, ${record.state}`,
                bail: estimateBail(record.charges),
                story: `Arrested on ${record.booking_date}. ${record.charges}.`,
                category: record.charges.toLowerCase().includes('felony') ? 'felony' : 'misdemeanor',
                image: record.mugshot || generatePlaceholderImage(record.name),
                bookingDate: record.booking_date,
              });
            });
          } else {
            // If API failed or no records, try mock data
            console.warn('⚠️ Arrest API returned no data, using mock data');
            if (data.error) {
              console.error('❌ API Error:', data.error);
            }
            loadMockArrests({ limit: 20 }, {
              onSuccess: (mockData) => {
                if (mockData.records && mockData.records.length > 0) {
                  mockData.records.forEach((record: any) => {
                    createCase({
                      arrestId: record.id,
                      name: record.name,
                      age: record.age,
                      charges: record.charges,
                      location: `${record.county}, ${record.state}`,
                      bail: estimateBail(record.charges),
                      story: `Arrested on ${record.booking_date}. ${record.charges}.`,
                      category: record.charges.toLowerCase().includes('felony') ? 'felony' : 'misdemeanor',
                      image: record.mugshot || generatePlaceholderImage(record.name),
                      bookingDate: record.booking_date,
                    });
                  });
                }
              },
            });
          }
        },
        onError: (error: any) => {
          console.error('Failed to load arrests from JailBase:', error);
          // Fallback to mock data
          loadMockArrests({ limit: 20 }, {
            onSuccess: (mockData) => {
              if (mockData.records && mockData.records.length > 0) {
                mockData.records.forEach((record: any) => {
                  createCase({
                    arrestId: record.id,
                    name: record.name,
                    age: record.age,
                    charges: record.charges,
                    location: `${record.county}, ${record.state}`,
                    bail: estimateBail(record.charges),
                    story: `Arrested on ${record.booking_date}. ${record.charges}.`,
                    category: record.charges.toLowerCase().includes('felony') ? 'felony' : 'misdemeanor',
                    image: record.mugshot || generatePlaceholderImage(record.name),
                    bookingDate: record.booking_date,
                  });
                });
              }
            },
          });
        },
      });
    }
  }, [cases.length, loadRecentArrests, loadMockArrests, createCase]);


  // Mutations for interactions
  const { mutate: likeCase } = useMutation(
    queryClient.bailstream.likeCase.mutationOptions()
  );

  const { mutate: addDonation } = useMutation(
    queryClient.bailstream.addDonation.mutationOptions()
  );

  const { mutate: addComment } = useMutation(
    queryClient.bailstream.addComment.mutationOptions()
  );

  // Query comments for selected case
  const { data: comments = [] } = useQuery({
    ...queryClient.bailstream.getComments.queryOptions(selectedArrest || ''),
    enabled: !!selectedArrest,
  });

  const handleLike = (caseId: string) => {
    likeCase(caseId);
  };

  const handleComment = (caseId: string) => {
    if (!newComment.trim()) return;
    
    addComment({
      caseId,
      author: "Anonymous User",
      text: newComment,
    }, {
      onSuccess: () => {
        setNewComment('');
        // Refetch comments to show the new one
        reactQueryClient.invalidateQueries({
          queryKey: queryClient.bailstream.getComments.buildQueryKey({
            input: caseId
          })
        });
      },
    });
  };

  const handleDonation = (case_: any) => {
    if (!donationAmount || isNaN(parseFloat(donationAmount))) {
      alert('Please enter a valid amount');
      return;
    }

    const amount = parseFloat(donationAmount);
    
    addDonation({
      caseId: case_.id,
      amount,
      donorName: "Anonymous Donor",
    }, {
      onSuccess: () => {
        setDonationAmount('');
        setShowDonationModal(null);
        alert('Thank you for your contribution!');
      },
      onError: (error: any) => {
        alert(`Error: ${error.message}`);
      },
    });
  };

  const getShareUrl = (case_: any) => {
    return `${window.location.origin}/?case=${case_.id}`;
  };

  const handleShare = (case_: any, platform: string) => {
    const url = getShareUrl(case_);
    const text = `Help ${case_.name} - ${case_.charges}. $${case_.raised.toFixed(0)} of $${case_.bail} raised.`;
    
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

  // Determine trending cases (cases with most activity)
  const casesWithTrending = cases.map(case_ => ({
    ...case_,
    trending: case_.likes > 10 || case_.supporters > 15,
  }));

  const filteredCases = casesWithTrending.filter(case_ => {
    if (filter === 'all') return true;
    if (filter === 'trending') return case_.trending;
    if (filter === 'needsHelp') return case_.raised < case_.bail;
    if (filter === 'fullyFunded') return case_.fullyFunded;
    return true;
  });

  const calculateProgress = (case_: any) => {
    return Math.min((case_.raised / case_.bail) * 100, 100);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 shadow-lg">
        <h1 className="text-2xl font-bold">BailOut</h1>
        <p className="text-sm text-blue-100 mt-1">Real-time bail assistance platform</p>
      </div>

      {/* Live indicator */}
      <div className="bg-red-500 text-white px-4 py-2 flex items-center gap-2">
        <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
        <span className="font-semibold">LIVE FEED</span>
      </div>

      {/* Platform Stats */}
      <div className="bg-white border-b">
        <div className="max-w-2xl mx-auto p-4">
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-green-600">
                ${stats?.totalRaised?.toLocaleString() || '0'}
              </div>
              <div className="text-xs text-gray-600">Total Raised</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600">
                {stats?.peopleBailed || 0}
              </div>
              <div className="text-xs text-gray-600">People Bailed</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">
                {stats?.activeSupport || 0}
              </div>
              <div className="text-xs text-gray-600">Active Supporters</div>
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

      {/* Info Message */}
      {cases.length > 0 && (
        <div className="max-w-2xl mx-auto p-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
            <p className="text-sm text-green-800">
              <strong>Demo Mode:</strong> Showing realistic mock data for presentation purposes. BailOut connects to real arrest APIs 
              (like JailBase, ArrestAPI, or DataDoesIt) to provide actual cases needing community support.
            </p>
          </div>
        </div>
      )}

      {/* Loading State */}
      {isLoadingRecent && cases.length === 0 && (
        <div className="max-w-2xl mx-auto p-4">
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            <p className="mt-2 text-gray-600">Loading recent arrests...</p>
          </div>
        </div>
      )}

      {/* Feed */}
      <div className="max-w-2xl mx-auto p-4 space-y-4">
        {filteredCases.length === 0 && !isLoadingRecent && (
          <div className="text-center py-8 text-gray-500">
            No cases found. Recent arrests will appear here automatically.
          </div>
        )}
        
        {filteredCases.map((case_) => (
          <div key={case_.id} className="bg-white rounded-lg shadow-md overflow-hidden">
            {case_.trending && (
              <div className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-3 py-1 text-xs font-bold flex items-center gap-1">
                <TrendingUp size={14} />
                TRENDING NOW
              </div>
            )}
            {case_.fullyFunded && (
              <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-3 py-1 text-xs font-bold">
                ✓ FULLY FUNDED - Processing Release
              </div>
            )}
            
            <div className="p-4">
              <div className="flex gap-4">
                <img 
                  src={case_.image || generatePlaceholderImage(case_.name)} 
                  alt="Booking photo"
                  className="w-24 h-24 rounded object-cover"
                />
                <div className="flex-1">
                  <h3 className="font-bold text-lg">
                    {case_.name}{case_.age ? `, ${case_.age}` : ''}
                  </h3>
                  <p className="text-sm text-red-600 font-semibold">{case_.charges}</p>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                    <span className="flex items-center gap-1">
                      <MapPin size={14} />
                      {case_.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={14} />
                      {formatTimeAgo(case_.arrestTime)}
                    </span>
                  </div>
                </div>
              </div>

              {case_.story && (
                <div className="mt-4 p-3 bg-gray-50 rounded">
                  <p className="text-sm text-gray-700">{case_.story}</p>
                </div>
              )}

              {/* Funding Progress */}
              <div className="mt-4">
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-semibold text-gray-700">
                    ${case_.raised.toFixed(0)} raised
                  </span>
                  <span className="text-gray-500">
                    Goal: ${case_.bail}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                  <div 
                    className="bg-gradient-to-r from-green-500 to-emerald-500 h-full transition-all duration-500"
                    style={{ width: `${calculateProgress(case_)}%` }}
                  ></div>
                </div>
                <div className="flex items-center gap-1 mt-2 text-sm text-gray-600">
                  <Users size={14} />
                  <span>{case_.supporters} supporters</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 mt-4 border-t pt-4">
                <button
                  onClick={() => handleLike(case_.id)}
                  className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-100 rounded transition"
                >
                  <Heart size={18} className="text-red-500" />
                  <span>{case_.likes}</span>
                </button>
                <button
                  onClick={() => setSelectedArrest(selectedArrest === case_.id ? null : case_.id)}
                  className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-100 rounded transition"
                >
                  <MessageCircle size={18} className="text-blue-500" />
                  <span>{Array.isArray(comments) ? comments.length : 0}</span>
                </button>
                <button
                  onClick={() => setShareModal(case_)}
                  className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-100 rounded transition"
                >
                  <Share2 size={18} className="text-purple-500" />
                  <span>Share</span>
                </button>
              </div>

              {/* Donation Button */}
              <div className="mt-3">
                <button
                  onClick={() => setShowDonationModal(case_)}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-4 py-3 rounded-lg font-bold transition flex items-center justify-center gap-2 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={case_.fullyFunded}
                >
                  <DollarSign size={20} />
                  {case_.fullyFunded ? 'Fully Funded!' : 'Contribute Now'}
                </button>
              </div>

              {/* Comments Section */}
              {selectedArrest === case_.id && (
                <div className="mt-4 border-t pt-4">
                  <div className="space-y-3 mb-4">
                    {Array.isArray(comments) ? comments.map((comment: any) => (
                      <div key={comment.id} className="bg-gray-50 p-3 rounded">
                        <div className="flex justify-between items-start mb-1">
                          <span className="font-semibold text-sm">{comment.author}</span>
                          <span className="text-xs text-gray-500">{comment.time || formatTimeAgo(comment.createdAt)}</span>
                        </div>
                        <p className="text-sm text-gray-700">{comment.text}</p>
                      </div>
                    )) : null}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Leave a supportive comment..."
                      className="flex-1 px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                      onKeyPress={(e) => e.key === 'Enter' && handleComment(case_.id)}
                    />
                    <button
                      onClick={() => handleComment(case_.id)}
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
              {showDonationModal.story && (
                <p className="text-sm text-gray-700 mb-2">{showDonationModal.story}</p>
              )}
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

            {donationAmount && !isNaN(parseFloat(donationAmount)) && (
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
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-xs text-gray-600">
            <strong>Important:</strong> All individuals are presumed innocent until proven guilty. 
            10% platform fee applies to all contributions. Funds are held securely and released to verified bail bond services. 
            This is a demonstration app.
          </p>
        </div>
      </div>
    </div>
  );
};

export default App;
