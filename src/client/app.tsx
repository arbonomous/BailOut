/**
 * Main App Component
 * Refactored to use organized components and utilities
 */

// React and third-party imports
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Heart } from 'lucide-react';
import { PublicKey } from '@solana/web3.js';

// Components
import { DonationModalCrypto } from './components/DonationModalCrypto';
import { Header } from './components/Header';
import { StatsBar } from './components/StatsBar';
import { FilterBar } from './components/FilterBar';
import { CaseCard } from './components/CaseCard';
import { ShareModal } from './components/ShareModal';

// Hooks
import {
  useBailCases,
  useBailStats,
  useCreateCase,
  useLikeCase,
  useAddComment,
  useComments,
  useLoadRecentArrests,
  useLoadMockArrests,
  useLoadFreeArrests,
  useLoadScraperArrests,
} from './hooks/useBailCases';
import { useBailoutProgram } from './hooks/useBailoutProgram';

// Utils
import {
  createDemoArrests,
  enhanceDemoCase,
  handleArrestApiResponse,
} from './utils';
import { logger } from './utils/logger';

// Types and constants
import { BailCase, FilterType } from './types';
import { TRENDING_THRESHOLDS, SOLANA_CONFIG } from './constants';

const App = () => {
  const [selectedArrest, setSelectedArrest] = useState<string | null>(null);
  const [newComment, setNewComment] = useState('');
  const [shareModal, setShareModal] = useState<BailCase | null>(null);
  const [copied, setCopied] = useState(false);
  const [showDonationModal, setShowDonationModal] = useState<BailCase | null>(null);
  const [filter, setFilter] = useState<FilterType>('all');
  const reactQueryClient = useQueryClient();

  // Data hooks
  const cases = useBailCases();
  const stats = useBailStats();
  
  // Debug: Log cases to see what we're getting
  useEffect(() => {
    logger.info('Cases in state:', { count: cases.length, cases });
  }, [cases]);
  const comments = useComments(selectedArrest);

  // Mutation hooks
  const { mutate: createCase } = useCreateCase();
  const { mutate: likeCase } = useLikeCase();
  const { mutate: addComment } = useAddComment();
  const { mutate: loadRecentArrests, isPending: isLoadingRecent } = useLoadRecentArrests();
  const { mutate: loadMockArrests } = useLoadMockArrests();
  const { mutate: loadFreeArrests, isPending: isLoadingFree } = useLoadFreeArrests();
  const { mutate: loadScraperArrests, isPending: isLoadingScraper } = useLoadScraperArrests();
  const { program: bailoutProgram } = useBailoutProgram();

  // Create a campaign on-chain after a case is created server-side
  const createOnChainCampaign = useCallback(
    async (caseData: { id: string; bail: number; name: string }) => {
      if (!bailoutProgram) return;
      try {
        // Use the case bail amount as the target, convert to SOL
        const targetSol = Math.round(caseData.bail);
        if (targetSol <= 0) return;
        await bailoutProgram.createCampaign(caseData.id, targetSol, new PublicKey(SOLANA_CONFIG.DEFAULT_TREASURY_WALLET));
        logger.info('On-chain campaign created for case:', caseData.id);
      } catch (err) {
        logger.warn('Failed to create on-chain campaign (non-fatal):', err);
      }
    },
    [bailoutProgram]
  );

  // Create demo cases as fallback
  const createDemoCases = useCallback(() => {
    const demoArrests = createDemoArrests();
    const enhancedCases = demoArrests.map(enhanceDemoCase);

    enhancedCases.forEach((arrest) => {
      createCase(arrest);
    });
  }, [createCase]);

  // Load recent arrests on mount - Try SCRAPING FIRST (like Facebook groups do!)
  useEffect(() => {
    if (cases.length === 0) {
      // Priority 1: Scrape public county websites (same as Facebook groups!)
      loadScraperArrests(
        { limit: 20 },
        {
          onSuccess: (scraperData) => {
            handleArrestApiResponse(
              scraperData,
              (processedCases) => {
                processedCases.forEach((caseData) => {
                  createCase(caseData);
                });
                setTimeout(() => {
                  reactQueryClient.invalidateQueries();
                }, 1000);
              },
              () => {
                // Scraper failed, try paid API
                loadRecentArrests(
                  { limit: 20 },
                  {
                    onSuccess: (apiData) => {
                      handleArrestApiResponse(
                        apiData,
                        (processedCases) => {
                          processedCases.forEach((caseData) => {
                            createCase(caseData);
                          });
                          setTimeout(() => {
                            reactQueryClient.invalidateQueries();
                          }, 1000);
                        },
                        () => {
                          // Paid API failed or returned no data, try free APIs
                loadFreeArrests(
                  { limit: 20 },
                  {
                    onSuccess: (freeData) => {
                      handleArrestApiResponse(
                        freeData,
                        (processedCases) => {
                          processedCases.forEach((caseData) => {
                            createCase(caseData);
                          });
                          setTimeout(() => {
                            reactQueryClient.invalidateQueries();
                          }, 1000);
                        },
                        () => {
                          // Free APIs failed, use mock data
                          loadMockArrests(
                            { limit: 20 },
                            {
                              onSuccess: (mockData) => {
                                handleArrestApiResponse(
                                  mockData,
                                  (processedCases) => {
                                    processedCases.forEach((caseData) => {
                                      createCase(caseData);
                                    });
                                    setTimeout(() => {
                                      reactQueryClient.invalidateQueries();
                                    }, 1000);
                                  },
                                  () => createDemoCases()
                                );
                              },
                              onError: () => createDemoCases(),
                            }
                          );
                        }
                      );
                    },
                    onError: () => {
                      // Free APIs failed, use mock data
                      loadMockArrests(
                        { limit: 20 },
                        {
                          onSuccess: (mockData) => {
                            handleArrestApiResponse(
                              mockData,
                              (processedCases) => {
                                processedCases.forEach((caseData) => {
                                  createCase(caseData);
                                });
                                setTimeout(() => {
                                  reactQueryClient.invalidateQueries();
                                }, 1000);
                              },
                              () => createDemoCases()
                            );
                          },
                          onError: () => createDemoCases(),
                        }
                      );
                    },
                  }
                );
                        }
                      );
                    },
                    onError: () => {
                      // Paid API failed, try free APIs
                      loadFreeArrests(
                        { limit: 20 },
                        {
                          onSuccess: (freeData) => {
                            handleArrestApiResponse(
                              freeData,
                              (processedCases) => {
                                processedCases.forEach((caseData) => {
                                  createCase(caseData);
                                });
                                setTimeout(() => {
                                  reactQueryClient.invalidateQueries();
                                }, 1000);
                              },
                              () => {
                                // Free APIs returned no data, use mock
                                loadMockArrests(
                                  { limit: 20 },
                                  {
                                    onSuccess: (mockData) => {
                                      handleArrestApiResponse(
                                        mockData,
                                        (processedCases) => {
                                          processedCases.forEach((caseData) => {
                                            createCase(caseData);
                                          });
                                          setTimeout(() => {
                                            reactQueryClient.invalidateQueries();
                                          }, 1000);
                                        },
                                        () => createDemoCases()
                                      );
                                    },
                                    onError: () => createDemoCases(),
                                  }
                                );
                              }
                            );
                          },
                          onError: () => {
                            // All APIs failed, use mock data
                            loadMockArrests(
                              { limit: 20 },
                              {
                                onSuccess: (mockData) => {
                                  handleArrestApiResponse(
                                    mockData,
                                    (processedCases) => {
                                      processedCases.forEach((caseData) => {
                                        createCase(caseData);
                                      });
                                      setTimeout(() => {
                                        reactQueryClient.invalidateQueries();
                                      }, 1000);
                                    },
                                    () => createDemoCases()
                                  );
                                },
                                onError: () => createDemoCases(),
                              }
                            );
                          },
                        }
                      );
                    },
                  }
                );
              }
            );
          },
          onError: () => {
            // Scraper failed, try paid API
            loadRecentArrests(
              { limit: 20 },
              {
                onSuccess: (apiData) => {
                  handleArrestApiResponse(
                    apiData,
                    (processedCases) => {
                      processedCases.forEach((caseData) => {
                        createCase(caseData);
                      });
                      setTimeout(() => {
                        reactQueryClient.invalidateQueries();
                      }, 1000);
                    },
                    () => {
                      // Paid API failed, try free APIs
                      loadFreeArrests(
                        { limit: 20 },
                        {
                          onSuccess: (freeData) => {
                            handleArrestApiResponse(
                              freeData,
                              (processedCases) => {
                                processedCases.forEach((caseData) => {
                                  createCase(caseData);
                                });
                                setTimeout(() => {
                                  reactQueryClient.invalidateQueries();
                                }, 1000);
                              },
                              () => {
                                // Free APIs returned no data, use mock
                                loadMockArrests(
                                  { limit: 20 },
                                  {
                                    onSuccess: (mockData) => {
                                      handleArrestApiResponse(
                                        mockData,
                                        (processedCases) => {
                                          processedCases.forEach((caseData) => {
                                            createCase(caseData);
                                          });
                                          setTimeout(() => {
                                            reactQueryClient.invalidateQueries();
                                          }, 1000);
                                        },
                                        () => createDemoCases()
                                      );
                                    },
                                    onError: () => createDemoCases(),
                                  }
                                );
                              }
                            );
                          },
                          onError: () => {
                            // All APIs failed, use mock data
                            loadMockArrests(
                              { limit: 20 },
                              {
                                onSuccess: (mockData) => {
                                  handleArrestApiResponse(
                                    mockData,
                                    (processedCases) => {
                                      processedCases.forEach((caseData) => {
                                        createCase(caseData);
                                      });
                                      setTimeout(() => {
                                        reactQueryClient.invalidateQueries();
                                      }, 1000);
                                    },
                                    () => createDemoCases()
                                  );
                                },
                                onError: () => createDemoCases(),
                              }
                            );
                          },
                        }
                      );
                    }
                  );
                },
                onError: () => {
                  // Paid API failed, try free APIs
                  loadFreeArrests(
                    { limit: 20 },
                    {
                      onSuccess: (freeData) => {
                        handleArrestApiResponse(
                          freeData,
                          (processedCases) => {
                            processedCases.forEach((caseData) => {
                              createCase(caseData);
                            });
                            setTimeout(() => {
                              reactQueryClient.invalidateQueries();
                            }, 1000);
                          },
                          () => {
                            // Free APIs returned no data, use mock
                            loadMockArrests(
                              { limit: 20 },
                              {
                                onSuccess: (mockData) => {
                                  handleArrestApiResponse(
                                    mockData,
                                    (processedCases) => {
                                      processedCases.forEach((caseData) => {
                                        createCase(caseData);
                                      });
                                      setTimeout(() => {
                                        reactQueryClient.invalidateQueries();
                                      }, 1000);
                                    },
                                    () => createDemoCases()
                                  );
                                },
                                onError: () => createDemoCases(),
                              }
                            );
                          }
                        );
                      },
                      onError: () => {
                        // All APIs failed, use mock data
                        loadMockArrests(
                          { limit: 20 },
                          {
                            onSuccess: (mockData) => {
                              handleArrestApiResponse(
                                mockData,
                                (processedCases) => {
                                  processedCases.forEach((caseData) => {
                                    createCase(caseData);
                                  });
                                  setTimeout(() => {
                                    reactQueryClient.invalidateQueries();
                                  }, 1000);
                                },
                                () => createDemoCases()
                              );
                            },
                            onError: () => createDemoCases(),
                          }
                        );
                      },
                    }
                  );
                },
              }
            );
          },
        }
      );
    }
  }, [cases.length, loadScraperArrests, loadRecentArrests, loadFreeArrests, loadMockArrests, createCase, createDemoCases, reactQueryClient]);

  // Safety net: if every source comes back empty (or stalls), fall back to the
  // demo feed instead of leaving the page on "Loading cases..." forever.
  const demoFallbackUsed = useRef(false);
  useEffect(() => {
    if (cases.length > 0 || demoFallbackUsed.current) return;
    const timer = setTimeout(() => {
      if (cases.length === 0 && !demoFallbackUsed.current) {
        demoFallbackUsed.current = true;
        createDemoCases();
        setTimeout(() => reactQueryClient.invalidateQueries(), 1500);
      }
    }, 10000);
    return () => clearTimeout(timer);
  }, [cases.length, createDemoCases, reactQueryClient]);

  // Event handlers
  const handleLike = (caseId: string) => likeCase(caseId);

  const handleComment = (caseId: string, commentText: string) => {
    if (!commentText.trim()) return;
    addComment(
      { caseId, author: 'Anonymous User', text: commentText },
      { onSuccess: () => setNewComment('') }
    );
  };

  const handleCommentClick = (caseId: string) => {
    setSelectedArrest(selectedArrest === caseId ? null : caseId);
  };

  const handleShare = (case_: BailCase) => setShareModal(case_);
  const handleDonate = (case_: BailCase) => setShowDonationModal(case_);

  // Filter and process cases
  const filteredCases = cases
    .map((case_) => ({
      ...case_,
      trending:
        case_.likes > TRENDING_THRESHOLDS.LIKES ||
        case_.supporters > TRENDING_THRESHOLDS.SUPPORTERS,
    }))
    .filter((case_) => {
      if (filter === 'all') return true;
      if (filter === 'trending') return case_.trending;
      if (filter === 'needsHelp') return case_.raised < case_.bail;
      if (filter === 'fullyFunded') return case_.fullyFunded;
      return true;
    });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
      <Header />

      {/* Live indicator - More engaging */}
      <div className="bg-gradient-to-r from-red-600 via-orange-600 to-red-600 text-white px-4 py-3 flex items-center justify-center gap-3 shadow-lg relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer" />
        <div className="relative flex items-center gap-3">
          <div className="relative">
            <div className="w-3 h-3 bg-white rounded-full animate-pulse" />
            <div className="absolute inset-0 w-3 h-3 bg-white rounded-full animate-ping opacity-75" />
          </div>
          <span className="font-black text-sm tracking-wider">LIVE FEED</span>
          <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full font-semibold">
            {filteredCases.length} cases
          </span>
        </div>
      </div>

      <StatsBar stats={stats} />

      <FilterBar filter={filter} onFilterChange={setFilter} />


      {/* Loading State - More engaging */}
      {(isLoadingRecent || isLoadingFree || isLoadingScraper) && cases.length === 0 && (
        <div className="max-w-3xl mx-auto p-8">
          <div className="text-center py-16">
            <div className="relative inline-block mb-6">
              <div className="w-16 h-16 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
              <div className="absolute inset-0 w-16 h-16 border-4 border-blue-200 border-r-blue-600 rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
            </div>
            <p className="text-xl font-semibold text-gray-700 mb-2">Loading cases...</p>
            <p className="text-sm text-gray-500">Finding people who need your help</p>
            <div className="mt-4 flex justify-center gap-1">
              <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce" style={{ animationDelay: '0s' }}></div>
              <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-2 h-2 bg-pink-500 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
            </div>
          </div>
        </div>
      )}

      {/* Feed - Enhanced with better spacing */}
      <div className="max-w-3xl mx-auto p-4 md:p-6 space-y-6">
        {filteredCases.length === 0 && !isLoadingRecent && (
          <div className="text-center py-16">
            <div className="inline-block p-6 bg-white rounded-full shadow-lg mb-4">
              <Heart className="text-gray-400" size={48} />
            </div>
            <p className="text-lg text-gray-500 font-medium">No cases found</p>
            <p className="text-sm text-gray-400 mt-2">Recent arrests will appear here automatically</p>
          </div>
        )}

        {filteredCases.map((case_, index) => (
          <div
            key={case_.id}
            className="animate-slide-up"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <CaseCard
              case_={case_}
              comments={Array.isArray(comments?.data) ? comments.data : []}
              selectedArrest={selectedArrest}
              onLike={handleLike}
              onCommentClick={handleCommentClick}
              onShare={handleShare}
              onDonate={handleDonate}
              onComment={handleComment}
              newComment={newComment}
              onCommentChange={setNewComment}
            />
          </div>
        ))}
      </div>

      {/* Share Modal */}
      {shareModal && (
        <ShareModal
          case_={shareModal}
          copied={copied}
          onCopy={() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
          onClose={() => setShareModal(null)}
        />
      )}

      {/* Donation Modal */}
      {showDonationModal && (
        <DonationModalCrypto
          case={showDonationModal}
          onClose={() => {
            setShowDonationModal(null);
          }}
          onSuccess={() => {
            reactQueryClient.invalidateQueries();
          }}
        />
      )}

      {/* Disclaimer */}
      <div className="max-w-2xl mx-auto p-4 mt-8 mb-8">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <p className="text-xs text-gray-600">
            <strong>Important:</strong> All individuals are presumed innocent until proven guilty.
            Funds are held securely and released to verified bail bond services.
          </p>
        </div>
      </div>
    </div>
  );
};

export default App;
