import React, { useState, useEffect } from 'react';
import { Heart, MessageCircle, DollarSign, Clock, MapPin, Share2, Copy, Check, TrendingUp, Users } from 'lucide-react';

const App = () => {
  const [arrests, setArrests] = useState([]);
  const [selectedArrest, setSelectedArrest] = useState(null);
  const [comments, setComments] = useState({});
  const [newComment, setNewComment] = useState('');
  const [shareModal, setShareModal] = useState(null);
  const [copied, setCopied] = useState(false);
  const [donationAmount, setDonationAmount] = useState('');
  const [showDonationModal, setShowDonationModal] = useState(null);
  const [filter, setFilter] = useState('all');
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
    mockArrests.forEach(arrest =&gt; {
      initialComments[arrest.id] = [
        { id: 1, author: "Community Member", text: "Hope everything works out", time: "1h ago" }
      ];
    });
    setComments(initialComments);
  }, []);

  const handleLike = (id) =&gt; {
    setArrests(arrests.map(arrest =&gt; 
      arrest.id === id ? { ...arrest, likes: arrest.likes + 1 } : arrest
    ));
  };

  const handleComment = (arrestId) =&gt; {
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

  const handleDonation = (arrest) =&gt; {
    if (!donationAmount || isNaN(donationAmount)) {
      alert('Please enter a valid amount');
      return;
    }

    const amount = parseFloat(donationAmount);
    const platformFee = amount * 0.10;
    const netAmount = amount - platformFee;

    alert(
      `Donation processed!\n\n` +
      `Total: $${amount.toFixed(2)}\n` +
      `Platform fee (10%): $${platformFee.toFixed(2)}\n` +
      `To ${arrest.name}: $${netAmount.toFixed(2)}\n\n` +
      `Thank you for your support!`
    );

    setArrests(arrests.map(a =&gt; 
      a.id === arrest.id 
        ? { 
            ...a, 
            raised: a.raised + netAmount,
            supporters: a.supporters + 1,
            fullyFunded: (a.raised + netAmount) &gt;= a.bail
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

  const getShareUrl = (arrest) =&gt; {
    return `${window.location.origin}/?arrest=${arrest.id}`;
  };

  const handleShare = (arrest, platform) =&gt; {
    const url = getShareUrl(arrest);
    const text = `Help ${arrest.name} - ${arrest.charges}. $${arrest.raised} of $${arrest.bail} raised.`;
    
    switch(platform) {
      case 'copy':
        navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() =&gt; setCopied(false), 2000);
        break;
      case 'twitter':
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&amp;url=${encodeURIComponent(url)}`);
        break;
      case 'facebook':
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`);
        break;
      case 'whatsapp':
        window.open(`https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`);
        break;
    }
  };

  const filteredArrests = arrests.filter(arrest =&gt; {
    if (filter === 'all') return true;
    if (filter === 'trending') return arrest.trending;
    if (filter === 'needsHelp') return arrest.raised &lt; arrest.bail;
    if (filter === 'fullyFunded') return arrest.fullyFunded;
    return true;
  });

  const calculateProgress = (arrest) =&gt; {
    return Math.min((arrest.raised / arrest.bail) * 100, 100);
  };

  return (
    &lt;div className="min-h-screen bg-gray-50"&gt;
      {/* Header */}
      &lt;div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-4 shadow-lg"&gt;
        &lt;h1 className="text-2xl font-bold"&gt;BailStream&lt;/h1&gt;
        &lt;p className="text-sm text-blue-100 mt-1"&gt;Real-time bail assistance platform&lt;/p&gt;
      &lt;/div&gt;

      {/* Live indicator */}
      &lt;div className="bg-red-500 text-white px-4 py-2 flex items-center gap-2"&gt;
        &lt;div className="w-3 h-3 bg-white rounded-full animate-pulse"&gt;&lt;/div&gt;
        &lt;span className="font-semibold"&gt;LIVE FEED&lt;/span&gt;
      &lt;/div&gt;

      {/* Platform Stats */}
      &lt;div className="bg-white border-b"&gt;
        &lt;div className="max-w-2xl mx-auto p-4"&gt;
          &lt;div className="grid grid-cols-3 gap-4 text-center"&gt;
            &lt;div&gt;
              &lt;div className="text-2xl font-bold text-green-600"&gt;${stats.totalRaised.toLocaleString()}&lt;/div&gt;
              &lt;div className="text-xs text-gray-600"&gt;Total Raised&lt;/div&gt;
            &lt;/div&gt;
            &lt;div&gt;
              &lt;div className="text-2xl font-bold text-blue-600"&gt;{stats.peopleBailed}&lt;/div&gt;
              &lt;div className="text-xs text-gray-600"&gt;People Bailed&lt;/div&gt;
            &lt;/div&gt;
            &lt;div&gt;
              &lt;div className="text-2xl font-bold text-purple-600"&gt;{stats.activeSupport}&lt;/div&gt;
              &lt;div className="text-xs text-gray-600"&gt;Active Supporters&lt;/div&gt;
            &lt;/div&gt;
          &lt;/div&gt;
        &lt;/div&gt;
      &lt;/div&gt;

      {/* Filters */}
      &lt;div className="bg-white border-b sticky top-0 z-10 shadow-sm"&gt;
        &lt;div className="max-w-2xl mx-auto p-3"&gt;
          &lt;div className="flex gap-2 overflow-x-auto"&gt;
            &lt;button
              onClick={() =&gt; setFilter('all')}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap ${
                filter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
              }`}
            &gt;
              All Cases
            &lt;/button&gt;
            &lt;button
              onClick={() =&gt; setFilter('trending')}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap flex items-center gap-1 ${
                filter === 'trending' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
              }`}
            &gt;
              &lt;TrendingUp size={16} /&gt;
              Trending
            &lt;/button&gt;
            &lt;button
              onClick={() =&gt; setFilter('needsHelp')}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap ${
                filter === 'needsHelp' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
              }`}
            &gt;
              Needs Help
            &lt;/button&gt;
            &lt;button
              onClick={() =&gt; setFilter('fullyFunded')}
              className={`px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap ${
                filter === 'fullyFunded' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700'
              }`}
            &gt;
              Fully Funded
            &lt;/button&gt;
          &lt;/div&gt;
        &lt;/div&gt;
      &lt;/div&gt;

      {/* Feed */}
      &lt;div className="max-w-2xl mx-auto p-4 space-y-4"&gt;
        {filteredArrests.map((arrest) =&gt; (
          &lt;div key={arrest.id} className="bg-white rounded-lg shadow-md overflow-hidden"&gt;
            {arrest.trending &amp;&amp; (
              &lt;div className="bg-gradient-to-r from-orange-500 to-red-500 text-white px-3 py-1 text-xs font-bold flex items-center gap-1"&gt;
                &lt;TrendingUp size={14} /&gt;
                TRENDING NOW
              &lt;/div&gt;
            )}
            {arrest.fullyFunded &amp;&amp; (
              &lt;div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-3 py-1 text-xs font-bold"&gt;
                ✓ FULLY FUNDED - Processing Release
              &lt;/div&gt;
            )}
            
            &lt;div className="p-4"&gt;
              &lt;div className="flex gap-4"&gt;
                &lt;img 
                  src={arrest.image} 
                  alt="Booking photo"
                  className="w-24 h-24 rounded object-cover"
                /&gt;
                &lt;div className="flex-1"&gt;
                  &lt;h3 className="font-bold text-lg"&gt;{arrest.name}, {arrest.age}&lt;/h3&gt;
                  &lt;p className="text-sm text-red-600 font-semibold"&gt;{arrest.charges}&lt;/p&gt;
                  &lt;div className="flex items-center gap-4 mt-2 text-sm text-gray-600"&gt;
                    &lt;span className="flex items-center gap-1"&gt;
                      &lt;MapPin size={14} /&gt;
                      {arrest.location}
                    &lt;/span&gt;
                    &lt;span className="flex items-center gap-1"&gt;
                      &lt;Clock size={14} /&gt;
                      {arrest.arrestTime}
                    &lt;/span&gt;
                  &lt;/div&gt;
                &lt;/div&gt;
              &lt;/div&gt;

              &lt;div className="mt-4 p-3 bg-gray-50 rounded"&gt;
                &lt;p className="text-sm text-gray-700"&gt;{arrest.story}&lt;/p&gt;
              &lt;/div&gt;

              {/* Funding Progress */}
              &lt;div className="mt-4"&gt;
                &lt;div className="flex justify-between text-sm mb-2"&gt;
                  &lt;span className="font-semibold text-gray-700"&gt;
                    ${arrest.raised.toFixed(0)} raised
                  &lt;/span&gt;
                  &lt;span className="text-gray-500"&gt;
                    Goal: ${arrest.bail}
                  &lt;/span&gt;
                &lt;/div&gt;
                &lt;div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden"&gt;
                  &lt;div 
                    className="bg-gradient-to-r from-green-500 to-emerald-500 h-full transition-all duration-500"
                    style={{ width: `${calculateProgress(arrest)}%` }}
                  &gt;&lt;/div&gt;
                &lt;/div&gt;
                &lt;div className="flex items-center gap-1 mt-2 text-sm text-gray-600"&gt;
                  &lt;Users size={14} /&gt;
                  &lt;span&gt;{arrest.supporters} supporters&lt;/span&gt;
                &lt;/div&gt;
              &lt;/div&gt;

              {/* Actions */}
              &lt;div className="flex gap-2 mt-4 border-t pt-4"&gt;
                &lt;button
                  onClick={() =&gt; handleLike(arrest.id)}
                  className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-100 rounded transition"
                &gt;
                  &lt;Heart size={18} className="text-red-500" /&gt;
                  &lt;span&gt;{arrest.likes}&lt;/span&gt;
                &lt;/button&gt;
                &lt;button
                  onClick={() =&gt; setSelectedArrest(selectedArrest === arrest.id ? null : arrest.id)}
                  className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-100 rounded transition"
                &gt;
                  &lt;MessageCircle size={18} className="text-blue-500" /&gt;
                  &lt;span&gt;{comments[arrest.id]?.length || 0}&lt;/span&gt;
                &lt;/button&gt;
                &lt;button
                  onClick={() =&gt; setShareModal(arrest)}
                  className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-100 rounded transition"
                &gt;
                  &lt;Share2 size={18} className="text-purple-500" /&gt;
                  &lt;span&gt;Share&lt;/span&gt;
                &lt;/button&gt;
              &lt;/div&gt;

              {/* Donation Button */}
              &lt;div className="mt-3"&gt;
                &lt;button
                  onClick={() =&gt; setShowDonationModal(arrest)}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-4 py-3 rounded-lg font-bold transition flex items-center justify-center gap-2 shadow-lg"
                  disabled={arrest.fullyFunded}
                &gt;
                  &lt;DollarSign size={20} /&gt;
                  {arrest.fullyFunded ? 'Fully Funded!' : 'Contribute Now'}
                &lt;/button&gt;
              &lt;/div&gt;

              {/* Comments Section */}
              {selectedArrest === arrest.id &amp;&amp; (
                &lt;div className="mt-4 border-t pt-4"&gt;
                  &lt;div className="space-y-3 mb-4"&gt;
                    {comments[arrest.id]?.map((comment) =&gt; (
                      &lt;div key={comment.id} className="bg-gray-50 p-3 rounded"&gt;
                        &lt;div className="flex justify-between items-start mb-1"&gt;
                          &lt;span className="font-semibold text-sm"&gt;{comment.author}&lt;/span&gt;
                          &lt;span className="text-xs text-gray-500"&gt;{comment.time}&lt;/span&gt;
                        &lt;/div&gt;
                        &lt;p className="text-sm text-gray-700"&gt;{comment.text}&lt;/p&gt;
                      &lt;/div&gt;
                    ))}
                  &lt;/div&gt;
                  &lt;div className="flex gap-2"&gt;
                    &lt;input
                      type="text"
                      value={newComment}
                      onChange={(e) =&gt; setNewComment(e.target.value)}
                      placeholder="Leave a supportive comment..."
                      className="flex-1 px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                      onKeyPress={(e) =&gt; e.key === 'Enter' &amp;&amp; handleComment(arrest.id)}
                    /&gt;
                    &lt;button
                      onClick={() =&gt; handleComment(arrest.id)}
                      className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
                    &gt;
                      Post
                    &lt;/button&gt;
                  &lt;/div&gt;
                &lt;/div&gt;
              )}
            &lt;/div&gt;
          &lt;/div&gt;
        ))}
      &lt;/div&gt;

      {/* Share Modal */}
      {shareModal &amp;&amp; (
        &lt;div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"&gt;
          &lt;div className="bg-white rounded-lg p-6 max-w-md w-full"&gt;
            &lt;h3 className="text-xl font-bold mb-4"&gt;Share {shareModal.name}'s Case&lt;/h3&gt;
            
            &lt;div className="space-y-3 mb-4"&gt;
              &lt;button
                onClick={() =&gt; handleShare(shareModal, 'twitter')}
                className="w-full bg-blue-400 hover:bg-blue-500 text-white px-4 py-3 rounded-lg font-semibold transition"
              &gt;
                Share on Twitter
              &lt;/button&gt;
              &lt;button
                onClick={() =&gt; handleShare(shareModal, 'facebook')}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg font-semibold transition"
              &gt;
                Share on Facebook
              &lt;/button&gt;
              &lt;button
                onClick={() =&gt; handleShare(shareModal, 'whatsapp')}
                className="w-full bg-green-500 hover:bg-green-600 text-white px-4 py-3 rounded-lg font-semibold transition"
              &gt;
                Share on WhatsApp
              &lt;/button&gt;
              &lt;button
                onClick={() =&gt; handleShare(shareModal, 'copy')}
                className="w-full bg-gray-600 hover:bg-gray-700 text-white px-4 py-3 rounded-lg font-semibold transition flex items-center justify-center gap-2"
              &gt;
                {copied ? &lt;Check size={18} /&gt; : &lt;Copy size={18} /&gt;}
                {copied ? 'Link Copied!' : 'Copy Link'}
              &lt;/button&gt;
            &lt;/div&gt;

            &lt;div className="text-xs text-gray-500 p-3 bg-gray-50 rounded mb-4"&gt;
              &lt;strong&gt;Share URL:&lt;/strong&gt;&lt;br /&gt;
              {getShareUrl(shareModal)}
            &lt;/div&gt;

            &lt;button
              onClick={() =&gt; setShareModal(null)}
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg font-semibold transition"
            &gt;
              Close
            &lt;/button&gt;
          &lt;/div&gt;
        &lt;/div&gt;
      )}

      {/* Donation Modal */}
      {showDonationModal &amp;&amp; (
        &lt;div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"&gt;
          &lt;div className="bg-white rounded-lg p-6 max-w-md w-full"&gt;
            &lt;h3 className="text-xl font-bold mb-4"&gt;Support {showDonationModal.name}&lt;/h3&gt;
            
            &lt;div className="mb-4 p-3 bg-blue-50 rounded"&gt;
              &lt;p className="text-sm text-gray-700 mb-2"&gt;{showDonationModal.story}&lt;/p&gt;
              &lt;p className="font-semibold text-blue-600"&gt;Bail: ${showDonationModal.bail}&lt;/p&gt;
              &lt;p className="text-sm text-gray-600"&gt;Raised: ${showDonationModal.raised.toFixed(0)}&lt;/p&gt;
            &lt;/div&gt;

            &lt;div className="mb-4"&gt;
              &lt;label className="block text-sm font-semibold mb-2"&gt;Contribution Amount&lt;/label&gt;
              &lt;div className="relative"&gt;
                &lt;span className="absolute left-3 top-3 text-gray-500 text-lg"&gt;$&lt;/span&gt;
                &lt;input
                  type="number"
                  value={donationAmount}
                  onChange={(e) =&gt; setDonationAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full pl-8 pr-3 py-3 border-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-lg"
                /&gt;
              &lt;/div&gt;
              &lt;div className="flex gap-2 mt-2"&gt;
                {[10, 25, 50, 100].map(amount =&gt; (
                  &lt;button
                    key={amount}
                    onClick={() =&gt; setDonationAmount(amount.toString())}
                    className="flex-1 bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded text-sm font-semibold transition"
                  &gt;
                    ${amount}
                  &lt;/button&gt;
                ))}
              &lt;/div&gt;
            &lt;/div&gt;

            {donationAmount &amp;&amp; !isNaN(donationAmount) &amp;&amp; (
              &lt;div className="mb-4 p-3 bg-gray-50 rounded text-sm"&gt;
                &lt;div className="flex justify-between mb-1"&gt;
                  &lt;span&gt;Your contribution:&lt;/span&gt;
                  &lt;span className="font-semibold"&gt;${parseFloat(donationAmount).toFixed(2)}&lt;/span&gt;
                &lt;/div&gt;
                &lt;div className="flex justify-between mb-1"&gt;
                  &lt;span&gt;Platform fee (10%):&lt;/span&gt;
                  &lt;span className="font-semibold"&gt;${(parseFloat(donationAmount) * 0.10).toFixed(2)}&lt;/span&gt;
                &lt;/div&gt;
                &lt;div className="flex justify-between border-t pt-1 mt-1"&gt;
                  &lt;span className="font-bold"&gt;To {showDonationModal.name}:&lt;/span&gt;
                  &lt;span className="font-bold text-green-600"&gt;${(parseFloat(donationAmount) * 0.90).toFixed(2)}&lt;/span&gt;
                &lt;/div&gt;
              &lt;/div&gt;
            )}

            &lt;button
              onClick={() =&gt; handleDonation(showDonationModal)}
              className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white px-4 py-3 rounded-lg font-bold transition mb-2"
            &gt;
              Contribute Now
            &lt;/button&gt;
            &lt;button
              onClick={() =&gt; {
                setShowDonationModal(null);
                setDonationAmount('');
              }}
              className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 px-4 py-2 rounded-lg font-semibold transition"
            &gt;
              Cancel
            &lt;/button&gt;
          &lt;/div&gt;
        &lt;/div&gt;
      )}

      {/* Disclaimer */}
      &lt;div className="max-w-2xl mx-auto p-4 mt-8 mb-8"&gt;
        &lt;div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4"&gt;
          &lt;p className="text-xs text-gray-600"&gt;
            &lt;strong&gt;Important:&lt;/strong&gt; All individuals are presumed innocent until proven guilty. 
            10% platform fee applies to all contributions. Funds are held securely and released to verified bail bond services. 
            This is a demonstration app.
          &lt;/p&gt;
        &lt;/div&gt;
      &lt;/div&gt;
    &lt;/div&gt;
  );
};

export default App;;
