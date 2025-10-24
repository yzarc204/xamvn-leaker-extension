// Content script for extracting media from Xenforo forum posts
console.log("Xenforo Media Extractor content script loaded");

// Global AbortController for canceling ongoing extractions
let extractionAbortController = null;
let isExtracting = false;

// Check if current domain is allowed to run extension
async function isCurrentDomainEnabled() {
  return new Promise((resolve) => {
    chrome.storage.local.get(["enabledDomains"], (result) => {
      let enabledDomains = result.enabledDomains || [];
      const currentDomain = window.location.hostname;

      // Auto-enable domains containing "xam" or "xamvn"
      const shouldAutoEnable =
        currentDomain.includes("xam") || currentDomain.includes("xamvn");

      if (shouldAutoEnable && !enabledDomains.includes(currentDomain)) {
        // Auto-add to enabled domains
        enabledDomains = [...enabledDomains, currentDomain];
        chrome.storage.local.set({ enabledDomains: enabledDomains });
        resolve(true);
      } else {
        resolve(enabledDomains.includes(currentDomain));
      }
    });
  });
}

// Create floating button on Xenforo pages
async function createFloatingButton() {
  // Check if button already exists
  if (document.getElementById("xenforo-media-extractor-fab")) {
    return;
  }

  // Check if current domain is enabled
  const isDomainEnabled = await isCurrentDomainEnabled();
  if (!isDomainEnabled) {
    console.log(
      "XAMVN LEAKER: Extension is not enabled for this domain:",
      window.location.hostname
    );
    return;
  }

  // Detect dark mode
  const isDarkMode = window.matchMedia("(prefers-color-scheme: dark)").matches;

  // Create floating action button
  const fab = document.createElement("div");
  fab.id = "xenforo-media-extractor-fab";
  fab.title = "Trích xuất media từ bài viết";
  fab.innerHTML = `
    <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor">
      <path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>
    </svg>
  `;

  // Apply styles
  fab.style.cssText = `
    position: fixed;
    bottom: 30px;
    right: 30px;
    width: 56px;
    height: 56px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    z-index: 999998;
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    color: white;
    user-select: none;
    -webkit-tap-highlight-color: transparent;
  `;

  // Mobile responsive adjustments
  const mediaQuery = window.matchMedia("(max-width: 768px)");
  const updateFabStyle = (e) => {
    if (e.matches) {
      fab.style.width = "48px";
      fab.style.height = "48px";
      fab.style.bottom = "20px";
      fab.style.right = "20px";
    } else {
      fab.style.width = "56px";
      fab.style.height = "56px";
      fab.style.bottom = "30px";
      fab.style.right = "30px";
    }
  };
  updateFabStyle(mediaQuery);
  mediaQuery.addListener(updateFabStyle);

  // Dark mode adjustments
  const darkModeQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const updateFabTheme = (e) => {
    if (e.matches) {
      // Dark mode
      fab.style.background =
        "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)";
      fab.style.boxShadow = "0 4px 12px rgba(124, 58, 237, 0.5)";
    } else {
      // Light mode
      fab.style.background =
        "linear-gradient(135deg, #667eea 0%, #764ba2 100%)";
      fab.style.boxShadow = "0 4px 12px rgba(102, 126, 234, 0.4)";
    }
  };
  updateFabTheme(darkModeQuery);
  darkModeQuery.addListener(updateFabTheme);

  // Hover effect
  fab.addEventListener("mouseenter", () => {
    fab.style.transform = "scale(1.1)";
    const isDark = darkModeQuery.matches;
    fab.style.boxShadow = isDark
      ? "0 6px 20px rgba(124, 58, 237, 0.7)"
      : "0 6px 20px rgba(102, 126, 234, 0.6)";
  });

  fab.addEventListener("mouseleave", () => {
    fab.style.transform = "scale(1)";
    const isDark = darkModeQuery.matches;
    fab.style.boxShadow = isDark
      ? "0 4px 12px rgba(124, 58, 237, 0.5)"
      : "0 4px 12px rgba(102, 126, 234, 0.4)";
  });

  // Click handler with animation
  fab.addEventListener("click", () => {
    // Add click animation
    fab.style.transform = "scale(0.9)";
    setTimeout(() => {
      fab.style.transform = "scale(1)";
    }, 150);

    // Trigger extraction
    chrome.runtime.sendMessage({ action: "extractMedia" });

    // Send message to self to start extraction
    const event = new CustomEvent("extractMediaClick");
    document.dispatchEvent(event);
  });

  // Touch support for mobile
  fab.addEventListener("touchstart", (e) => {
    e.preventDefault();
    fab.style.transform = "scale(1.1)";
    fab.style.boxShadow = "0 6px 20px rgba(102, 126, 234, 0.6)";
  });

  fab.addEventListener("touchend", (e) => {
    e.preventDefault();
    fab.style.transform = "scale(0.9)";
    setTimeout(() => {
      fab.style.transform = "scale(1)";
    }, 150);

    // Trigger extraction
    chrome.runtime.sendMessage({ action: "extractMedia" });

    const event = new CustomEvent("extractMediaClick");
    document.dispatchEvent(event);
  });

  // Add to page
  document.body.appendChild(fab);

  // Listen for custom event
  document.addEventListener("extractMediaClick", () => {
    // Show initial loading indicator
    const loadingDiv = updateLoadingIndicator("Đang phát hiện số trang...");

    // Extract media with progress updates
    extractAllMedia((current, total) => {
      updateLoadingIndicator("Đang trích xuất media...", current, total);
    }).then((result) => {
      // Remove loading indicator
      loadingDiv.remove();

      if (result.success) {
        // Show success notification
        const successDiv = document.createElement("div");
        successDiv.style.cssText = `
          position: fixed;
          top: 20px;
          right: 20px;
          background: #52c41a;
          color: white;
          padding: 15px 20px;
          border-radius: 4px;
          z-index: 999999;
          box-shadow: 0 2px 8px rgba(0,0,0,0.15);
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        `;
        successDiv.innerHTML = `
          ✓ Đã trích xuất ${
            result.media.images.length + result.media.videos.length
          } media<br>
          <small>Từ ${result.totalPages} trang</small>
        `;
        document.body.appendChild(successDiv);
        setTimeout(() => successDiv.remove(), 2000);

        // Send to background script to open viewer
        chrome.runtime.sendMessage({
          action: "openViewer",
          media: result.media,
          sourceUrl: window.location.href,
        });
      } else {
        // Show error
        const errorDiv = document.createElement("div");
        errorDiv.style.cssText = `
          position: fixed;
          top: 20px;
          right: 20px;
          background: #ff4d4f;
          color: white;
          padding: 15px 20px;
          border-radius: 4px;
          z-index: 999999;
          box-shadow: 0 2px 8px rgba(0,0,0,0.15);
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        `;
        errorDiv.textContent = result.error || "Lỗi khi trích xuất media";
        document.body.appendChild(errorDiv);
        setTimeout(() => errorDiv.remove(), 3000);
      }
    });
  });
}

