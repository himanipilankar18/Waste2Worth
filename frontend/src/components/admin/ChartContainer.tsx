import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface ChartContainerProps {
  title: string;
  description?: string;
  children: React.ReactNode;
  isLoading?: boolean;
}

const ChartContainer = ({ title, description, children, isLoading = false }: ChartContainerProps) => {
  return (
    <Card className="card-hover bg-card border-border/50 shadow-trust transition-all">
      <CardHeader>
        <CardTitle className="font-heading">{title}</CardTitle>
        {description && (
          <p className="text-sm text-muted-foreground font-body">{description}</p>
        )}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-[300px] w-full" />
          </div>
        ) : (
          children
        )}
      </CardContent>
    </Card>
  );
};

export default ChartContainer;



