import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export function SEO({
  title = "SwimHub | Direktori Renang & Tiket Kolam Indonesia",
  description = "Pesan tiket kolam renang online dan temukan direktori terpercaya sekolah renang, klub atletik, pelatih privat, serta terapi air di Indonesia.",
  image = "/src/assets/images/hero_aquatic_center_1791295943396.jpg",
  jsonLd = null,
}) {
  const location = useLocation();

  useEffect(() => {
    // 1. Update Document Title
    document.title = title;

    // 2. Helper to set or create meta tags
    const setMetaTag = (selector, attributeName, attributeValue, content) => {
      let element = document.querySelector(selector);
      if (!element) {
        element = document.createElement("meta");
        element.setAttribute(attributeName, attributeValue);
        document.head.appendChild(element);
      }
      element.setAttribute("content", content);
    };

    setMetaTag('meta[name="description"]', "name", "description", description);
    setMetaTag('meta[property="og:title"]', "property", "og:title", title);
    setMetaTag('meta[property="og:description"]', "property", "og:description", description);
    setMetaTag('meta[property="og:image"]', "property", "og:image", image);
    setMetaTag('meta[property="og:url"]', "property", "og:url", window.location.origin + location.pathname);
    setMetaTag('meta[name="twitter:title"]', "name", "twitter:title", title);
    setMetaTag('meta[name="twitter:description"]', "name", "twitter:description", description);
    setMetaTag('meta[name="twitter:image"]', "name", "twitter:image", image);

    // 3. Update Canonical link
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", window.location.origin + location.pathname);

    // 4. Update JSON-LD structured data if provided
    let dynamicLdScript = document.getElementById("swimhub-dynamic-jsonld");
    if (jsonLd) {
      if (!dynamicLdScript) {
        dynamicLdScript = document.createElement("script");
        dynamicLdScript.id = "swimhub-dynamic-jsonld";
        dynamicLdScript.type = "application/ld+json";
        document.head.appendChild(dynamicLdScript);
      }
      dynamicLdScript.textContent = JSON.stringify(jsonLd);
    } else if (dynamicLdScript) {
      dynamicLdScript.remove();
    }

    return () => {
      const scriptToRemove = document.getElementById("swimhub-dynamic-jsonld");
      if (scriptToRemove) {
        scriptToRemove.remove();
      }
    };
  }, [title, description, image, jsonLd, location.pathname]);

  return null;
}

export default SEO;
