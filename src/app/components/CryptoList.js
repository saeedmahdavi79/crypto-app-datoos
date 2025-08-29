import CryptoCard from "./CryptoCard";
import SkeletonLoader from "./SkeletonLoader";

const CryptoList = ({ cryptos, loading, hasMore, loadMore }) => {
  return (
    <div className="crypto-list">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {cryptos.map((crypto) => (
          <CryptoCard key={crypto.id} crypto={crypto} />
        ))}

        {loading &&
          Array.from({ length: 10 }).map((_, index) => (
            <SkeletonLoader key={index} />
          ))}
      </div>
    </div>
  );
};

export default CryptoList;
