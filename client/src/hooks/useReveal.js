import { useEffect, useRef, useState } from "react";

// Custom hook: tells a section when it has scrolled into view,
// so CSS can play the fadeUp animation (class "is-visible")
const useReveal = () => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect(); // animate only the first time
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(element);
    return () => observer.disconnect(); // cleanup when the page changes
  }, []);

  return [ref, visible];
};

export default useReveal;
