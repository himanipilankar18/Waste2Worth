import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  trend?: string;
}

const StatsCard = ({ icon: Icon, label, value, trend }: StatsCardProps) => {
  return (
    <Card className="card-hover bg-card border-border/50 shadow-trust transition-all">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground font-body">{label}</p>
            <h3 className="text-3xl font-bold text-foreground mt-2 font-heading">{value}</h3>
            {trend && (
              <p className="text-xs text-primary mt-1">{trend}</p>
            )}
          </div>
          <div className="p-3 rounded-full bg-primary/10">
            <Icon className="w-8 h-8 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default StatsCard;



