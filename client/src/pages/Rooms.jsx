import { useEffect, useMemo, useState, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchRooms } from "../redux/roomSlice";
import RoomCard from "../components/RoomCard";
import FilterPanel from "../components/FilterPanel";
import Loader from "../components/Loader";
import useDebounce from "../hooks/useDebounce";
import useLocalStorage from "../hooks/useLocalStorage";

const initialFilters = { search: "", type: "All", maxPrice: 15000, guests: 1, sort: "", wishlistOnly: false };

const Rooms = () => {
  const dispatch = useDispatch();
  const { rooms, loading, error } = useSelector((state) => state.rooms);

  // State lifting: filters live here and are shared with FilterPanel + room list
  const [filters, setFilters] = useState(initialFilters);
  const [wishlist, setWishlist] = useLocalStorage("wishlist", []);
  const debouncedSearch = useDebounce(filters.search);

  useEffect(() => {
    document.title = "Munnar Stays | Rooms";
    dispatch(fetchRooms());
  }, [dispatch]);

  const handleFilterChange = (name, value) => setFilters((prev) => ({ ...prev, [name]: value }));

  // useCallback: same function between renders, so memo(RoomCard) doesn't re-render.
  // The updater only works out the new list. The toast is shown in RoomCard,
  // because React may run an updater twice and it must not update other components.
  const toggleWishlist = useCallback(
    (id) => {
      setWishlist((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    },
    [setWishlist]
  );

  const types = useMemo(() => [...new Set(rooms.map((r) => r.type))], [rooms]);

  // useMemo: filter + sort only when rooms or filters change
  const filteredRooms = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase();
    const result = rooms.filter(
      (r) =>
        (r.name.toLowerCase().includes(term) || r.location.toLowerCase().includes(term)) &&
        (filters.type === "All" || r.type === filters.type) &&
        r.price <= Number(filters.maxPrice) &&
        r.maxGuests >= Number(filters.guests) &&
        (!filters.wishlistOnly || wishlist.includes(r.id))
    );
    if (filters.sort === "priceLow") result.sort((a, b) => a.price - b.price);
    if (filters.sort === "priceHigh") result.sort((a, b) => b.price - a.price);
    if (filters.sort === "rating") result.sort((a, b) => b.rating - a.rating);
    return result;
  }, [rooms, debouncedSearch, filters.type, filters.maxPrice, filters.guests, filters.sort, filters.wishlistOnly, wishlist]);

  return (
    <div className="container page">
      <header className="page-head">
        <h1 className="page-title">Places to stay</h1>
        <p className="subhead">From a tent on Kolukkumalai to a planter&apos;s bungalow in Old Munnar.</p>
      </header>

      <FilterPanel filters={filters} onChange={handleFilterChange} onReset={() => setFilters(initialFilters)} types={types} />

      {loading && <Loader text="Loading stays..." />}
      {error && <p className="notice error">{error}</p>}
      {!loading && !error && (
        <p className="small-text muted mb-3">{filteredRooms.length} stay(s) found</p>
      )}
      {!loading && filteredRooms.length === 0 && !error && (
        <p className="notice">No stays match these filters. Try a higher price or fewer guests.</p>
      )}

      {/* Grid of stay tiles (see .stay-grid in index.css) */}
      <section className="stay-grid" aria-label="Stays">
        {filteredRooms.map((room) => (
          <div className="fade-up" key={room.id}>
            <RoomCard room={room} isWishlisted={wishlist.includes(room.id)} onToggleWishlist={toggleWishlist} />
          </div>
        ))}
      </section>
    </div>
  );
};

export default Rooms;
