"use client";
import Link from "next/link";
import { useState } from "react";

const CryptoCard = ({ crypto }) => {
  //hooks
  const [imageError, setImageError] = useState(false);

  //handlers
  const formatPrice = (price) => {
    if (price === null || price === undefined) return "N/A";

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

  const formatMarketCap = (marketCap) => {
    if (!marketCap) return "N/A";
    if (marketCap >= 1e9) {
      return `$${(marketCap / 1e9).toFixed(2)}B`;
    } else if (marketCap >= 1e6) {
      return `$${(marketCap / 1e6).toFixed(2)}M`;
    } else {
      return `$${marketCap.toFixed(2)}`;
    }
  };

  const formatVolume = (volume) => {
    if (!volume) return "N/A";
    if (volume >= 1e9) {
      return `$${(volume / 1e9).toFixed(2)}B`;
    } else if (volume >= 1e6) {
      return `$${(volume / 1e6).toFixed(2)}M`;
    } else {
      return `$${volume.toFixed(2)}`;
    }
  };

  const formatSupply = (supply) => {
    if (!supply) return "N/A";
    if (supply >= 1e9) {
      return `${(supply / 1e9).toFixed(2)}B`;
    } else if (supply >= 1e6) {
      return `${(supply / 1e6).toFixed(2)}M`;
    } else {
      return supply.toFixed(2);
    }
  };

  return (
    <Link href={`/crypto/${crypto.id}`} passHref>
      <div className="bg-zinc-100 border border-zinc-200 rounded-xl hover:bg-white cursor-pointer transition-all duration-300 h-96  p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <span className="bg-gray-100 text-gray-600 text-sm font-medium px-2 py-1 rounded">
              #{crypto.rank || "N/A"}
            </span>
            {crypto.image && !imageError ? (
              <img
                src={crypto.image}
                alt={crypto.name}
                width={32}
                height={32}
                className="rounded-full"
                loading="lazy"
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                <span className="text-xs font-bold text-gray-600">
                  {crypto.symbol
                    ? crypto.symbol.substring(0, 3).toUpperCase()
                    : "CRY"}
                </span>
              </div>
            )}
          </div>
          <div className="text-right">
            <div className="text-xs text-gray-500 uppercase tracking-wide">
              {crypto.symbol ? crypto.symbol.toUpperCase() : "N/A"}
            </div>
          </div>
        </div>

        <h3 className="text-lg font-semibold text-gray-800 mb-2 truncate">
          {crypto.name || "Unknown Crypto"}
        </h3>

        <div className="mb-3">
          <div className="text-xl font-bold text-gray-900 mb-1">
            {formatPrice(crypto.price)}
          </div>
          <div
            className={`text-sm font-medium ${
              crypto.percentChange24h >= 0 ? "text-green-600" : "text-red-600"
            }`}
          >
            {crypto.percentChange24h >= 0 ? "↗" : "↘"}{" "}
            {crypto.percentChange24h !== null &&
            crypto.percentChange24h !== undefined
              ? `${Math.abs(crypto.percentChange24h).toFixed(2)}%`
              : "N/A"}
          </div>
        </div>

        <div className="space-y-2 text-sm text-gray-600">
          <div className="flex justify-between">
            <span>Market Cap:</span>
            <span className="font-medium">
              {formatMarketCap(crypto.marketCap)}
            </span>
          </div>

          <div className="flex justify-between">
            <span>24h Volume:</span>
            <span className="font-medium">
              {formatVolume(crypto.volume24h)}
            </span>
          </div>

          {crypto.circulatingSupply && (
            <div className="flex justify-between">
              <span>Circulating:</span>
              <span className="font-medium text-right">
                {formatSupply(crypto.circulatingSupply)}
              </span>
            </div>
          )}

          {crypto.maxSupply && (
            <div className="flex justify-between">
              <span>Max Supply:</span>
              <span className="font-medium">
                {formatSupply(crypto.maxSupply)}
              </span>
            </div>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-gray-100">
          <div className="flex justify-between text-xs text-gray-500">
            <span>Total Supply:</span>
            <span>
              {crypto.totalSupply ? formatSupply(crypto.totalSupply) : "N/A"}
            </span>
          </div>
        </div>

        {crypto.last_updated && (
          <div className="mt-2 pt-2 border-t border-gray-100">
            <div className="text-xs text-gray-400 text-center">
              Updated: {new Date(crypto.last_updated).toLocaleTimeString()}
            </div>
          </div>
        )}
      </div>
    </Link>
  );
};

export default CryptoCard;
