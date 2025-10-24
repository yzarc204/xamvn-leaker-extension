import { useState, useEffect, useRef } from "react";
import {
  Layout,
  Tabs,
  Card,
  Image,
  Button,
  Space,
  Typography,
  Spin,
  Empty,
  message,
  Badge,
  Statistic,
  Row,
  Col,
  Checkbox,
  Modal,
  ConfigProvider,
  theme,
  Switch,
  Tooltip,
} from "antd";
import {
  DownloadOutlined,
  PictureOutlined,
  VideoCameraOutlined,
  AppstoreOutlined,
  LinkOutlined,
  EyeOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  PlayCircleOutlined,
  FileImageOutlined,
  FileZipOutlined,
  LeftOutlined,
  RightOutlined,
  DeleteOutlined,
} from "@ant-design/icons";
import JSZip from "jszip";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./App.css";

const { Header, Content, Footer } = Layout;
const { Title, Text, Link } = Typography;

function App() {
  const [loading, setLoading] = useState(true);
  const [mediaData, setMediaData] = useState({ images: [], videos: [] });
  const [sourceUrl, setSourceUrl] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [downloading, setDownloading] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState(new Set());
  const [mediaPreview, setMediaPreview] = useState({
    visible: false,
    currentIndex: 0,
    items: [],
  });
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [downloadAsZip, setDownloadAsZip] = useState(false);
  const [loadingImages, setLoadingImages] = useState(new Set());

  // Ref for AbortController to cancel downloads
  const downloadAbortController = useRef(null);

  // Cleanup downloads on component unmount or page unload
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (downloading && downloadAbortController.current) {
        console.log("Page unload detected, aborting download...");
        downloadAbortController.current.abort();
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden && downloading && downloadAbortController.current) {
        console.log("Page hidden during download, aborting...");
        downloadAbortController.current.abort();
        setDownloading(false);
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      document.removeEventListener("visibilitychange", handleVisibilityChange);

      // Cleanup on unmount
      if (downloadAbortController.current) {
        downloadAbortController.current.abort();
      }
    };
  }, [downloading]);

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
    } else {
      document.body.classList.remove("dark-mode");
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
          message.error("Không thể tải dữ liệu media");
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

  // Navigate to next media
  const handleNextMedia = () => {
    setMediaPreview((prev) => {
      const nextIndex = (prev.currentIndex + 1) % prev.items.length;
      return { ...prev, currentIndex: nextIndex };
    });
  };

  // Navigate to previous media
  const handlePrevMedia = () => {
    setMediaPreview((prev) => {
      const prevIndex =
        (prev.currentIndex - 1 + prev.items.length) % prev.items.length;
      return { ...prev, currentIndex: prevIndex };
    });
  };

  // Keyboard navigation for media preview
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!mediaPreview.visible) return;

      if (e.key === "ArrowLeft") {
        handlePrevMedia();
      } else if (e.key === "ArrowRight") {
        handleNextMedia();
      } else if (e.key === "Escape") {
        setMediaPreview({ visible: false, currentIndex: 0, items: [] });
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mediaPreview]);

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

  // Toggle select all for current tab
  const toggleSelectAll = () => {
    const currentItems = getCurrentTabItems();
    const newSelected = new Set(selectedMedia);

    // Check if all current items are selected
    const allSelected = currentItems.every((url) => newSelected.has(url));

    if (allSelected) {
      // Deselect all current items
      currentItems.forEach((url) => newSelected.delete(url));
    } else {
      // Select all current items
      currentItems.forEach((url) => newSelected.add(url));
    }

    setSelectedMedia(newSelected);
  };

  // Toggle individual item
  const toggleMediaSelection = (url) => {
    const newSelected = new Set(selectedMedia);
    if (newSelected.has(url)) {
      newSelected.delete(url);
    } else {
      newSelected.add(url);
    }
    setSelectedMedia(newSelected);
  };

  // Open media preview
  const openMediaPreview = (url, items) => {
    const currentIndex = items.findIndex((item) => item === url);
    setMediaPreview({
      visible: true,
      currentIndex: currentIndex,
      items: items,
    });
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

          // Remove from selection
          setSelectedMedia((prev) => {
            const newSet = new Set(prev);
            newSet.delete(url);
            return newSet;
          });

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

        setSelectedMedia((prev) => {
          const newSet = new Set(prev);
          newSet.delete(url);
          return newSet;
        });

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

  // Map mimetype to file extension
  const getExtensionFromMimeType = (mimeType) => {
    const mimeMap = {
      // Images
      "image/jpeg": "jpg",
      "image/jpg": "jpg",
      "image/png": "png",
      "image/gif": "gif",
      "image/webp": "webp",
      "image/bmp": "bmp",
      "image/svg+xml": "svg",
      "image/tiff": "tiff",
      "image/x-icon": "ico",
      // Videos
      "video/mp4": "mp4",
      "video/webm": "webm",
      "video/ogg": "ogg",
      "video/avi": "avi",
      "video/mpeg": "mpeg",
      "video/quicktime": "mov",
      "video/x-msvideo": "avi",
      "video/x-matroska": "mkv",
    };
    return mimeMap[mimeType] || null;
  };

  // Get file extension from URL or mimetype
  const getFileExtension = async (url, type) => {
    // Try to get extension from URL first
    const urlParts = url.split("?")[0].split(".");
    if (urlParts.length > 1) {
      const ext = urlParts.pop().toLowerCase();
      // Check if it's a valid extension (3-4 characters, alphanumeric)
      if (ext.length >= 3 && ext.length <= 4 && /^[a-z0-9]+$/.test(ext)) {
        return ext;
      }
    }

    // If no valid extension in URL, fetch to get mimetype
    try {
      const response = await fetch(url, { method: "HEAD" });
      const mimeType = response.headers.get("content-type")?.split(";")[0];
      if (mimeType) {
        const ext = getExtensionFromMimeType(mimeType);
        if (ext) {
          return ext;
        }
      }
    } catch (error) {
      console.warn("Failed to fetch mimetype:", error);
    }

    // Fallback to default based on type
    return type === "image" ? "jpg" : "mp4";
  };

  const downloadMedia = async (url, index, type) => {
    try {
      const extension = await getFileExtension(url, type);
      const filename = `media_${type}_${index + 1}.${extension}`;

      // eslint-disable-next-line no-undef
      if (typeof chrome !== "undefined" && chrome.downloads) {
        // eslint-disable-next-line no-undef
        chrome.downloads.download({
          url: url,
          filename: filename,
          saveAs: false,
        });
      } else {
        // Fallback for non-extension environment
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        link.click();
      }
    } catch (error) {
      console.error("Error downloading:", error);
      message.error("Lỗi khi tải xuống");
    }
  };

  const downloadAll = async () => {
    const itemsToDownload =
      selectedMedia.size > 0 ? Array.from(selectedMedia) : getCurrentTabItems();

    if (itemsToDownload.length === 0) {
      message.warning("Không có media nào để tải xuống");
      return;
    }

    setDownloading(true);

    // Create AbortController for this download session
    downloadAbortController.current = new AbortController();

    // If user enabled ZIP mode, create zip
    if (downloadAsZip) {
      const toastId = toast.loading(
        `🗜️ Đang tải và nén ${itemsToDownload.length} media...`,
        {
          autoClose: false,
          closeButton: false,
        }
      );

      try {
        const zip = new JSZip();
        const folder = zip.folder("xenforo-media");

        // Download all files and add to zip
        for (let i = 0; i < itemsToDownload.length; i++) {
          // Check if download was aborted
          if (downloadAbortController.current.signal.aborted) {
            throw new Error("Download cancelled");
          }

          const url = itemsToDownload[i];
          const isImage = mediaData.images.includes(url);
          const type = isImage ? "image" : "video";

          try {
            // Update progress
            const progress = Math.round(
              ((i + 1) / itemsToDownload.length) * 100
            );
            toast.update(toastId, {
              render: `📥 Đang tải file ${i + 1}/${
                itemsToDownload.length
              } (${progress}%)`,
              type: "info",
              isLoading: true,
            });

            // Fetch the file with abort signal
            const response = await fetch(url, {
              signal: downloadAbortController.current.signal,
            });
            const blob = await response.blob();

            // Get file extension
            const extension = await getFileExtension(url, type);
            const filename = `media_${type}_${i + 1}.${extension}`;

            // Add to zip
            folder.file(filename, blob);
          } catch (error) {
            console.error(`Failed to download ${url}:`, error);
          }

          // Small delay to avoid rate limiting
          await new Promise((resolve) => setTimeout(resolve, 100));
        }

        // Generate zip file
        toast.update(toastId, {
          render: "📦 Đang nén file ZIP...",
          type: "info",
          isLoading: true,
        });

        const zipBlob = await zip.generateAsync(
          {
            type: "blob",
            compression: "DEFLATE",
            compressionOptions: { level: 6 },
          },
          (metadata) => {
            // Update compression progress
            const percent = metadata.percent.toFixed(0);
            toast.update(toastId, {
              render: `🗜️ Đang nén... ${percent}%`,
              type: "info",
              isLoading: true,
            });
          }
        );

        // Download zip file
        const timestamp = new Date()
          .toISOString()
          .replace(/[:.]/g, "-")
          .slice(0, -5);
        const zipFilename = `xenforo-media-${timestamp}.zip`;

        // eslint-disable-next-line no-undef
        if (typeof chrome !== "undefined" && chrome.downloads) {
          const reader = new FileReader();
          reader.onload = function (e) {
            // eslint-disable-next-line no-undef
            chrome.downloads.download({
              url: e.target.result,
              filename: zipFilename,
              saveAs: false,
            });
          };
          reader.readAsDataURL(zipBlob);
        } else {
          // Fallback for non-extension environment
          const link = document.createElement("a");
          link.href = URL.createObjectURL(zipBlob);
          link.download = zipFilename;
          link.click();
          URL.revokeObjectURL(link.href);
        }

        setDownloading(false);
        downloadAbortController.current = null;
        toast.update(toastId, {
          render: `✅ Đã nén và tải xuống ${itemsToDownload.length} media!`,
          type: "success",
          isLoading: false,
          autoClose: 3000,
          closeButton: true,
        });
      } catch (error) {
        console.error("Error creating zip:", error);
        setDownloading(false);
        downloadAbortController.current = null;

        // Check if it was aborted
        if (
          error.name === "AbortError" ||
          error.message === "Download cancelled"
        ) {
          toast.update(toastId, {
            render: "⚠️ Đã hủy tải xuống",
            type: "warning",
            isLoading: false,
            autoClose: 3000,
            closeButton: true,
          });
        } else {
          toast.update(toastId, {
            render: "❌ Lỗi khi tạo file ZIP",
            type: "error",
            isLoading: false,
            autoClose: 5000,
            closeButton: true,
          });
        }
      }
    } else {
      // Download individually (no ZIP)
      message.loading({
        content: `Đang tải xuống ${itemsToDownload.length} media...`,
        key: "download",
        duration: 0,
      });

      for (let i = 0; i < itemsToDownload.length; i++) {
        const url = itemsToDownload[i];
        const isImage = mediaData.images.includes(url);
        await downloadMedia(url, i, isImage ? "image" : "video");
        // Small delay between downloads
        await new Promise((resolve) => setTimeout(resolve, 100));
      }

      setDownloading(false);
      downloadAbortController.current = null;
      message.success({
        content: `Đã tải xuống ${itemsToDownload.length} tệp`,
        key: "download",
      });
    }

    // Clear selection after download
    if (selectedMedia.size > 0) {
      setSelectedMedia(new Set());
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
          style={{ marginTop: 50 }}
        />
      );
    }

    const currentItems = getCurrentTabItems();
    const allCurrentSelected =
      currentItems.length > 0 &&
      currentItems.every((url) => selectedMedia.has(url));

    return (
      <div style={{ padding: "20px" }}>
        {/* Sticky Selection Toolbar */}
        <div className="selection-toolbar">
          <div className="selection-toolbar-left">
            <Button
              type={allCurrentSelected ? "default" : "primary"}
              size="large"
              icon={
                allCurrentSelected ? (
                  <CloseCircleOutlined />
                ) : (
                  <CheckCircleOutlined />
                )
              }
              onClick={toggleSelectAll}
            >
              <span className="btn-text-mobile">
                {allCurrentSelected ? "Bỏ chọn tất cả" : "Chọn tất cả"}
              </span>
            </Button>

            <Tooltip title="Kiểm tra và xóa media lỗi (404)">
              <Button
                type="default"
                size="large"
                icon={<DeleteOutlined />}
                onClick={removeBrokenMedia}
                disabled={allMedia.length === 0}
                danger
              >
                <span className="btn-text-mobile">Xóa lỗi</span>
              </Button>
            </Tooltip>

            {selectedMedia.size > 0 && (
              <>
                <div className="selection-count">
                  <Badge
                    count={selectedMedia.size}
                    style={{ backgroundColor: "#1890ff" }}
                  />
                  <Typography.Text strong style={{ marginLeft: 8 }}>
                    {selectedMedia.size} media đã chọn
                  </Typography.Text>
                </div>

                <Button
                  size="large"
                  icon={<CloseCircleOutlined />}
                  onClick={() => setSelectedMedia(new Set())}
                  className="clear-selection-btn"
                >
                  <span className="btn-text-mobile">Xóa chọn</span>
                </Button>
              </>
            )}
          </div>

          <div className="selection-toolbar-right">
            {selectedMedia.size > 0 && (
              <>
                <Tooltip title="Nén tất cả media thành file ZIP">
                  <div className="zip-toggle">
                    <FileZipOutlined className="zip-icon" />
                    <Switch
                      checked={downloadAsZip}
                      onChange={setDownloadAsZip}
                      checkedChildren="ZIP"
                      unCheckedChildren="Riêng lẻ"
                    />
                  </div>
                </Tooltip>

                <Button
                  type="primary"
                  size="large"
                  icon={
                    downloadAsZip ? <FileZipOutlined /> : <DownloadOutlined />
                  }
                  onClick={downloadAll}
                  loading={downloading}
                  className="download-selected-btn"
                >
                  <span className="btn-text-mobile">
                    {downloadAsZip
                      ? "Tải ZIP"
                      : `Tải ${selectedMedia.size} media`}
                  </span>
                </Button>
              </>
            )}
          </div>
        </div>
        <Row gutter={[16, 16]}>
          {items.map((url, index) => {
            // Determine if current item is image or video
            const isImage =
              forceType === "image" ||
              (forceType === null && mediaData.images.includes(url));
            const type = isImage ? "image" : "video";

            const isSelected = selectedMedia.has(url);

            return (
              <Col xs={12} sm={8} md={6} lg={4} xl={3} key={`${type}-${index}`}>
                <Card
                  hoverable
                  bodyStyle={{ padding: 0 }}
                  className={isSelected ? "media-card-selected" : ""}
                  style={{
                    overflow: "hidden",
                  }}
                >
                  <div
                    className="media-card-wrapper"
                    onTouchStart={(e) => {
                      // Add touch class for mobile overlay
                      e.currentTarget.classList.add("touched");
                    }}
                    onTouchEnd={(e) => {
                      // Remove after delay to allow interaction
                      setTimeout(() => {
                        e.currentTarget.classList.remove("touched");
                      }, 3000);
                    }}
                  >
                    <Checkbox
                      className="media-checkbox media-checkbox-desktop"
                      checked={isSelected}
                      onChange={() => toggleMediaSelection(url)}
                      onClick={(e) => e.stopPropagation()}
                    />

                    {/* Loading spinner */}
                    {loadingImages.has(url) && (
                      <div className="media-loading-overlay">
                        <Spin size="large" />
                      </div>
                    )}

                    {isImage ? (
                      <Image
                        src={url}
                        alt={`Image ${index + 1}`}
                        fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg=="
                        preview={false}
                        onClick={() => openMediaPreview(url, items)}
                        style={{ cursor: "pointer" }}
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
                        placeholder={
                          <div
                            style={{
                              width: "100%",
                              height: "100%",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              background: "#f0f0f0",
                            }}
                          >
                            <Spin size="large" />
                          </div>
                        }
                      />
                    ) : (
                      <video
                        src={url}
                        preload="metadata"
                        style={{ cursor: "pointer" }}
                        onClick={(e) => {
                          e.stopPropagation();
                          openMediaPreview(url, items);
                        }}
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
                    <div
                      className="media-card-overlay"
                      onClick={(e) => {
                        // Trigger preview for both images and videos
                        if (e.target.classList.contains("media-card-overlay")) {
                          openMediaPreview(url, items);
                        }
                      }}
                    >
                      <div className="overlay-center-icon">
                        {isImage ? (
                          <FileImageOutlined />
                        ) : (
                          <PlayCircleOutlined />
                        )}
                      </div>
                      <Button
                        className="overlay-download-btn"
                        type="primary"
                        icon={<DownloadOutlined />}
                        onClick={(e) => {
                          e.stopPropagation();
                          downloadMedia(url, index, type);
                        }}
                      >
                        Tải xuống
                      </Button>
                    </div>
                  </div>

                  {/* Mobile actions - below media card */}
                  <div className="media-card-mobile-actions">
                    <Checkbox
                      checked={isSelected}
                      onChange={() => toggleMediaSelection(url)}
                      onClick={(e) => e.stopPropagation()}
                    />
                    <Button
                      type="primary"
                      size="small"
                      icon={<DownloadOutlined />}
                      onClick={(e) => {
                        e.stopPropagation();
                        downloadMedia(url, index, type);
                      }}
                    >
                      Tải xuống
                    </Button>
                  </div>
                </Card>
              </Col>
            );
          })}
        </Row>
      </div>
    );
  };

  const tabItems = [
    {
      key: "all",
      label: (
        <span>
          <AppstoreOutlined />
          Tất cả{" "}
          <Badge count={allMedia.length} showZero style={{ marginLeft: 8 }} />
        </span>
      ),
      children: renderMediaGrid(allMedia, null),
    },
    {
      key: "images",
      label: (
        <span>
          <PictureOutlined />
          Hình ảnh{" "}
          <Badge
            count={mediaData.images.length}
            showZero
            style={{ marginLeft: 8 }}
          />
        </span>
      ),
      children: renderMediaGrid(mediaData.images, "image"),
    },
    {
      key: "videos",
      label: (
        <span>
          <VideoCameraOutlined />
          Video{" "}
          <Badge
            count={mediaData.videos.length}
            showZero
            style={{ marginLeft: 8 }}
          />
        </span>
      ),
      children: renderMediaGrid(mediaData.videos, "video"),
    },
  ];

  const appContent = loading ? (
    <Layout style={{ minHeight: "100vh" }}>
      <Content
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Spin size="large" tip="Đang tải dữ liệu media..." />
      </Content>
    </Layout>
  ) : (
    <Layout style={{ minHeight: "100vh" }}>
      <Header
        style={{
          padding: "0 24px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            height: "100%",
          }}
        >
          <Title level={3} style={{ margin: 0 }}>
            XAMVN LEAKER
          </Title>
          <Space wrap>
            {sourceUrl && (
              <Link href={sourceUrl} target="_blank">
                <Button icon={<LinkOutlined />} size="large">
                  <span className="btn-text-desktop">Xem nguồn</span>
                </Button>
              </Link>
            )}
            <Button
              type="primary"
              icon={<DownloadOutlined />}
              onClick={downloadAll}
              loading={downloading}
              disabled={allMedia.length === 0}
              size="large"
            >
              {selectedMedia.size > 0
                ? `Tải đã chọn (${selectedMedia.size})`
                : "Tải tất cả"}
            </Button>
          </Space>
        </div>
      </Header>

      <Content style={{ padding: "24px" }}>
        <Row gutter={16} style={{ marginBottom: 24 }}>
          <Col span={8}>
            <Card>
              <Statistic
                title="Tổng số media"
                value={allMedia.length}
                prefix={<AppstoreOutlined />}
                valueStyle={{ color: "#3f8600" }}
              />
            </Card>
          </Col>
          <Col span={8}>
            <Card>
              <Statistic
                title="Hình ảnh"
                value={mediaData.images.length}
                prefix={<PictureOutlined />}
                valueStyle={{ color: "#1890ff" }}
              />
            </Card>
          </Col>
          <Col span={8}>
            <Card>
              <Statistic
                title="Video"
                value={mediaData.videos.length}
                prefix={<VideoCameraOutlined />}
                valueStyle={{ color: "#cf1322" }}
              />
            </Card>
          </Col>
        </Row>

        <Card>
          <Tabs
            activeKey={activeTab}
            items={tabItems}
            onChange={setActiveTab}
          />
        </Card>
      </Content>

      {/* Media Preview Modal with Navigation */}
      <Modal
        open={mediaPreview.visible}
        onCancel={() =>
          setMediaPreview({ visible: false, currentIndex: 0, items: [] })
        }
        footer={null}
        width="95%"
        style={{ top: 20, maxWidth: 1400 }}
        destroyOnClose
        className="media-preview-modal"
        centered
        modalRender={(modal) => (
          <div className="media-preview-wrapper">{modal}</div>
        )}
      >
        <div
          className="media-preview-content"
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minHeight: "70vh",
            position: "relative",
          }}
        >
          {mediaPreview.items.length > 0 && (
            <>
              {/* Current Media */}
              {(() => {
                const currentUrl =
                  mediaPreview.items[mediaPreview.currentIndex];
                const isImage = mediaData.images.includes(currentUrl);

                return isImage ? (
                  <img
                    src={currentUrl}
                    alt={`Media ${mediaPreview.currentIndex + 1}`}
                  />
                ) : (
                  <video src={currentUrl} controls autoPlay />
                );
              })()}

              {/* Navigation Buttons */}
              {mediaPreview.items.length > 1 && (
                <>
                  <Button
                    className="media-nav-btn media-nav-prev"
                    type="primary"
                    shape="circle"
                    size="large"
                    icon={<LeftOutlined />}
                    onClick={handlePrevMedia}
                  />
                  <Button
                    className="media-nav-btn media-nav-next"
                    type="primary"
                    shape="circle"
                    size="large"
                    icon={<RightOutlined />}
                    onClick={handleNextMedia}
                  />
                </>
              )}

              {/* Counter */}
              <div className="media-counter">
                {mediaPreview.currentIndex + 1} / {mediaPreview.items.length}
              </div>
            </>
          )}
        </div>
      </Modal>

      {/* Footer */}
      <Footer className="app-footer">
        <div className="footer-content">
          <div className="footer-left">
            <Title level={5} style={{ margin: 0, color: "inherit" }}>
              XAMVN LEAKER
            </Title>
            <Text type="secondary" style={{ fontSize: 12 }}>
              Lọc ảnh/video từ thread XAMVN và các forum sử dụng mã nguồn
              Xenforo
            </Text>
          </div>
          <div className="footer-right">
            <Text type="secondary" style={{ fontSize: 12 }}>
              Version 1.0.0 | Made with ❤️ by @danchoixumo
            </Text>
          </div>
        </div>
      </Footer>
    </Layout>
  );

  return (
    <ConfigProvider
      theme={{
        algorithm: isDarkMode ? theme.darkAlgorithm : theme.defaultAlgorithm,
      }}
    >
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
    </ConfigProvider>
  );
}

export default App;
