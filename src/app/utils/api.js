// // utils/api.js
// export const fetchCryptoData = async (start, limit) => {
//   try {
//     const response = await fetch(
//       `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&per_page=${limit}`
//     );

//     if (!response.ok) {
//       throw new Error(`HTTP error! status: ${response.status}`);
//     }

//     const data = await response.json();

//     if (data && Array.isArray(data)) {
//       return data.map((crypto, index) => ({
//         id: crypto.id,
//         name: crypto.name,
//         symbol: crypto.symbol.toUpperCase(),
//         rank: crypto.market_cap_rank || start + index,
//         price: crypto.current_price,
//         percentChange24h: crypto.price_change_percentage_24h,
//         marketCap: crypto.market_cap,
//         volume24h: crypto.total_volume,
//         circulatingSupply: crypto.circulating_supply,
//         totalSupply: crypto.total_supply,
//         maxSupply: crypto.max_supply,
//         image: crypto.image,
//         last_updated: crypto.last_updated,
//       }));
//     }

//     return [];
//   } catch (error) {
//     console.error("Error fetching crypto data:", error);

//     return generateFallbackData(start, limit);
//   }
// };

export const fetchCryptoData = async (page = 1, perPage = 50) => {
  try {
    const response = await fetch(
      `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${perPage}&page=${page}&sparkline=false&price_change_percentage=24h`
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    if (data && Array.isArray(data)) {
      // حذف duplicates از API response
      const uniqueData = data.filter(
        (crypto, index, self) =>
          index === self.findIndex((c) => c.id === crypto.id)
      );

      return uniqueData.map((crypto, index) => ({
        id: crypto.id,
        name: crypto.name,
        symbol: crypto.symbol,
        rank: crypto.market_cap_rank || (page - 1) * perPage + index + 1,
        price: crypto.current_price,
        percentChange24h: crypto.price_change_percentage_24h,
        marketCap: crypto.market_cap,
        volume24h: crypto.total_volume,
        circulatingSupply: crypto.circulating_supply,
        totalSupply: crypto.total_supply,
        maxSupply: crypto.max_supply,
        image: crypto.image,
        last_updated: crypto.last_updated,
      }));
    }

    return [];
  } catch (error) {
    console.error("Error fetching crypto data:", error);
    return [];
  }
};
