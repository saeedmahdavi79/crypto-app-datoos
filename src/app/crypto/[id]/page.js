"use client";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import Head from "next/head";
import Link from "next/link";

const CryptoDetailPage = () => {
  const router = usePathname();
  const id = router.split("/").pop();

  const [crypto, setCrypto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (id) {
      fetchCryptoDetail(id);
    }
  }, [id]);

  const fetchCryptoDetail = async (cryptoId) => {
    try {
      setLoading(true);
      const response = await fetch(
        `https://api.coingecko.com/api/v3/coins/${cryptoId}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch crypto data");
      }

      const data = await response.json();
      setCrypto(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatPrice = (price) => {
    if (price >= 1) {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(price);
    } else {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 6,
        maximumFractionDigits: 8,
      }).format(price);
    }
  };

  const formatNumber = (num) => {
    if (!num) return "N/A";
    if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
    if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
    if (num >= 1e3) return `${(num / 1e3).toFixed(2)}K`;
    return num.toFixed(2);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-xl text-red-600">Error: {error}</div>
      </div>
    );
  }

  if (!crypto) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-xl">Crypto not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Head>
        <title>{crypto.name} - Crypto Details</title>
        <meta name="description" content={`Details for ${crypto.name}`} />
      </Head>

      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <Link
            href="/"
            className="text-blue-600 border border-zinc-200 rounded-lg p-2 hover:text-blue-800"
          >
            ← Back to List
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          {/* Header */}
          <div className="flex items-center space-x-4 mb-6">
            <img
              src={crypto.image.large}
              alt={crypto.name}
              loading="lazy"
              className="w-16 h-16"
            />
            <div>
              <h1 className="text-3xl font-bold">{crypto.name}</h1>
              <p className="text-gray-600 text-xl">
                {crypto.symbol.toUpperCase()}
              </p>
              <p className="text-gray-500">Rank: #{crypto.market_cap_rank}</p>
            </div>
          </div>

          {/* Price Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h2 className="text-lg font-semibold mb-2">Current Price</h2>
              <p className="text-2xl font-bold text-green-600">
                {formatPrice(crypto.market_data.current_price.usd)}
              </p>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <h2 className="text-lg font-semibold mb-2">24h Change</h2>
              <p
                className={`text-xl font-bold ${
                  crypto.market_data.price_change_percentage_24h >= 0
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                {crypto.market_data.price_change_percentage_24h.toFixed(2)}%
              </p>
            </div>
          </div>

          {/* Market Data */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold mb-2">Market Cap</h3>
              <p className="text-lg">
                ${formatNumber(crypto.market_data.market_cap.usd)}
              </p>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold mb-2">24h Volume</h3>
              <p className="text-lg">
                ${formatNumber(crypto.market_data.total_volume.usd)}
              </p>
            </div>

            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold mb-2">Circulating Supply</h3>
              <p className="text-lg">
                {formatNumber(crypto.market_data.circulating_supply)}
              </p>
            </div>

            {crypto.market_data.total_supply && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold mb-2">Total Supply</h3>
                <p className="text-lg">
                  {formatNumber(crypto.market_data.total_supply)}
                </p>
              </div>
            )}

            {crypto.market_data.max_supply && (
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold mb-2">Max Supply</h3>
                <p className="text-lg">
                  {formatNumber(crypto.market_data.max_supply)}
                </p>
              </div>
            )}

            <div className="bg-gray-50 p-4 rounded-lg">
              <h3 className="font-semibold mb-2">All-Time High</h3>
              <p className="text-lg">
                {formatPrice(crypto.market_data.ath.usd)}
              </p>
            </div>
          </div>

          {/* Price Charts (می‌توانید chart library اضافه کنید) */}
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-4">Price History</h2>
            <div className="bg-gray-50 p-4 rounded-lg text-center">
              <p className="text-gray-600">
                Price chart would be displayed here
              </p>
              <p className="text-sm text-gray-500">
                (Integrate with charting library like Chart.js or Recharts)
              </p>
            </div>
          </div>

          {/* Additional Info */}
          <div>
            <h2 className="text-xl font-semibold mb-4">About {crypto.name}</h2>
            <div
              className="prose max-w-none"
              dangerouslySetInnerHTML={{
                __html: crypto.description?.en || "No description available.",
              }}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default CryptoDetailPage;
