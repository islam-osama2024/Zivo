import { Component } from "react";
import i18n from "../../i18n/i18n";

// حدود خطأ عامة: أي كراش في العرض بيطلع شاشة محترمة بدل صفحة بيضا
export default class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() { return { hasError: true }; }

  componentDidCatch(error) { console.error("ErrorBoundary:", error); }

  render() {
    if (!this.state.hasError) return this.props.children;
    const t = i18n.t.bind(i18n);
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-100">
        <p className="text-5xl mb-4" aria-hidden="true">⚠️</p>
        <h1 className="text-2xl font-bold mb-2">{t("errorBoundaryTitle")}</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mb-6 max-w-sm">{t("errorBoundaryMessage")}</p>
        <div className="flex gap-3">
          <button onClick={() => window.location.reload()}
            className="min-h-[44px] px-6 bg-green-500 hover:bg-green-600 text-white rounded-full font-medium transition">
            {t("reloadPage")}
          </button>
          <a href="/" className="min-h-[44px] px-6 inline-flex items-center border border-gray-300 dark:border-gray-600 rounded-full font-medium">
            {t("backToHome")}
          </a>
        </div>
      </div>
    );
  }
}