// Initialize floating button on Xenforo pages
async function initializeExtension() {
  const isDomainEnabled = await isCurrentDomainEnabled();

  if (!isDomainEnabled) {
    console.log(
      "XAMVN LEAKER: Extension is disabled for this domain. Please enable it in the extension popup."
    );
    return;
  }

  if (isXenforoForum()) {
    // Wait for DOM to be ready
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", createFloatingButton);
    } else {
      createFloatingButton();
    }
  }
}

// Initialize extension
initializeExtension();

// Listen for domain settings changes
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === "local") {
    if (changes.enabledDomains) {
      // Re-check if extension should be enabled/disabled
      isCurrentDomainEnabled().then((isEnabled) => {
        const fab = document.getElementById("xenforo-media-extractor-fab");

        if (isEnabled && !fab && isXenforoForum()) {
          // Domain was just enabled, create button
          createFloatingButton();
        } else if (!isEnabled && fab) {
          // Domain was just disabled, remove button
          fab.remove();
        }
      });
    }
  }
});

// Check if current page is a Xenforo forum
function isXenforoForum() {
  // Check for common Xenforo indicators
  return (
    document.querySelector("html.has-no-js, html.has-js") !== null ||
    document.querySelector('meta[name="generator"][content*="XenForo"]') !==
      null ||
    document.querySelector("[data-xf-init]") !== null ||
    document.querySelector(".p-body") !== null
  );
}

