import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { Recycle, User, LogOut, LayoutDashboard, Menu, FileText, UserCircle, Mail } from 'lucide-react';
import NotificationDropdown from '@/components/shared/NotificationDropdown';
import { useState, useEffect } from 'react';
import { api } from '@/services/api';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';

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
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Fetch notifications from backend
  const fetchNotifications = async () => {
    if (!user) return;
    try {
      const response = await api.get('/api/notifications');
      if (Array.isArray(response.data)) {
        setNotifications(response.data);
        setUnreadCount(response.data.filter((n: Notification) => !n.read).length);
      }
    } catch (error) {
      // Silently fail - notifications are not critical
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
      await api.patch('/api/notifications/mark-read', {});
      fetchNotifications(); // Refetch to update state
    } catch (error) {
      // Silently fail - marking as read is not critical
    }
  };

  return (
    <nav className="border-b border-[rgba(255,255,255,0.08)] bg-[#1A1D21] backdrop-blur-lg sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {user && (
            <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="hover:bg-[rgba(76,175,80,0.1)] text-[#F5F5F5]">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[280px] bg-[#111418] border-r border-[rgba(255,255,255,0.08)]">
                <SheetHeader>
                  <SheetTitle className="text-left text-[#F5F5F5]">Menu</SheetTitle>
                </SheetHeader>
                <nav className="mt-8 space-y-2">
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-[#F5F5F5] hover:bg-[rgba(76,175,80,0.1)] hover:text-[#4CAF50]"
                    onClick={() => {
                      navigate(getDashboardPath());
                      setSidebarOpen(false);
                    }}
                  >
                    <LayoutDashboard className="mr-3 h-4 w-4" />
                    Dashboard
                  </Button>
                  {(user.role === 'ngo' || user.role === 'donor') && (
                    <Button
                      variant="ghost"
                      className="w-full justify-start text-[#F5F5F5] hover:bg-[rgba(76,175,80,0.1)] hover:text-[#4CAF50]"
                      onClick={() => {
                        if (user.role === 'ngo') {
                          navigate('/ngo/claimed');
                        } else {
                          navigate('/donor-dashboard');
                        }
                        setSidebarOpen(false);
                      }}
                    >
                      <FileText className="mr-3 h-4 w-4" />
                      My Claims
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-[#F5F5F5] hover:bg-[rgba(76,175,80,0.1)] hover:text-[#4CAF50]"
                    onClick={() => {
                      if (user.role === 'ngo') {
                        navigate('/ngo/profile');
                      } else {
                        navigate(getDashboardPath());
                      }
                      setSidebarOpen(false);
                    }}
                  >
                    <UserCircle className="mr-3 h-4 w-4" />
                    Profile
                  </Button>
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-[#F5F5F5] hover:bg-[rgba(76,175,80,0.1)] hover:text-[#4CAF50]"
                    onClick={() => {
                      navigate('/');
                      setSidebarOpen(false);
                    }}
                  >
                    <Mail className="mr-3 h-4 w-4" />
                    Contact
                  </Button>
                  <div className="pt-4 border-t border-[rgba(255,255,255,0.08)]">
                    <Button
                      variant="ghost"
                      className="w-full justify-start text-red-400 hover:bg-red-500/10 hover:text-red-400"
                      onClick={() => {
                        handleLogout();
                        setSidebarOpen(false);
                      }}
                    >
                      <LogOut className="mr-3 h-4 w-4" />
                      Logout
                    </Button>
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          )}
          <Link 
            to="/" 
            className="flex items-center space-x-2 text-xl font-bold text-[#4CAF50] hover:text-[#3FAF63] transition-colors"
          >
            <Recycle className="w-8 h-8 animate-float-slow" />
            <span className="font-bold">
              Waste2Worth
            </span>
          </Link>
        </div>

        <div className="flex items-center space-x-6">
          <Link 
            to="/" 
            className={`hover:text-[#4CAF50] transition-colors ${
              isActivePath('/') ? 'text-[#4CAF50] font-medium' : 'text-[#A1A7AF]'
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
                  className="hover:bg-[rgba(76,175,80,0.1)] text-[#F5F5F5]"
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
                  <Button variant="ghost" size="sm" className="hover:bg-[rgba(76,175,80,0.1)] text-[#F5F5F5]">
                    <User className="w-4 h-4 mr-2" />
                    <span className="font-medium">{user.name}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 bg-[#1A1D21] border-[rgba(255,255,255,0.08)]">
                  <DropdownMenuItem onClick={() => navigate(getDashboardPath())} className="text-[#F5F5F5] hover:bg-[rgba(76,175,80,0.1)]">
                    <LayoutDashboard className="w-4 h-4 mr-2" />
                    Dashboard
                  </DropdownMenuItem>
                  <DropdownMenuSeparator className="bg-[rgba(255,255,255,0.08)]" />
                  <DropdownMenuItem onClick={handleLogout} className="text-red-400 focus:text-red-400 hover:bg-red-500/10">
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
                className="hover:bg-[rgba(76,175,80,0.1)] text-[#F5F5F5]"
              >
                Login
              </Button>
              <Button 
                size="sm"
                onClick={() => navigate('/register')}
                className="bg-[#4CAF50] hover:bg-[#3FAF63] text-white shadow-sm hover:shadow-md transition-all rounded-xl"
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