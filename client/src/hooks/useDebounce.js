import { useState, useEffect } from "react";

// Custom hook: wait until the user stops typing before using the value
const useDebounce = (value, delay = 400) => {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer); // cleanup on every change
  }, [value, delay]);

  return debounced;
};

export default useDebounce;