// Check if image should be filtered out
function shouldFilterImage(img, src) {
  // Filter out by class names (avatars, emoji, smilies, icons)
  const classList = img.className.toLowerCase();
  if (
    classList.includes("avatar") ||
    classList.includes("emoji") ||
    classList.includes("smilie") ||
    classList.includes("smily") ||
    classList.includes("icon") ||
    classList.includes("rating")
  ) {
    return true;
  }

  // Filter out by URL patterns
  const urlLower = src.toLowerCase();
  const excludePatterns = [
    "avatar",
    "emoji",
    "smilie",
    "smily",
    "emoticon",
    "icon",
    "logo",
    "badge",
    "trophy",
    "medal",
    "rating",
    "rank",
    "style_",
    "styles/",
    "/xenforo/",
    "/data/assets/",
    "/styles/default/xenforo/",
  ];

  if (excludePatterns.some((pattern) => urlLower.includes(pattern))) {
    return true;
  }

  // Filter out by parent elements (avatars are usually in specific containers)
  const parentClasses = img.parentElement?.className?.toLowerCase() || "";
  const parentParentClasses =
    img.parentElement?.parentElement?.className?.toLowerCase() || "";

  if (
    parentClasses.includes("avatar") ||
    parentParentClasses.includes("avatar") ||
    parentClasses.includes("message-avatar") ||
    parentClasses.includes("user-avatar")
  ) {
    return true;
  }

  // Check if image is in message signature (often contains small icons)
  if (img.closest(".message-signature") || img.closest(".signature")) {
    return true;
  }

  // Filter by size - images smaller than 50x50 are likely icons/emoji
  const width = img.width || img.naturalWidth || 0;
  const height = img.height || img.naturalHeight || 0;

  if ((width > 0 && width < 50) || (height > 0 && height < 50)) {
    return true;
  }

  // Filter broken images (naturalWidth/Height = 0 means image failed to load)
  if (img.complete && img.naturalWidth === 0) {
    return true;
  }

  // Filter by alt text
  const alt = img.alt?.toLowerCase() || "";
  if (
    alt.includes("emoji") ||
    alt.includes("icon") ||
    alt.includes("avatar") ||
    alt === ":)" ||
    alt === ":(" ||
    alt === ":d" ||
    alt.length <= 3
  ) {
    return true;
  }

  return false;
}

// Get full resolution URL for image
function getFullResolutionImageUrl(img) {
  // Priority 1: data-full-url attribute (if exists)
  const dataFullUrl = img.getAttribute("data-full-url");
  if (dataFullUrl && !dataFullUrl.includes("data:image")) {
    return dataFullUrl;
  }

  // Priority 2: data-url attribute (Xenforo lightbox)
  const dataUrl = img.getAttribute("data-url");
  if (dataUrl && !dataUrl.includes("data:image")) {
    return dataUrl;
  }

  // Priority 3: Parent link href (for attachments and galleries)
  const parentLink = img.closest("a");
  if (parentLink && parentLink.href) {
    const href = parentLink.href;
    // Check if it's an image URL (not a page link)
    if (
      href.match(/\.(jpg|jpeg|png|gif|webp|bmp|svg)(\?|$)/i) ||
      href.includes("/attachments/") ||
      href.includes("/data/")
    ) {
      return href;
    }
  }

  // Priority 4: data-src attribute
  const dataSrc = img.getAttribute("data-src");
  if (dataSrc && !dataSrc.includes("data:image")) {
    return dataSrc;
  }

  // Priority 5: Regular src attribute
  let src = img.src;
  if (!src || src.includes("data:image")) {
    return null;
  }

  // Remove thumbnail/preview suffixes from Xenforo attachment URLs
  // Examples: /attachments/123.456-thumbnail -> /attachments/123.456/
  //          /attachments/123.456/preview -> /attachments/123.456/
  if (src.includes("/attachments/")) {
    src = src.replace(/-thumbnail(\?|$)/, "/");
    src = src.replace(/\/preview(\?|$)/, "/");
    src = src.replace(/-small(\?|$)/, "/");
    src = src.replace(/-medium(\?|$)/, "/");
  }

  return src;
}

