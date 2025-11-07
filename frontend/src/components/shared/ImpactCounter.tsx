import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';

interface ImpactCounterProps {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  targetValue: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
  delay?: number;
}

const ImpactCounter = ({ 
  icon: Icon, 
  label, 
  targetValue, 
  suffix = '', 
  prefix = '', 
  duration = 2000,
  delay = 0 
}: ImpactCounterProps) => {
  const [currentValue, setCurrentValue] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setHasStarted(true);
    }, delay);

    return () => clearTimeout(timer);
  }, [delay]);

  useEffect(() => {
    if (!hasStarted) return;

    const startTime = Date.now();
    const endTime = startTime + duration;
    
    const updateValue = () => {
      const now = Date.now();
      const progress = Math.min((now - startTime) / duration, 1);
      
      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const newValue = Math.floor(easeOutQuart * targetValue);
      
      setCurrentValue(newValue);
      
      if (progress < 1) {
        requestAnimationFrame(updateValue);
      }
    };
    
    updateValue();
  }, [hasStarted, targetValue, duration]);

  const formatValue = (value: number) => {
    if (value >= 1000000) {
      return `${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      return `${(value / 1000).toFixed(1)}K`;
    }
    return value.toString();
  };

  return (
    <Card className="text-center card-hover bg-card border-border/50 backdrop-blur-sm">
      <CardContent className="p-6">
        <Icon className="w-12 h-12 text-sage mx-auto mb-4" />
        <div className="text-3xl font-bold text-foreground mb-2">
          {prefix}{formatValue(currentValue)}{suffix}
        </div>
        <p className="text-muted-foreground text-sm">{label}</p>
      </CardContent>
    </Card>
  );
};

export default ImpactCounter;