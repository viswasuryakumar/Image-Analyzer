import React, { createContext, useState, useEffect } from "react";

// Define ThemeContextType interface
interface ThemeContextType {
  theme: "light" | "dark";
  toggleTheme: () => void;
}

// Create a theme context with dummy initial value
const ThemeContext = createContext<ThemeContextType>({
  theme: "light",
  toggleTheme: () => {},
});

interface ThemeProviderProps {
  children: React.ReactNode;
}

// Define CSS variables for our theme following Material UI design principles
const themes = {
  light: {
    // Main colors
    "--background": "245 245 245", // #F5F5F5 - Material Light Background
    "--foreground": "33 33 33", // #212121 - Material Dark Text
    "--primary": "25 118 210", // #1976D2 - Material Blue 700
    "--primary-foreground": "255 255 255", // #FFFFFF
    "--secondary": "156 39 176", // #9C27B0 - Material Purple 500
    "--secondary-foreground": "255 255 255", // #FFFFFF
    
    // Accent colors
    "--accent": "233 30 99", // #E91E63 - Material Pink 500
    "--accent-foreground": "255 255 255", // #FFFFFF
    "--success": "46 125 50", // #2E7D32 - Material Green 800
    "--success-foreground": "255 255 255", // #FFFFFF
    "--info": "2 136 209", // #0288D1 - Material Light Blue 700
    "--info-foreground": "255 255 255", // #FFFFFF
    "--warning": "237 108 2", // #ED6C02 - Material Orange 700
    "--warning-foreground": "255 255 255", // #FFFFFF
    "--destructive": "211 47 47", // #D32F2F - Material Red 700
    "--destructive-foreground": "255 255 255", // #FFFFFF
    
    // Surface colors
    "--muted": "224 224 224", // #E0E0E0 - Material Grey 300
    "--muted-foreground": "97 97 97", // #616161 - Material Grey 700
    "--card": "255 255 255", // #FFFFFF
    "--card-foreground": "33 33 33", // #212121
    "--popover": "255 255 255", // #FFFFFF
    "--popover-foreground": "33 33 33", // #212121
    
    // Element colors
    "--border": "224 224 224", // #E0E0E0 - Material Grey 300
    "--input": "224 224 224", // #E0E0E0
    "--ring": "25 118 210", // #1976D2 - Material Blue 700
    
    // Shape
    "--radius": "0.25rem", // Material design uses smaller radii
    "--elevation-1": "0 2px 1px -1px rgba(0,0,0,0.2), 0 1px 1px 0 rgba(0,0,0,0.14), 0 1px 3px 0 rgba(0,0,0,0.12)",
    "--elevation-2": "0 3px 3px -2px rgba(0,0,0,0.2), 0 3px 4px 0 rgba(0,0,0,0.14), 0 1px 8px 0 rgba(0,0,0,0.12)",
    "--elevation-3": "0 5px 5px -3px rgba(0,0,0,0.2), 0 8px 10px 1px rgba(0,0,0,0.14), 0 3px 14px 2px rgba(0,0,0,0.12)",
  },
  dark: {
    // Main colors
    "--background": "18 18 18", // #121212 - Material Dark Background
    "--foreground": "255 255 255", // #FFFFFF
    "--primary": "64 196 255", // #40C4FF - Material Light Blue A200
    "--primary-foreground": "0 0 0", // #000000
    "--secondary": "186 104 200", // #BA68C8 - Material Purple 300
    "--secondary-foreground": "0 0 0", // #000000
    
    // Accent colors
    "--accent": "240 98 146", // #F06292 - Material Pink 300
    "--accent-foreground": "0 0 0", // #000000
    "--success": "129 199 132", // #81C784 - Material Green 300
    "--success-foreground": "0 0 0", // #000000
    "--info": "79 195 247", // #4FC3F7 - Material Light Blue 300
    "--info-foreground": "0 0 0", // #000000
    "--warning": "255 167 38", // #FFA726 - Material Orange 300
    "--warning-foreground": "0 0 0", // #000000
    "--destructive": "229 115 115", // #E57373 - Material Red 300
    "--destructive-foreground": "0 0 0", // #000000
    
    // Surface colors
    "--muted": "66 66 66", // #424242 - Material Grey 800
    "--muted-foreground": "189 189 189", // #BDBDBD - Material Grey 400
    "--card": "35 35 35", // #232323 - Material Dark Surface
    "--card-foreground": "255 255 255", // #FFFFFF
    "--popover": "35 35 35", // #232323
    "--popover-foreground": "255 255 255", // #FFFFFF
    
    // Element colors
    "--border": "66 66 66", // #424242 - Material Grey 800
    "--input": "66 66 66", // #424242
    "--ring": "64 196 255", // #40C4FF - Material Light Blue A200
    
    // Shape
    "--radius": "0.25rem",
    "--elevation-1": "0 2px 1px -1px rgba(0,0,0,0.35), 0 1px 1px 0 rgba(0,0,0,0.2), 0 1px 3px 0 rgba(0,0,0,0.24)",
    "--elevation-2": "0 3px 3px -2px rgba(0,0,0,0.35), 0 3px 4px 0 rgba(0,0,0,0.2), 0 1px 8px 0 rgba(0,0,0,0.24)",
    "--elevation-3": "0 5px 5px -3px rgba(0,0,0,0.35), 0 8px 10px 1px rgba(0,0,0,0.2), 0 3px 14px 2px rgba(0,0,0,0.24)",
  },
};

export function ThemeProvider({ children }: ThemeProviderProps) {
  // Initialize theme from localStorage or prefers-color-scheme, no default in useState
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof window !== "undefined") {
      const storedTheme = localStorage.getItem("theme");
      if (storedTheme === "light" || storedTheme === "dark") {
        return storedTheme;
      }
      // Check prefers-color-scheme
      if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
        return "dark";
      }
    }
    return "light";
  });

  // On mount, ensure theme state is synced with localStorage or media query
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedTheme = localStorage.getItem("theme");
      if (storedTheme === "light" || storedTheme === "dark") {
        setTheme(storedTheme);
      } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
        setTheme("dark");
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Apply theme and save to localStorage when theme changes
  useEffect(() => {
    const root = document.documentElement;
    const themeVars = themes[theme];

    // Apply all CSS variables
    Object.entries(themeVars).forEach(([property, value]: [string, string]) => {
      root.style.setProperty(property, value);
    });

    // Set data-theme attribute
    root.setAttribute("data-theme", theme);
    // Save to localStorage
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Toggle between light and dark theme, update state and localStorage
  const toggleTheme = () => {
    setTheme((prevTheme) => {
      const nextTheme = prevTheme === "light" ? "dark" : "light";
      localStorage.setItem("theme", nextTheme);
      return nextTheme;
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

// Custom hook to access the theme context
export function useTheme() {
  const context = React.useContext(ThemeContext);
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}