// Get full resolution URL for video
function getFullResolutionVideoUrl(video) {
  // Priority 1: data-full-url or data-url
  const dataFullUrl = video.getAttribute("data-full-url");
  if (dataFullUrl && !dataFullUrl.includes("data:video")) {
    return dataFullUrl;
  }

  const dataUrl = video.getAttribute("data-url");
  if (dataUrl && !dataUrl.includes("data:video")) {
    return dataUrl;
  }

  // Priority 2: Parent link href
  const parentLink = video.closest("a");
  if (parentLink && parentLink.href) {
    const href = parentLink.href;
    if (
      href.match(/\.(mp4|webm|ogg|mov|avi|mkv)(\?|$)/i) ||
      href.includes("/attachments/")
    ) {
      return href;
    }
  }

  // Priority 3: Check all source elements
  const sources = video.querySelectorAll("source");
  if (sources.length > 0) {
    // Get all valid source URLs
    const sourceUrls = [];
    sources.forEach((source) => {
      const src = source.src || source.getAttribute("src");
      if (src && !src.includes("data:video")) {
        sourceUrls.push(src);
      }
    });
    // Return first valid source (priority: mp4 > webm > others)
    if (sourceUrls.length > 0) {
      const mp4Source = sourceUrls.find((url) =>
        url.toLowerCase().includes(".mp4")
      );
      if (mp4Source) return mp4Source;
      return sourceUrls[0];
    }
  }

  // Priority 4: data-src
  const dataSrc = video.getAttribute("data-src");
  if (dataSrc && !dataSrc.includes("data:video")) {
    return dataSrc;
  }

  // Priority 5: Regular src
  let src = video.src;
  if (!src || src.includes("data:video")) {
    return null;
  }

  // Remove preview suffixes
  if (src.includes("/attachments/")) {
    src = src.replace(/-preview(\?|$)/, "/");
    src = src.replace(/-thumbnail(\?|$)/, "/");
  }

  return src;
}

// Get all video URLs from source elements (returns array)
function getAllVideoUrlsFromSources(video) {
  const urls = [];

  // Get all source elements
  const sources = video.querySelectorAll("source");
  sources.forEach((source) => {
    const src = source.src || source.getAttribute("src");
    if (src && !src.includes("data:video")) {
      urls.push(src);
    }
  });

  return urls;
}

