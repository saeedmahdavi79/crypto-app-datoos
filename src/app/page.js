"use client";
import { useState, useEffect } from "react";
import CryptoList from "./components/CryptoList";
import Pagination from "./components/Pagination";
import { fetchCryptoData } from "./utils/api";
import {
  initializeDB,
  storeCryptoData,
  getCryptoData,
} from "./utils/indexedDb";

export default function Home() {
  //hooks
  const [cryptos, setCryptos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [viewMode, setViewMode] = useState("pagination"); // 'pagination' or 'infinite'
  const itemsPerPage = 50;

  useEffect(() => {
    initializeDatabase();
  }, []);

  useEffect(() => {
    if (viewMode === "pagination") {
      loadPageData(currentPage);
    }
  }, [currentPage, viewMode]);

  //handlers

  const initializeDatabase = async () => {
    try {
      await initializeDB();
      await loadInitialData();
      startDataUpdateInterval();
    } catch (error) {
      console.error("Error initializing database:", error);
    }
  };

  const loadInitialData = async () => {
    try {
      const storedData = await getCryptoData(1, itemsPerPage);

      if (storedData && storedData.length > 0) {
        setCryptos(storedData);
        setLoading(false);
        setTotalPages(Math.max(5, Math.ceil(250 / itemsPerPage))); // فرض می‌کنیم حداقل 250 کوین وجود دارد
      } else {
        await fetchAndStoreData(1, "pagination");
      }
    } catch (error) {
      console.error("Error loading initial data:", error);
    }
  };

  const loadPageData = async (page) => {
    if (viewMode !== "pagination") return;

    setLoading(true);
    const start = (page - 1) * itemsPerPage;

    try {
      const data = await fetchCryptoData(page, itemsPerPage);
      await storeCryptoData(data);

      setCryptos(data);
      setHasMore(data.length === itemsPerPage);

      if (data.length === itemsPerPage && page >= totalPages) {
        setTotalPages((prev) => Math.max(prev, page + 1));
      }
    } catch (error) {
      console.error("Error loading page data:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAndStoreData = async (page, mode) => {
    setLoading(true);
    try {
      const data = await fetchCryptoData(page, itemsPerPage);
      await storeCryptoData(data);

      if (mode === "pagination") {
        setCryptos(data);
      } else {
        setCryptos((prev) => {
          const existingIds = new Set(prev.map((c) => c.id));
          const newData = data.filter((crypto) => !existingIds.has(crypto.id));
          return [...prev, ...newData];
        });
      }

      setHasMore(data.length === itemsPerPage);

      if (data.length === itemsPerPage && page >= totalPages) {
        setTotalPages((prev) => Math.max(prev, page + 1));
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  const startDataUpdateInterval = () => {
    setInterval(async () => {
      try {
        const data = await fetchCryptoData(1, 100);
        await storeCryptoData(data);
      } catch (error) {
        console.error("Error updating data:", error);
      }
    }, 5 * 60 * 1000);
  };

  const loadMore = async () => {
    if (viewMode !== "infinite") {
      setViewMode("infinite");
    }

    const nextPage = currentPage + 1;

    try {
      await fetchAndStoreData(nextPage, "infinite");
      setCurrentPage(nextPage);
    } catch (error) {
      console.error("Error loading more data:", error);
    }
  };

  const handlePageChange = (page) => {
    setViewMode("pagination");
    setCurrentPage(page);
  };

  const switchToInfiniteScroll = () => {
    setViewMode("infinite");
    if (viewMode === "pagination") {
      setCurrentPage(1);
    }
  };

  const switchToPagination = () => {
    setViewMode("pagination");
    loadPageData(1);
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <main className="container mx-auto px-4 py-8">
        <h1 className="text-3xl w-fit mx-auto hover:scale-95 duration-300 transition-all border border-zinc-200 rounded-xl p-2 font-bold text-center mb-8">
          Crypto List For Datoos
        </h1>

        <div className="flex justify-center mb-6">
          <div className="bg-zinc-100 rounded-lg p-1 border border-zinc-200">
            <button
              onClick={switchToPagination}
              className={`px-4 py-2 rounded-md transition-colors ${
                viewMode === "pagination"
                  ? "bg-blue-500 text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              Pagination
            </button>
            <button
              onClick={switchToInfiniteScroll}
              className={`px-4 py-2 rounded-md transition-colors ${
                viewMode === "infinite"
                  ? "bg-blue-500 text-white"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              Show More
            </button>
          </div>
        </div>

        <CryptoList
          cryptos={cryptos}
          loading={loading}
          hasMore={hasMore}
          loadMore={loadMore}
          viewMode={viewMode}
        />

        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mt-8">
          {viewMode === "infinite" && hasMore && (
            <button
              onClick={loadMore}
              className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition-colors"
              disabled={loading}
            >
              {loading ? "Loading..." : "Show More 50 Coins"}
            </button>
          )}

          {viewMode === "pagination" && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
              loading={loading}
            />
          )}
        </div>

        {viewMode === "infinite" && !hasMore && cryptos.length > 0 && (
          <div className="text-center mt-4 text-green-600 font-semibold">
            You've reached the end! 🎉
          </div>
        )}
      </main>
    </div>
  );
}
