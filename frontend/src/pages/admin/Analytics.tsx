import { useEffect, useState } from "react";
import ChartContainer from "@/components/admin/ChartContainer";
import { adminAPI } from "@/services/api";
import { toast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const Analytics = () => {
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    startDate: "",
    endDate: "",
    category: "all",
    role: "all",
  });

  useEffect(() => {
    fetchAnalytics();
  }, [filters]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const params = {
        startDate: filters.startDate || undefined,
        endDate: filters.endDate || undefined,
        category: filters.category !== "all" ? filters.category : undefined,
        role: filters.role !== "all" ? filters.role : undefined,
      };
      const data = await adminAPI.getAnalytics(params);
      setAnalyticsData(data);
    } catch (err: any) {
      console.error("Error fetching analytics:", err);
      toast({
        title: "Error",
        description: "Could not load analytics data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground mb-2 font-heading">
          Analytics Dashboard
        </h1>
        <p className="text-muted-foreground text-lg font-body">
          View detailed platform analytics and trends
        </p>
      </div>

      {/* Filters */}
      <Card className="mb-6 card-hover bg-card border-border/50 shadow-sm">
        <CardHeader>
          <CardTitle className="font-heading">Filters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-body mb-2 block">Category</label>
              <Select value={filters.category} onValueChange={(value) => setFilters({ ...filters, category: value })}>
                <SelectTrigger className="bg-input border-border/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="food">Food</SelectItem>
                  <SelectItem value="clothing">Clothing</SelectItem>
                  <SelectItem value="books">Books</SelectItem>
                  <SelectItem value="electronics">Electronics</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-sm font-body mb-2 block">Role</label>
              <Select value={filters.role} onValueChange={(value) => setFilters({ ...filters, role: value })}>
                <SelectTrigger className="bg-input border-border/50">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Roles</SelectItem>
                  <SelectItem value="donor">Donors</SelectItem>
                  <SelectItem value="ngo">NGOs</SelectItem>
                  <SelectItem value="admin">Admins</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartContainer
          title="Donations Over Time"
          description="Weekly donation trends"
          isLoading={loading}
        >
          {analyticsData?.donationsOverTime ? (
            <div className="text-center text-muted-foreground py-12 font-body">
              Chart data will be displayed here
            </div>
          ) : (
            <div className="text-center text-muted-foreground py-12 font-body">
              No data available
            </div>
          )}
        </ChartContainer>

        <ChartContainer
          title="Category Distribution"
          description="Donations by category"
          isLoading={loading}
        >
          {analyticsData?.categoryDistribution ? (
            <div className="text-center text-muted-foreground py-12 font-body">
              Chart data will be displayed here
            </div>
          ) : (
            <div className="text-center text-muted-foreground py-12 font-body">
              No data available
            </div>
          )}
        </ChartContainer>

        <ChartContainer
          title="NGO Verification Trend"
          description="Verification status over time"
          isLoading={loading}
        >
          {analyticsData?.verificationTrend ? (
            <div className="text-center text-muted-foreground py-12 font-body">
              Chart data will be displayed here
            </div>
          ) : (
            <div className="text-center text-muted-foreground py-12 font-body">
              No data available
            </div>
          )}
        </ChartContainer>

        <ChartContainer
          title="User Growth"
          description="Platform user growth metrics"
          isLoading={loading}
        >
          {analyticsData?.userGrowth ? (
            <div className="text-center text-muted-foreground py-12 font-body">
              Chart data will be displayed here
            </div>
          ) : (
            <div className="text-center text-muted-foreground py-12 font-body">
              No data available
            </div>
          )}
        </ChartContainer>
      </div>
    </div>
  );
};

export default Analytics;