// Extract media from current page
function extractMediaFromPage() {
  const media = {
    images: new Set(),
    videos: new Set(),
  };

  // Extract images from various Xenforo elements - ONLY from message content
  const imageSelectors = [
    ".message-body img", // Post images
    ".bbWrapper img", // BB code images
    ".message-attachment img", // Attachments
    ".message-attachments img", // Attachments alternative
    "article.message .message-content img", // Message content images
    ".js-lbImage", // Lightbox images
    '[data-attachment-type="image"] img', // Data attachment images
  ];

  imageSelectors.forEach((selector) => {
    const images = document.querySelectorAll(selector);
    images.forEach((img) => {
      // Get full resolution URL
      const fullSrc = getFullResolutionImageUrl(img);

      if (!fullSrc) {
        return;
      }

      // Filter out unwanted images
      if (shouldFilterImage(img, fullSrc)) {
        return;
      }

      // Remove query parameters to get clean URL
      const cleanUrl = fullSrc.split("?")[0];
      media.images.add(cleanUrl);
    });
  });

  // Extract videos from various sources
  const videoSelectors = [
    "video",
    ".bbCodeBlock--video video",
    '[data-attachment-type="video"] video',
  ];

  videoSelectors.forEach((selector) => {
    const videos = document.querySelectorAll(selector);
    videos.forEach((video) => {
      // Get full resolution URL
      const fullSrc = getFullResolutionVideoUrl(video);
      if (fullSrc) {
        // Remove query parameters
        const cleanUrl = fullSrc.split("?")[0];
        media.videos.add(cleanUrl);
      }

      // Also get all URLs from source elements
      const sourceUrls = getAllVideoUrlsFromSources(video);
      sourceUrls.forEach((url) => {
        const cleanUrl = url.split("?")[0];
        media.videos.add(cleanUrl);
      });
    });
  });

  // Extract embedded videos (YouTube, Vimeo, etc.)
  const iframes = document.querySelectorAll(
    'iframe[src*="youtube"], iframe[src*="vimeo"], iframe[src*="dailymotion"]'
  );
  iframes.forEach((iframe) => {
    media.videos.add(iframe.src);
  });

  // Extract from BB code media tags
  const bbMedia = document.querySelectorAll(
    ".bbMediaWrapper, .bbCodeBlock--video"
  );
  bbMedia.forEach((wrapper) => {
    const dataUrl =
      wrapper.getAttribute("data-url") || wrapper.getAttribute("data-s");
    if (dataUrl) {
      if (dataUrl.match(/\.(mp4|webm|ogg|mov)$/i)) {
        media.videos.add(dataUrl);
      }
    }
  });

  return {
    images: Array.from(media.images),
    videos: Array.from(media.videos),
  };
}

// Check if there are multiple pages in the thread
function getThreadPages() {
  const pagination = document.querySelector(".pageNav");
  if (!pagination) return [window.location.href];

  const pages = [];
  const lastPage = pagination.querySelector(".pageNav-page:last-child");
  const totalPages = lastPage ? parseInt(lastPage.textContent) : 1;

  // Get base URL
  const currentUrl = new URL(window.location.href);
  const baseUrl = currentUrl.origin + currentUrl.pathname;

  for (let i = 1; i <= totalPages; i++) {
    if (i === 1) {
      pages.push(baseUrl);
    } else {
      pages.push(`${baseUrl}page-${i}`);
    }
  }

  return pages;
}

// Extract media from all pages
async function extractAllMedia(progressCallback) {
  if (!isXenforoForum()) {
    return {
      success: false,
      error: "This does not appear to be a Xenforo forum",
    };
  }

  // Create new AbortController for this extraction
  extractionAbortController = new AbortController();
  isExtracting = true;

  const allMedia = {
    images: [],
    videos: [],
  };

  // Get all thread pages first
  const pages = getThreadPages();
  console.log(`Found ${pages.length} pages to extract from`);

  try {
    // Extract from all pages
    for (let i = 0; i < pages.length; i++) {
      // Check if extraction was aborted
      if (extractionAbortController.signal.aborted) {
        console.log("Extraction aborted by user");
        return {
          success: false,
          error: "Extraction cancelled",
          aborted: true,
        };
      }

      try {
        // Update progress
        if (progressCallback) {
          progressCallback(i + 1, pages.length);
        }

        if (i === 0) {
          // First page - use current DOM
          const currentPageMedia = extractMediaFromPage();
          allMedia.images.push(...currentPageMedia.images);
          allMedia.videos.push(...currentPageMedia.videos);
        } else {
          // Other pages - fetch and parse with abort signal
          const response = await fetch(pages[i], {
            signal: extractionAbortController.signal,
          });

          if (!response.ok) {
            console.error(
              `Failed to fetch page ${pages[i]}: ${response.status}`
            );
            continue;
          }

          const html = await response.text();
          const parser = new DOMParser();
          const doc = parser.parseFromString(html, "text/html");

          // Create temporary context for extraction
          const tempDiv = document.createElement("div");
          tempDiv.innerHTML = html;

          // Extract from this page
          const pageMedia = extractMediaFromTempDOM(tempDiv);
          allMedia.images.push(...pageMedia.images);
          allMedia.videos.push(...pageMedia.videos);

          console.log(
            `Page ${i + 1}: Found ${pageMedia.images.length} images, ${
              pageMedia.videos.length
            } videos`
          );
        }

        // Small delay to avoid rate limiting (also check for abort)
        if (i < pages.length - 1) {
          await new Promise((resolve, reject) => {
            const timeout = setTimeout(resolve, 200);
            extractionAbortController.signal.addEventListener("abort", () => {
              clearTimeout(timeout);
              reject(new Error("Aborted"));
            });
          });
        }
      } catch (error) {
        if (error.name === "AbortError" || error.message === "Aborted") {
          console.log("Extraction aborted during fetch");
          return {
            success: false,
            error: "Extraction cancelled",
            aborted: true,
          };
        }
        console.error(`Error fetching page ${pages[i]}:`, error);
      }
    }
  } finally {
    isExtracting = false;
    extractionAbortController = null;
  }

  // Remove duplicates
  const uniqueImages = [...new Set(allMedia.images)];
  const uniqueVideos = [...new Set(allMedia.videos)];

  console.log(
    `Total: ${uniqueImages.length} images, ${uniqueVideos.length} videos (after deduplication)`
  );

  return {
    success: true,
    media: {
      images: uniqueImages,
      videos: uniqueVideos,
    },
    totalPages: pages.length,
  };
}

