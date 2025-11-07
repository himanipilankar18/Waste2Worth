import { useEffect, useState } from "react";
import StatsCard from "@/components/admin/StatsCard";
import ChartContainer from "@/components/admin/ChartContainer";
import { adminAPI } from "@/services/api";
import { toast } from "@/hooks/use-toast";
import { Leaf, Users, Recycle } from "lucide-react";

const ImpactReports = () => {
  const [impactData, setImpactData] = useState({
    wasteDiverted: 0,
    co2Saved: 0,
    peopleBenefited: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchImpactReports();
  }, []);

  const fetchImpactReports = async () => {
    try {
      setLoading(true);
      const data = await adminAPI.getImpactReports();
      setImpactData(data);
    } catch (err: any) {
      console.error("Error fetching impact reports:", err);
      toast({
        title: "Error",
        description: "Could not load impact reports",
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
          Impact Reports
        </h1>
        <p className="text-muted-foreground text-lg font-body">
          View the environmental and social impact of the platform
        </p>
      </div>

      {/* Impact Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatsCard
          icon={Leaf}
          label="CO₂ Saved (kg)"
          value={impactData.co2Saved}
        />
        <StatsCard
          icon={Recycle}
          label="Waste Diverted (kg)"
          value={impactData.wasteDiverted}
        />
        <StatsCard
          icon={Users}
          label="People Benefited"
          value={impactData.peopleBenefited}
        />
      </div>

      {/* Impact Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartContainer
          title="Environmental Impact"
          description="CO₂ reduction and waste diversion trends"
          isLoading={loading}
        >
          <div className="text-center text-muted-foreground py-12 font-body">
            Impact chart will be displayed here
          </div>
        </ChartContainer>

        <ChartContainer
          title="Social Impact"
          description="People and communities benefited"
          isLoading={loading}
        >
          <div className="text-center text-muted-foreground py-12 font-body">
            Social impact chart will be displayed here
          </div>
        </ChartContainer>
      </div>
    </div>
  );
};

export default ImpactReports;



