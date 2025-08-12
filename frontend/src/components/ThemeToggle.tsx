export default function ThemeToggle() {
    const toggle = () => {
      const isDark = document.documentElement.classList.toggle("dark");
      localStorage.setItem("theme", isDark ? "dark" : "light");
    };
    return (
      <button
        onClick={toggle}
        className="px-3 py-1 rounded-xl border border-gray-300 dark:border-gray-700 hover:opacity-90"
        title="Toggle theme"
      >
        🌓
      </button>
    );
  }