// Extract media from temporary DOM
function extractMediaFromTempDOM(container) {
  const media = {
    images: [],
    videos: [],
  };

  // Extract images - only from message content areas
  const imageSelectors = [
    ".message-body img",
    ".bbWrapper img",
    ".message-attachment img",
    ".message-attachments img",
    ".message-content img",
    '[data-attachment-type="image"] img',
  ];

  imageSelectors.forEach((selector) => {
    const images = container.querySelectorAll(selector);
    images.forEach((img) => {
      // Get full resolution URL
      const fullSrc = getFullResolutionImageUrl(img);

      if (!fullSrc) {
        return;
      }

      // Apply same filters as extractMediaFromPage
      const urlLower = fullSrc.toLowerCase();
      const classList = img.className?.toLowerCase() || "";

      // Filter by URL and class
      const excludePatterns = [
        "avatar",
        "emoji",
        "smilie",
        "smily",
        "emoticon",
        "icon",
        "logo",
        "badge",
        "trophy",
        "medal",
        "rating",
        "rank",
        "style_",
        "styles/",
        "/xenforo/",
        "/data/assets/",
        "/styles/default/xenforo/",
      ];

      if (excludePatterns.some((pattern) => urlLower.includes(pattern))) {
        return;
      }

      if (
        classList.includes("avatar") ||
        classList.includes("emoji") ||
        classList.includes("smilie") ||
        classList.includes("icon")
      ) {
        return;
      }

      const cleanUrl = fullSrc.split("?")[0];
      media.images.push(cleanUrl);
    });
  });

  // Extract videos
  const videos = container.querySelectorAll("video");
  videos.forEach((video) => {
    // Get full resolution URL
    const fullSrc = getFullResolutionVideoUrl(video);
    if (fullSrc) {
      const cleanUrl = fullSrc.split("?")[0];
      media.videos.push(cleanUrl);
    }

    // Also get all URLs from source elements
    const sourceUrls = getAllVideoUrlsFromSources(video);
    sourceUrls.forEach((url) => {
      const cleanUrl = url.split("?")[0];
      media.videos.push(cleanUrl);
    });
  });

  return media;
}

