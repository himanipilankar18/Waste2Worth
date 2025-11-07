import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { MapPin, Navigation } from 'lucide-react';

interface DonationMarker {
  id: string;
  title: string;
  category: 'food' | 'clothing' | 'books' | 'electronics' | 'household';
  lat: number;
  lng: number;
  isUrgent?: boolean;
  expiryDate?: Date;
}

interface MapViewProps {
  donations: DonationMarker[];
  center?: { lat: number; lng: number };
}

const MapView = ({ donations, center = { lat: 40.7128, lng: -74.0060 } }: MapViewProps) => {
  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'food': return 'text-secondary';
      case 'clothing': return 'text-sage';
      case 'books': return 'text-peach';
      case 'electronics': return 'text-muted-foreground';
      case 'household': return 'text-accent-foreground';
      default: return 'text-muted-foreground';
    }
  };

  return (
    <Card className="bg-card border-border/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground">
          <Navigation className="w-5 h-5 text-sage" />
          Donation Locations
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Mock Map Container */}
        <div className="relative bg-muted rounded-lg h-64 mb-4 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-sage/20 to-orange/10"></div>
          
          {/* Mock donation markers */}
          {donations.slice(0, 8).map((donation, index) => {
            const position = {
              top: `${20 + (index % 4) * 15}%`,
              left: `${25 + (index % 3) * 20}%`,
            };
            
            return (
              <div 
                key={donation.id}
                className="absolute transform -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
                style={position}
              >
                <div className={`
                  w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold
                  ${donation.isUrgent ? 'bg-urgent animate-pulse' : 'bg-sage'}
                  group-hover:scale-125 transition-transform shadow-lg
                `}>
                  <MapPin className="w-4 h-4" />
                </div>
                
                {/* Tooltip */}
                <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 
                              bg-background border border-border rounded-lg p-2 shadow-lg
                              opacity-0 group-hover:opacity-100 transition-opacity
                              whitespace-nowrap z-10">
                  <p className="text-xs font-medium text-foreground">{donation.title}</p>
                  <Badge variant="outline" className="text-xs mt-1">
                    {donation.category}
                  </Badge>
                </div>
              </div>
            );
          })}
          
          {/* Center marker (user location) */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <div className="w-4 h-4 bg-primary rounded-full border-2 border-white shadow-lg animate-pulse"></div>
            <div className="absolute top-6 left-1/2 transform -translate-x-1/2 text-xs text-foreground font-medium">
              You are here
            </div>
          </div>
        </div>
        
        {/* Legend */}
        <div className="flex flex-wrap gap-3 text-xs">
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-sage rounded-full"></div>
            <span className="text-muted-foreground">Available</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-urgent rounded-full animate-pulse"></div>
            <span className="text-muted-foreground">Urgent</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-3 h-3 bg-primary rounded-full"></div>
            <span className="text-muted-foreground">Your Location</span>
          </div>
        </div>
        
        <p className="text-xs text-muted-foreground mt-3">
          Click markers to view donation details • Zoom and pan to explore more
        </p>
      </CardContent>
    </Card>
  );
};

export default MapView;