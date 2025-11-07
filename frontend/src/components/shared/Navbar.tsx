import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { Recycle, User, LogOut, LayoutDashboard } from 'lucide-react';
import NotificationDropdown from '@/components/shared/NotificationDropdown';
import { useState, useEffect } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface Notification {
  _id: string;
  message: string;
  read: boolean;
  createdAt: string;
}

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch notifications from backend
  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/notifications`, {
        credentials: 'include',
      });
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data)) {
          setNotifications(data);
          setUnreadCount(data.filter((n: Notification) => !n.read).length);
        }
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  useEffect(() => {
    if (user?.role === 'donor') {
      fetchNotifications();
      const interval = setInterval(fetchNotifications, 20000); // Poll every 20 seconds
      return () => clearInterval(interval);
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const getDashboardPath = () => {
    switch (user?.role) {
      case 'donor': return '/donor-dashboard';
      case 'ngo': return '/ngo-dashboard';
      case 'admin': return '/admin';
      default: return '/';
    }
  };

  const isActivePath = (path: string) => location.pathname === path;

  const handleMarkAllAsRead = async () => {
    try {
      const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/api/notifications/mark-read`, {
        method: 'PATCH',
        credentials: 'include',
      });
      if (response.ok) {
        fetchNotifications(); // Refetch to update state
      }
    } catch (error) {
      console.error('Error marking notifications as read:', error);
    }
  };

  return (
    <nav className="border-b border-border bg-card/50 backdrop-blur-lg sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link 
          to="/" 
          className="flex items-center space-x-2 text-xl font-bold text-primary hover:text-primary/80 transition-colors"
        >
          <Recycle className="w-8 h-8 animate-float-slow" />
          <span className="text-primary font-bold">
            Waste2Worth
          </span>
        </Link>

        <div className="flex items-center space-x-6">
          <Link 
            to="/" 
            className={`hover:text-primary transition-colors ${
              isActivePath('/') ? 'text-primary font-medium' : 'text-muted-foreground'
            }`}
          >
            Home
          </Link>

          {user ? (
            <div className="flex items-center space-x-4">
              {!isActivePath(getDashboardPath()) && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate(getDashboardPath())}
                  className="hover:bg-primary/10"
                >
                  <LayoutDashboard className="w-4 h-4 mr-2" />
                  Dashboard
                </Button>
              )}

              {user.role === 'donor' && (
                <NotificationDropdown
                  notifications={notifications}
                  unreadCount={unreadCount}
                  onMarkAllAsRead={handleMarkAllAsRead}
                />
              )}

              <ThemeToggle />

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm" className="hover:bg-primary/10 text-foreground">
                    <User className="w-4 h-4 mr-2" />
                    <span className="font-medium">{user.name}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem onClick={() => navigate(getDashboardPath())}>
                    <LayoutDashboard className="w-4 h-4 mr-2" />
                    Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <div className="flex items-center space-x-3">
              <ThemeToggle />
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => navigate('/login')}
                className="hover:bg-primary/10"
              >
                Login
              </Button>
              <Button 
                size="sm"
                onClick={() => navigate('/register')}
                className="bg-primary hover:bg-primary/90 text-primary-foreground shadow-trust hover:shadow-trust-hover transition-all"
              >
                Get Started
              </Button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;