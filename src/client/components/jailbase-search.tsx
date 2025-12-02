import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/client/rpc-client";

interface SearchFormData {
  name?: string;
  county?: string;
  state?: string;
}

export function JailbaseSearch() {
  const [searchParams, setSearchParams] = useState<SearchFormData>({});
  const [showRecent, setShowRecent] = useState(true);

  // Mutation for searching arrests - using mock API
  const { 
    mutate: searchArrests, 
    data: searchData, 
    isPending: isSearching,
    error: searchError
  } = useMutation(queryClient.mockArrests.search.mutationOptions());

  // Mutation for getting recent arrests - using mock API
  const { 
    mutate: getRecentArrests, 
    data: recentData, 
    isPending: isLoadingRecent,
    error: recentError
  } = useMutation(queryClient.mockArrests.recent.mutationOptions());

  const handleSearch = (formData: SearchFormData) => {
    searchArrests({
      ...formData,
      limit: 20
    });
    setShowRecent(false);
  };

  const handleShowRecent = () => {
    getRecentArrests({ limit: 10 });
    setShowRecent(true);
  };

  const records = showRecent ? recentData?.records : searchData?.records;
  const isLoading = isSearching || isLoadingRecent;
  const error = searchError || recentError;

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">Jailbase Arrest Records</h2>
      
      {/* Search Form */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <form onSubmit={(e) => {
          e.preventDefault();
          const formData = new FormData(e.currentTarget);
          handleSearch({
            name: formData.get("name") as string,
            county: formData.get("county") as string,
            state: formData.get("state") as string,
          });
        }} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Name</label>
            <input
              name="name"
              placeholder="John Doe"
              className="w-full p-2 border border-gray-300 rounded"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">County</label>
            <input
              name="county"
              placeholder="Los Angeles"
              className="w-full p-2 border border-gray-300 rounded"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">State</label>
            <input
              name="state"
              placeholder="CA"
              className="w-full p-2 border border-gray-300 rounded"
              maxLength={2}
            />
          </div>
          <div className="md:col-span-3 flex gap-4">
            <button
              type="submit"
              disabled={isLoading}
              className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
            >
              {isSearching ? "Searching..." : "Search Arrests"}
            </button>
            <button
              type="button"
              onClick={handleShowRecent}
              disabled={isLoadingRecent}
              className="bg-gray-500 text-white px-4 py-2 rounded disabled:opacity-50"
            >
              {isLoadingRecent ? "Loading..." : "Show Recent"}
            </button>
          </div>
        </form>
      </div>

      {/* Error Display */}
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          Error: {error.message}
        </div>
      )}

      {/* Results */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-xl font-semibold mb-4">
          {showRecent ? "Recent Arrests" : "Search Results"}
          {records && <span className="text-sm text-gray-500 ml-2">({records.length} records)</span>}
        </h3>

        {isLoading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            <p className="mt-2 text-gray-600">Loading records...</p>
          </div>
        ) : records && records.length > 0 ? (
          <div className="grid gap-4">
            {records.map((record) => (
              <div key={record.id} className="border-b border-gray-200 pb-4 last:border-b-0">
                <div className="flex items-start gap-4">
                  {record.mugshot && (
                    <img
                      src={record.mugshot}
                      alt={`Mugshot of ${record.name}`}
                      className="w-16 h-16 object-cover rounded"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  )}
                  <div className="flex-1">
                    <h4 className="font-semibold text-lg">{record.name}</h4>
                    <p className="text-gray-600">
                      <strong>Booking Date:</strong> {record.booking_date}
                    </p>
                    <p className="text-gray-600">
                      <strong>Charges:</strong> {record.charges}
                    </p>
                    <p className="text-gray-600">
                      <strong>Agency:</strong> {record.agency}
                    </p>
                    <p className="text-gray-600">
                      <strong>Location:</strong> {record.county}, {record.state}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            {showRecent 
              ? "No recent arrests found"
              : "No records found matching your search criteria"
            }
          </div>
        )}
      </div>
    </div>
  );
}