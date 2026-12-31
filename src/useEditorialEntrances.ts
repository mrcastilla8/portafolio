import { useEffect } from "react";

export function useEditorialEntrances(route: string | undefined) {
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const media = matchMedia("(prefers-reduced-motion: no-preference)");
    const targets = document.querySelectorAll<HTMLElement>(
      "#contenido [data-entrance]",
    );
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          if (media.matches && !target.matches(":target, :focus-within")) {
            target.setAttribute("data-entered", "");
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    function sync() {
      observer.disconnect();
      if (!media.matches) {
        targets.forEach((node) => node.removeAttribute("data-entered"));
        return;
      }
      targets.forEach((node) => {
        if (!node.hasAttribute("data-entered")) observer.observe(node);
      });
    }
    sync();
    media.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", sync);
      targets.forEach((node) => node.removeAttribute("data-entered"));
    };
  }, [route]);
}
