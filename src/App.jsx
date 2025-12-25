import { useState, useEffect } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { Button } from "./components/Button";
import { Card } from "./components/Card";
import { Tabs } from "./components/Tabs";
import { Switch } from "./components/Switch";
import { Empty } from "./components/Empty";
import { Spin } from "./components/Spin";
import "./App.css";

// Icons - All icons are sized consistently
const PictureIcon = () => (
  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

const VideoIcon = () => (
  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
  </svg>
);

const AppstoreIcon = () => (
  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
  </svg>
);

const LinkIcon = () => (
  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
  </svg>
);


const PlayCircleIcon = () => (
  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const DeleteIcon = () => (
  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

const GridIcon = () => (
  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
  </svg>
);

const ListIcon = () => (
  <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);

function App() {
  const [loading, setLoading] = useState(true);
  const [mediaData, setMediaData] = useState({ images: [], videos: [] });
  const [sourceUrl, setSourceUrl] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [loadingImages, setLoadingImages] = useState(new Set());


  // Detect system theme preference
  useEffect(() => {
    const darkModeQuery = window.matchMedia("(prefers-color-scheme: dark)");

    // Set initial theme
    setIsDarkMode(darkModeQuery.matches);

    // Listen for theme changes
    const handleThemeChange = (e) => {
      setIsDarkMode(e.matches);
    };

    darkModeQuery.addEventListener("change", handleThemeChange);

    // Cleanup
    return () => {
      darkModeQuery.removeEventListener("change", handleThemeChange);
    };
  }, []);

  // Apply dark mode class to body
  useEffect(() => {
    if (isDarkMode) {
      document.body.classList.add("dark-mode");
      document.documentElement.classList.add("dark");
    } else {
      document.body.classList.remove("dark-mode");
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  useEffect(() => {
    // Get media data from background script
    // eslint-disable-next-line no-undef
    if (typeof chrome !== "undefined" && chrome.runtime) {
      // eslint-disable-next-line no-undef
      chrome.runtime.sendMessage({ action: "getMediaData" }, (response) => {
        if (response && response.success) {
          setMediaData(response.data.media);
          setSourceUrl(response.data.sourceUrl);
        } else {
          toast.error("Không thể tải dữ liệu media");
        }
        setLoading(false);
      });
    } else {
      // For development/preview
      setMediaData({
        images: [],
        videos: [],
      });
      setLoading(false);
    }
  }, []);

  // Initialize loading state for all media
  useEffect(() => {
    const allUrls = [...mediaData.images, ...mediaData.videos];
    setLoadingImages(new Set(allUrls));
  }, [mediaData]);

  const allMedia = [...mediaData.images, ...mediaData.videos];

  // Get current tab items
  const getCurrentTabItems = () => {
    switch (activeTab) {
      case "all":
        return allMedia;
      case "images":
        return mediaData.images;
      case "videos":
        return mediaData.videos;
      default:
        return allMedia;
    }
  };


  // Remove broken media manually
  const removeBrokenMedia = async () => {
    const toastId = toast.loading("🔍 Đang kiểm tra media lỗi...", {
      position: "bottom-right",
      autoClose: false,
    });

    let brokenCount = 0;
    const allUrls = [...mediaData.images, ...mediaData.videos];

    // Check each URL
    for (let i = 0; i < allUrls.length; i++) {
      const url = allUrls[i];

      try {
        const response = await fetch(url, { method: "HEAD" });
        if (!response.ok) {
          // Remove broken media
          setMediaData((prev) => ({
            images: prev.images.filter((img) => img !== url),
            videos: prev.videos.filter((vid) => vid !== url),
          }));


          // Remove from loading state
          setLoadingImages((prev) => {
            const newSet = new Set(prev);
            newSet.delete(url);
            return newSet;
          });

          brokenCount++;
        } else {
          // Media is OK - remove from loading state
          setLoadingImages((prev) => {
            const newSet = new Set(prev);
            newSet.delete(url);
            return newSet;
          });
        }
      } catch {
        // Network error or CORS - assume broken
        setMediaData((prev) => ({
          images: prev.images.filter((img) => img !== url),
          videos: prev.videos.filter((vid) => vid !== url),
        }));


        // Remove from loading state
        setLoadingImages((prev) => {
          const newSet = new Set(prev);
          newSet.delete(url);
          return newSet;
        });

        brokenCount++;
      }

      // Update progress
      const progress = Math.round(((i + 1) / allUrls.length) * 100);
      toast.update(toastId, {
        render: `🔍 Kiểm tra: ${i + 1}/${allUrls.length} (${progress}%)`,
      });
    }

    // Show result
    if (brokenCount > 0) {
      toast.update(toastId, {
        render: `✅ Đã xóa ${brokenCount} media lỗi`,
        type: "success",
        isLoading: false,
        autoClose: 3000,
        closeButton: true,
      });
    } else {
      toast.update(toastId, {
        render: "✅ Không tìm thấy media lỗi",
        type: "info",
        isLoading: false,
        autoClose: 3000,
        closeButton: true,
      });
    }
  };


  const renderMediaGrid = (items, forceType = null) => {
    if (items.length === 0) {
      return (
        <Empty
          description={
            forceType === "image"
              ? "Không tìm thấy hình ảnh nào"
              : forceType === "video"
              ? "Không tìm thấy video nào"
              : "Không tìm thấy media nào"
          }
          className="mt-12"
        />
      );
    }

    return (
      <div className="p-3 sm:p-4 md:p-5">
        {/* Toolbar */}
        <div className="sticky top-0 z-[100] bg-white dark:bg-[#1f1f1f] px-3 sm:px-4 md:px-5 py-2 sm:py-3 border-b border-gray-200 dark:border-gray-700 shadow-sm mb-4 flex flex-wrap justify-between items-center gap-2 sm:gap-3">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <Button
              type="default"
              size="default"
              icon={<DeleteIcon />}
              onClick={removeBrokenMedia}
              disabled={allMedia.length === 0}
              className="min-w-[36px] sm:min-w-[80px] md:min-w-[100px] h-8 sm:h-9 text-xs sm:text-sm text-red-500 hover:text-white hover:bg-red-500 border-red-500 dark:text-red-400 dark:border-red-400 dark:hover:bg-red-500"
            >
              <span className="hidden sm:inline">Xóa lỗi</span>
            </Button>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* View Mode Toggle */}
            <div className="flex items-center gap-0.5 bg-gray-100 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded h-8 sm:h-9 px-0.5">
              <button
                onClick={() => setViewMode('grid')}
                className={`px-2 py-1 rounded transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-white dark:bg-gray-700 text-[#1890ff] dark:text-[#177ddc] shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
                title="Grid view"
              >
                <GridIcon />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`px-2 py-1 rounded transition-colors ${
                  viewMode === 'list'
                    ? 'bg-white dark:bg-gray-700 text-[#1890ff] dark:text-[#177ddc] shadow-sm'
                    : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                }`}
                title="List view"
              >
                <ListIcon />
              </button>
            </div>
          </div>
        </div>

        {/* Media Gallery - Grid or List View */}
        {viewMode === 'grid' ? (
          <div className="masonry-grid">
            {items.map((url, index) => {
              const isImage =
                forceType === "image" ||
                (forceType === null && mediaData.images.includes(url));
              const type = isImage ? "image" : "video";

              return (
                <Card
                  key={`${type}-${index}`}
                  hoverable
                  bodyStyle={{ padding: 0 }}
                  className="overflow-hidden transition-all duration-300 mb-4 sm:mb-6 break-inside-avoid"
                >
                  <div className="relative w-full bg-gray-100 dark:bg-gray-800 group">

                    {/* Loading spinner */}
                    {loadingImages.has(url) && (
                      <div className="absolute inset-0 flex items-center justify-center bg-white/90 dark:bg-gray-900/90 z-3 min-h-[200px]">
                        <Spin size="large" />
                      </div>
                    )}

                    {/* Media - Natural size, fit content */}
                    <div className="w-full flex items-center justify-center bg-gray-100 dark:bg-gray-800">
                      {isImage ? (
                        <img
                          src={url}
                          alt={`Image ${index + 1}`}
                          className="w-full h-auto object-contain"
                          style={{ display: 'block' }}
                          onLoad={(e) => {
                            setLoadingImages((prev) => {
                              const newSet = new Set(prev);
                              newSet.delete(url);
                              return newSet;
                            });
                          }}
                          onError={() => {
                            setLoadingImages((prev) => {
                              const newSet = new Set(prev);
                              newSet.delete(url);
                              return newSet;
                            });
                          }}
                        />
                      ) : (
                        <video
                          src={url}
                          controls
                          className="w-full h-auto object-contain"
                          style={{ display: 'block' }}
                          onLoadedData={() => {
                            setLoadingImages((prev) => {
                              const newSet = new Set(prev);
                              newSet.delete(url);
                              return newSet;
                            });
                          }}
                          onError={() => {
                            setLoadingImages((prev) => {
                              const newSet = new Set(prev);
                              newSet.delete(url);
                              return newSet;
                            });
                          }}
                        />
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          /* List View - Simple gallery style */
          <div className="space-y-4">
            {items.map((url, index) => {
              const isImage =
                forceType === "image" ||
                (forceType === null && mediaData.images.includes(url));
              const type = isImage ? "image" : "video";

              return (
                <Card
                  key={`${type}-${index}`}
                  hoverable
                  bodyStyle={{ padding: 0 }}
                  className="overflow-hidden transition-all duration-300"
                >
                  <div className="relative w-full bg-gray-100 dark:bg-gray-800 group">

                    {/* Loading spinner */}
                    {loadingImages.has(url) && (
                      <div className="absolute inset-0 flex items-center justify-center bg-white/90 dark:bg-gray-900/90 z-3 min-h-[200px]">
                        <Spin size="large" />
                      </div>
                    )}

                    {/* Media - Full width, natural size */}
                    <div className="w-full flex items-center justify-center bg-gray-100 dark:bg-gray-800">
                      {isImage ? (
                        <img
                          src={url}
                          alt={`Image ${index + 1}`}
                          className="w-full h-auto object-contain"
                          style={{ display: 'block' }}
                          onLoad={() => {
                            setLoadingImages((prev) => {
                              const newSet = new Set(prev);
                              newSet.delete(url);
                              return newSet;
                            });
                          }}
                          onError={() => {
                            setLoadingImages((prev) => {
                              const newSet = new Set(prev);
                              newSet.delete(url);
                              return newSet;
                            });
                          }}
                        />
                      ) : (
                        <video
                          src={url}
                          controls
                          className="w-full h-auto object-contain"
                          style={{ display: 'block' }}
                          onLoadedData={() => {
                            setLoadingImages((prev) => {
                              const newSet = new Set(prev);
                              newSet.delete(url);
                              return newSet;
                            });
                          }}
                          onError={() => {
                            setLoadingImages((prev) => {
                              const newSet = new Set(prev);
                              newSet.delete(url);
                              return newSet;
                            });
                          }}
                        />
                      )}
                    </div>

                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    );
  };

  const tabItems = [
    {
      key: "all",
      label: "Tất cả",
      icon: <AppstoreIcon />,
      badge: allMedia.length,
      children: renderMediaGrid(allMedia, null),
    },
    {
      key: "images",
      label: "Hình ảnh",
      icon: <PictureIcon />,
      badge: mediaData.images.length,
      children: renderMediaGrid(mediaData.images, "image"),
    },
    {
      key: "videos",
      label: "Video",
      icon: <VideoIcon />,
      badge: mediaData.videos.length,
      children: renderMediaGrid(mediaData.videos, "video"),
    },
  ];

  const appContent = loading ? (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-[#141414]">
      <Spin size="large" tip="Đang tải dữ liệu media..." />
    </div>
  ) : (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-[#141414]">
      {/* Header */}
      <header className="px-3 sm:px-4 md:px-6 py-2 sm:py-3 bg-white dark:bg-[#1f1f1f] border-b border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-3">
          <h1 className="text-base sm:text-lg md:text-xl font-bold text-gray-900 dark:text-gray-100">
            XAMVN LEAKER
          </h1>
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 w-full sm:w-auto">
            {sourceUrl && (
              <a href={sourceUrl} target="_blank" rel="noopener noreferrer">
                <Button icon={<LinkIcon />} size="default" className="w-full sm:w-auto text-xs sm:text-sm h-8 sm:h-9">
                  <span className="hidden md:inline">Xem nguồn</span>
                </Button>
              </a>
            )}
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 px-3 sm:px-4 md:px-6 py-3 sm:py-4">
        {/* Tabs */}
        <Card>
          <Tabs items={tabItems} activeKey={activeTab} onChange={setActiveTab} />
        </Card>
      </main>

      {/* Footer */}
      <footer className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 bg-gray-50 dark:bg-[#1f1f1f] border-t border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <div className="flex flex-col items-center sm:items-start gap-0.5">
            <h5 className="text-sm font-semibold text-gray-900 dark:text-gray-100 m-0">
              XAMVN LEAKER
            </h5>
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center sm:text-left">
              Lọc ảnh/video từ thread XAMVN và các forum sử dụng mã nguồn Xenforo
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center sm:text-right">
              Version 1.1.0 | Made with ❤️
            </p>
          </div>
        </div>
      </footer>
    </div>
  );

  return (
    <>
      {appContent}
      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme={isDarkMode ? "dark" : "light"}
      />
    </>
  );
}

export default App;
