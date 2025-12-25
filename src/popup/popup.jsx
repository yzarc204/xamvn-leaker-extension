import { useState, useEffect } from "react";
import ReactDOM from "react-dom/client";
import { Button } from "../components/Button";
import "./popup.css";

// Icon
const ThunderboltIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
  </svg>
);

function PopupApp() {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const darkModeQuery = window.matchMedia("(prefers-color-scheme: dark)");
    setIsDarkMode(darkModeQuery.matches);

    const handleThemeChange = (e) => {
      setIsDarkMode(e.matches);
    };

    darkModeQuery.addEventListener("change", handleThemeChange);

    return () => {
      darkModeQuery.removeEventListener("change", handleThemeChange);
    };
  }, []);

  const extractMedia = () => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, { action: "extractMedia" });
        window.close();
      }
    });
  };

  return (
    <div className={`popup-wrapper ${isDarkMode ? "dark" : "light"}`}>
      <div className="popup-content">
        <div className="popup-title">XAMVN LEAKER</div>
        <div className="popup-description">
          Extension tự động hoạt động trên các diễn đàn Xenforo
        </div>
        <Button
          type="primary"
          icon={<ThunderboltIcon />}
          onClick={extractMedia}
          className="extract-button w-full h-11 text-base font-semibold bg-white text-[#667eea] border-none shadow-lg hover:bg-gray-50 hover:-translate-y-0.5 active:translate-y-0"
        >
          Trích xuất media
        </Button>
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById("popup-root"));
root.render(<PopupApp />);
