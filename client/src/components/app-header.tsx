import { Button } from "@/components/ui/button";
import { VolumeX, Volume2, HelpCircle, Globe, Moon, Sun } from "lucide-react";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { useTheme } from "@/lib/theme-provider";

interface AppHeaderProps {
  soundEnabled: boolean;
  toggleSound: () => void;
}

export function AppHeader({ soundEnabled, toggleSound }: AppHeaderProps) {
  const { theme, toggleTheme } = useTheme();
  
  return (
    <header className="bg-primary text-primary-foreground" style={{ boxShadow: 'var(--elevation-1)' }}>
      <div className="container mx-auto px-4 py-2 flex flex-col md:flex-row justify-between items-center">
        <div className="flex items-center mb-4 md:mb-0">
          <Globe className="h-6 w-6 mr-3" />
          <h1 className="h4 m-0">Project 287 Group 4</h1>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="text-sm mr-2 bg-secondary bg-opacity-90 px-3 py-1 rounded-sm flex items-center" style={{ boxShadow: 'var(--elevation-1)' }}>
            <span className="material-transition">AI Analysis</span>
          </div>
          
          <HoverCard>
            <HoverCardTrigger asChild>
              <Button 
                variant="outline"
                size="sm"
                className="material-button-text ripple-container"
              >
                <HelpCircle className="h-4 w-4 mr-1" />
                <span className="text-sm caption">Help</span>
              </Button>
            </HoverCardTrigger>
            <HoverCardContent className="w-64 material-card p-3" style={{ boxShadow: 'var(--elevation-2)' }}>
              <h4 className="subtitle1 font-medium mb-2">Quick Tips</h4>
              <ul className="body2 list-disc pl-4">
                <li className="mb-1">Upload CSV files with image paths and descriptions</li>
                <li className="mb-1">View and analyze images with Intelligent Chatbots</li>
                <li className="mb-1">Compare human and AI descriptions</li>
              </ul>
            </HoverCardContent>
          </HoverCard>
        </div>
      </div>
    </header>
  );
}