// Create or update loading indicator
function updateLoadingIndicator(message, current = null, total = null) {
  let loadingDiv = document.getElementById("xenforo-media-extractor-loading");

  if (!loadingDiv) {
    loadingDiv = document.createElement("div");
    loadingDiv.id = "xenforo-media-extractor-loading";
    loadingDiv.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #1890ff;
      color: white;
      padding: 15px 20px;
      border-radius: 4px;
      z-index: 999999;
      box-shadow: 0 2px 8px rgba(0,0,0,0.15);
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      min-width: 200px;
    `;
    document.body.appendChild(loadingDiv);
  }

  let text = message;
  if (current !== null && total !== null) {
    text = `${message}<br><small>Trang ${current}/${total}</small>`;
  }
  loadingDiv.innerHTML = text;

  return loadingDiv;
}

// Listen for messages from background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "extractMedia") {
    // Check if domain is enabled before extracting
    isCurrentDomainEnabled().then((isEnabled) => {
      if (!isEnabled) {
        // Show error notification
        const errorDiv = document.createElement("div");
        errorDiv.style.cssText = `
          position: fixed;
          top: 20px;
          right: 20px;
          background: #ff4d4f;
          color: white;
          padding: 15px 20px;
          border-radius: 4px;
          z-index: 999999;
          box-shadow: 0 2px 8px rgba(0,0,0,0.15);
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        `;
        errorDiv.innerHTML =
          "⚠️ Extension chưa được kích hoạt cho domain này.<br><small>Vui lòng bật trong popup extension.</small>";
        document.body.appendChild(errorDiv);
        setTimeout(() => errorDiv.remove(), 3000);
        return;
      }

      // Show initial loading indicator
      const loadingDiv = updateLoadingIndicator("Đang phát hiện số trang...");

      // Extract media with progress updates
      extractAllMedia((current, total) => {
        updateLoadingIndicator("Đang trích xuất media...", current, total);
      }).then((result) => {
        // Remove loading indicator
        loadingDiv.remove();

        if (result.success) {
          // Show success notification
          const successDiv = document.createElement("div");
          successDiv.style.cssText = `
          position: fixed;
          top: 20px;
          right: 20px;
          background: #52c41a;
          color: white;
          padding: 15px 20px;
          border-radius: 4px;
          z-index: 999999;
          box-shadow: 0 2px 8px rgba(0,0,0,0.15);
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        `;
          successDiv.innerHTML = `
          ✓ Đã trích xuất ${
            result.media.images.length + result.media.videos.length
          } media<br>
          <small>Từ ${result.totalPages} trang</small>
        `;
          document.body.appendChild(successDiv);
          setTimeout(() => successDiv.remove(), 2000);

          // Send to background script to open viewer
          chrome.runtime.sendMessage({
            action: "openViewer",
            media: result.media,
            sourceUrl: window.location.href,
          });
        } else {
          // Show error
          const errorDiv = document.createElement("div");
          errorDiv.style.cssText = `
          position: fixed;
          top: 20px;
          right: 20px;
          background: #ff4d4f;
          color: white;
          padding: 15px 20px;
          border-radius: 4px;
          z-index: 999999;
          box-shadow: 0 2px 8px rgba(0,0,0,0.15);
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        `;
          errorDiv.textContent = result.error || "Lỗi khi trích xuất media";
          document.body.appendChild(errorDiv);
          setTimeout(() => errorDiv.remove(), 3000);
        }
      });
    });

    sendResponse({ received: true });
  }
  return true;
});

// Cleanup extraction when page is being unloaded
function cleanupExtraction() {
  if (isExtracting && extractionAbortController) {
    console.log("Page unload detected, aborting extraction...");
    extractionAbortController.abort();
    isExtracting = false;

    // Remove loading indicators
    const loadingDiv = document.querySelector(
      '[style*="position: fixed"][style*="top: 20px"]'
    );
    if (loadingDiv) {
      loadingDiv.remove();
    }
  }
}

// Listen for page unload
window.addEventListener("beforeunload", cleanupExtraction);

// Listen for page visibility change (tab switch, minimize)
document.addEventListener("visibilitychange", () => {
  if (document.hidden && isExtracting) {
    console.log("Page hidden during extraction, aborting...");
    cleanupExtraction();
  }
});

// Listen for page navigation (History API)
window.addEventListener("pagehide", cleanupExtraction);

// Cleanup on script unload
if (typeof window !== "undefined") {
  window.addEventListener("unload", cleanupExtraction);
}
