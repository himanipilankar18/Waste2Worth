import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import StatsCard from "@/components/admin/StatsCard";
import ChartContainer from "@/components/admin/ChartContainer";
import LineChart from "@/components/ui/LineChart";
import PieChart from "@/components/ui/PieChart";
import ActivityTable from "@/components/ui/ActivityTable";
import { adminAPI } from "@/services/api";
import { toast } from "@/hooks/use-toast";
import { Package, Building2, Users, FileCheck, Activity } from "lucide-react";
import { useNavigate } from "react-router-dom";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalDonations: 0,
    totalNGOs: 0,
    totalDonors: 0,
    totalClaims: 0,
  });
  const [trends, setTrends] = useState([]);
  const [categoryData, setCategoryData] = useState({});
  const [donorActivity, setDonorActivity] = useState([]);
  const [ngoActivity, setNgoActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await adminAPI.getDashboardStats();
        setStats({
          totalDonations: data.donationStats.total,
          totalNGOs: data.totalNGOs,
          totalDonors: data.activeDonors,
          totalClaims: data.donationStats.claimed,
        });
        setTrends(data.trends.monthly);
        setCategoryData(data.trends.categoryDistribution);
        setDonorActivity(data.donorActivity);
        setNgoActivity(data.ngoActivity);
      } catch (err: any) {
        console.error("Error fetching dashboard stats:", err);
        toast({
          title: "Error",
          description: "Could not load dashboard statistics",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground mb-2 font-heading">
          Admin Dashboard
        </h1>
        <p className="text-muted-foreground text-lg font-body">
          Overview of platform statistics and activity
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard icon={Package} label="Total Donations" value={stats.totalDonations} />
        <StatsCard icon={Building2} label="NGOs" value={stats.totalNGOs} />
        <StatsCard icon={Users} label="Donors" value={stats.totalDonors} />
        <StatsCard icon={FileCheck} label="Claims" value={stats.totalClaims} />
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card
          className="card-hover cursor-pointer bg-card border-border/50 shadow-trust transition-all"
          onClick={() => navigate("/admin/ngos")}
        >
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-full bg-primary/10">
                <Building2 className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold font-heading">NGO Requests</h3>
                <p className="text-sm text-muted-foreground font-body">Review pending</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card
          className="card-hover cursor-pointer bg-card border-border/50 shadow-trust transition-all"
          onClick={() => navigate("/admin/donations")}
        >
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-full bg-primary/10">
                <Package className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold font-heading">All Donations</h3>
                <p className="text-sm text-muted-foreground font-body">View all items</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card
          className="card-hover cursor-pointer bg-card border-border/50 shadow-trust transition-all"
          onClick={() => navigate("/admin/claims")}
        >
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-full bg-primary/10">
                <FileCheck className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold font-heading">Claims & Feedback</h3>
                <p className="text-sm text-muted-foreground font-body">Manage claims</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card
          className="card-hover cursor-pointer bg-card border-border/50 shadow-trust transition-all"
          onClick={() => navigate("/admin/reports")}
        >
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-full bg-primary/10">
                <Activity className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold font-heading">Reports</h3>
                <p className="text-sm text-muted-foreground font-body">Moderation</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartContainer title="Donation Trends" isLoading={loading}>
          {trends.length === 0 ? (
            <p className="text-center text-muted-foreground py-12 font-body">No data available</p>
          ) : (
            <LineChart data={trends} />
          )}
        </ChartContainer>

        <ChartContainer title="Category Distribution" isLoading={loading}>
          {Object.keys(categoryData).length === 0 ? (
            <p className="text-center text-muted-foreground py-12 font-body">No data available</p>
          ) : (
            <PieChart data={categoryData} />
          )}
        </ChartContainer>
      </div>

      <div className="mt-8">
        <ChartContainer title="Top Donors & NGOs" isLoading={loading}>
          {(donorActivity.length === 0 && ngoActivity.length === 0) ? (
            <p className="text-center text-muted-foreground py-12 font-body">No activity data available</p>
          ) : (
            <ActivityTable donors={donorActivity} ngos={ngoActivity} />
          )}
        </ChartContainer>
      </div>
    </div>
  );
};

export default AdminDashboard;