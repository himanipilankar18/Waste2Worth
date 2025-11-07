import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { TrustQuote, TrustBadge } from '@/components/ui/trust-quote';
import { StatusBadge } from '@/components/ui/status-badge';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { 
  Recycle, 
  Users, 
  Building2, 
  TrendingUp, 
  Leaf, 
  Heart,
  ArrowRight,
  Package,
  Clock,
  Shield,
  CheckCircle,
  Star
} from 'lucide-react';
import heroImage from '@/assets/hero-bg.jpg';
import AIChat from '@/components/shared/AIChat';

const Home = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [typedText, setTypedText] = useState('');
  const fullText = "Turning Waste → Worth ♻️";

  useEffect(() => {
    let index = 0;
    const timer = setInterval(() => {
      if (index < fullText.length) {
        setTypedText(fullText.slice(0, index + 1));
        index++;
      } else {
        clearInterval(timer);
      }
    }, 100);

    return () => clearInterval(timer);
  }, []);

  const getDashboardPath = () => {
    switch (user?.role) {
      case 'donor': return '/donor-dashboard';
      case 'ngo': return '/ngo-dashboard';
      case 'admin': return '/admin';
      default: return '/register';
    }
  };

  const [stats, setStats] = useState([
    { icon: Package, label: 'Items Donated', value: '0' },
    { icon: Users, label: 'Active Donors', value: '0' },
    { icon: Building2, label: 'Partner NGOs', value: '0' },
    { icon: Leaf, label: 'CO₂ Saved (tons)', value: '0' }
  ]);


  const features = [
    {
      icon: Clock,
      title: 'Real-time Matching',
      description: 'Instantly connect donations with NGOs in need'
    },
    {
      icon: Shield,
      title: 'Verified Partners',
      description: 'All NGOs are verified for trust and transparency'
    },
    {
      icon: TrendingUp,
      title: 'Impact Tracking',
      description: 'See the real environmental impact of your donations'
    }
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center hero-gradient">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <Recycle className="absolute top-20 left-10 text-primary opacity-20 w-12 h-12 animate-float-slow" />
          <Package className="absolute top-32 right-16 text-secondary opacity-15 w-10 h-10 animate-float-medium" />
          <Leaf className="absolute bottom-40 left-20 text-primary opacity-10 w-14 h-14 animate-float-fast" />
          <Heart className="absolute top-60 right-32 text-accent opacity-15 w-8 h-8 animate-float-slow" />
        </div>

        <div className="container mx-auto px-4 text-center z-10 relative">
          <div className="mb-6">
            <TrustBadge className="inline-flex items-center gap-2 mb-4">
              <Star className="w-4 h-4" />
              Empowering communities through responsible giving
            </TrustBadge>
          </div>
          
          <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold mb-6 font-heading text-foreground">
            <span className="typing-animation text-foreground">{typedText}</span>
          </h1>
          <p className="text-lg md:text-xl text-foreground mb-12 max-w-3xl mx-auto leading-relaxed font-body">
            Connect donors with NGOs to create sustainable impact. Transform unused items into valuable resources for those who need them most.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
            <Button 
              variant="trust"
              size="lg"
              className="px-8 py-6 text-lg font-semibold group shadow-trust hover:shadow-trust-hover"
              onClick={() => navigate(user ? getDashboardPath() : '/register')}
            >
              {user ? 'Go to Dashboard' : 'Start Donating'}
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
            
            <Button 
              variant="outline"
              size="lg"
              className="px-8 py-6 text-lg font-semibold"
              onClick={() => navigate('/register')}
            >
              Find Donations
            </Button>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-card">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <Card key={index} className="text-center card-hover bg-card border-border/50 backdrop-blur-sm transition-all">
                <CardContent className="p-8">
                  <stat.icon className="w-12 h-12 text-primary mx-auto mb-4" />
                  <h3 className="text-3xl font-bold text-foreground mb-2 font-heading">{stat.value}</h3>
                  <p className="text-muted-foreground font-body">{stat.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-foreground mb-6 font-heading">
              How It Works
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto font-body">
              Simple, transparent, and impactful. Join our community making a difference.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="card-hover bg-card border-border/50 backdrop-blur-sm transition-all">
                <CardContent className="p-8 text-center">
                  <feature.icon className="w-16 h-16 text-secondary mx-auto mb-6" />
                  <h3 className="text-2xl font-semibold text-foreground mb-4 font-heading">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed font-body">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Quote Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <TrustQuote author="Waste2Worth Community">
              Empowering communities through responsible giving. Every donation creates a ripple effect of positive change, connecting those who have with those who need, building a more sustainable and compassionate world.
            </TrustQuote>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary relative overflow-hidden">
        <div className="absolute inset-0 bg-primary/90"></div>
        <div className="container mx-auto px-4 text-center relative z-10">
          <h2 className="text-4xl font-bold text-primary-foreground mb-6 font-heading">
            Ready to Make an Impact?
          </h2>
          <p className="text-xl text-primary-foreground/90 mb-10 max-w-2xl mx-auto leading-relaxed font-body">
            Join thousands of donors and NGOs creating a more sustainable future together.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              variant="secondary"
              size="lg"
              className="px-8 py-6 text-lg font-semibold"
              onClick={() => navigate('/register')}
            >
              Join Waste2Worth Today
            </Button>
            
            <div className="flex items-center gap-2 text-primary-foreground/80">
              <CheckCircle className="w-5 h-5" />
              <span className="font-body">Trusted by 12,000+ users</span>
            </div>
          </div>
        </div>
      </section>
      
      {/* AI Chat Section */}
      <section className="py-12 bg-background">
        <div className="container mx-auto px-4">
          <AIChat />
        </div>
      </section>
    </div>
  );
};

export default Home;
