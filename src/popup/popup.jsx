import { useState, useEffect } from "react";
import ReactDOM from "react-dom/client";
import { ConfigProvider, theme, Button, Switch, message } from "antd";
import { ThunderboltOutlined } from "@ant-design/icons";
import "./popup.css";

function PopupApp() {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [currentDomain, setCurrentDomain] = useState("");
  const [isEnabled, setIsEnabled] = useState(false);

  useEffect(() => {
    const darkModeQuery = window.matchMedia("(prefers-color-scheme: dark)");
    setIsDarkMode(darkModeQuery.matches);

    const handleThemeChange = (e) => {
      setIsDarkMode(e.matches);
    };

    darkModeQuery.addEventListener("change", handleThemeChange);

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        try {
          const url = new URL(tabs[0].url);
          const domain = url.hostname;
          setCurrentDomain(domain);

          chrome.storage.local.get(["enabledDomains"], (result) => {
            let domains = result.enabledDomains || [];

            // Check if domain contains "xam" or "xamvn" (auto-enable)
            const shouldAutoEnable =
              domain.includes("xam") || domain.includes("xamvn");

            if (shouldAutoEnable && !domains.includes(domain)) {
              // Auto-enable domain if it contains keywords
              domains = [...domains, domain];
              chrome.storage.local.set({ enabledDomains: domains }, () => {
                setIsEnabled(true);
              });
            } else {
              setIsEnabled(domains.includes(domain));
            }
          });
        } catch (error) {
          console.error("Invalid URL:", error);
        }
      }
    });

    return () => {
      darkModeQuery.removeEventListener("change", handleThemeChange);
    };
  }, []);

  const toggleExtension = (checked) => {
    if (!currentDomain) {
      message.warning("Không thể xác định domain");
      return;
    }

    chrome.storage.local.get(["enabledDomains"], (result) => {
      let domains = result.enabledDomains || [];

      if (checked) {
        if (!domains.includes(currentDomain)) {
          domains = [...domains, currentDomain];
        }
      } else {
        domains = domains.filter((d) => d !== currentDomain);
      }

      chrome.storage.local.set({ enabledDomains: domains }, () => {
        setIsEnabled(checked);
      });
    });
  };

  const extractMedia = () => {
    if (!isEnabled) {
      message.warning("Vui lòng bật extension trước");
      return;
    }

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, { action: "extractMedia" });
        window.close();
      }
    });
  };

  return (
    <ConfigProvider
      theme={{
        algorithm: isDarkMode ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: {
          colorPrimary: "#667eea",
        },
      }}
    >
      <div className={`popup-wrapper ${isDarkMode ? "dark" : "light"}`}>
        <div className="popup-content">
          {/* Toggle Switch */}
          <div className="switch-container">
            <Switch
              checked={isEnabled}
              onChange={toggleExtension}
              disabled={!currentDomain}
              size="large"
            />
          </div>

          {/* Domain Name */}
          <div className="domain-name">{currentDomain || "..."}</div>

          {/* Status Text */}
          <div className="status-text">
            {isEnabled ? "Extension đã bật" : "Extension đã tắt"}
          </div>

          {/* Extract Button - Only show when enabled */}
          {isEnabled && (
            <Button
              type="primary"
              icon={<ThunderboltOutlined />}
              onClick={extractMedia}
              className="extract-button"
              size="large"
            >
              Trích xuất
            </Button>
          )}
        </div>
      </div>
    </ConfigProvider>
  );
}

const root = ReactDOM.createRoot(document.getElementById("popup-root"));
root.render(<PopupApp />);
