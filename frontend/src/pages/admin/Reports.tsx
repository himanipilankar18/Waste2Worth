import { useEffect, useState } from "react";
import { adminAPI } from "@/services/api";
import { toast } from "@/hooks/use-toast";
import ReportCard from "@/components/admin/ReportCard";
import { Flag } from "lucide-react";

// Type for backend report data
type RawReport = {
  _id: string;
  reason: string;
  status: "open" | "reviewed" | "resolved";
  reportCount?: number;
  timestamp?: string;
  createdAt?: string;
  donor?: { _id: string; name?: string };
  donorId?: string;
  donation?: { title: string };
  reportedItem?: { title: string };
  reporterType?: "NGO" | "Donor";
  reportedBy?: string;
  donorName?: string;
  ngoName?: string;
  donationTitle?: string;
  lastReportDate?: string;
};

// Type for frontend ReportCard
export type ReportCardData = {
  id: string;
  reportedBy: string;
  reportedDonor?: string;
  donationTitle?: string;
  reason: string;
  reportCount: number;
  lastReportDate: string;
  donorId?: string;
  status?: "open" | "reviewed" | "resolved";
};

const Reports = () => {
  const [reports, setReports] = useState<RawReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const data = await adminAPI.getReports();
      setReports(data);
    } catch (err: any) {
      console.error("Error fetching reports:", err);
      toast({
        title: "Error",
        description: "Could not load reports",
        variant: "destructive",
      });
      setReports([]);
    } finally {
      setLoading(false);
    }
  };

  const handleReviewAccount = async (donorId: string) => {
    try {
      await adminAPI.disableDonor(donorId);
      toast({
        title: "Success",
        description: "Donor account has been reviewed",
      });
      fetchReports();
    } catch (err: any) {
      console.error("Error reviewing account:", err);
      toast({
        title: "Error",
        description: "Could not review account",
        variant: "destructive",
      });
    }
  };

  const filteredReports = reports.filter((report) => {
    const typeMatch = filterType === "All" || report.reporterType === filterType;
    const statusMatch = filterStatus === "All" || report.status === filterStatus;
    return typeMatch && statusMatch;
  });

  const formatReport = (report: RawReport): ReportCardData => ({
    id: report._id,
    reportedBy: report.reporterType || report.reportedBy || report.ngoName || "Unknown",
    reportedDonor: report.donorName || report.reportedDonor || report.donor?.name,
    donationTitle: report.donationTitle || report.reportedItem?.title || report.donation?.title,
    reason: report.reason,
    reportCount: report.reportCount || 1,
    lastReportDate: report.lastReportDate || report.timestamp || report.createdAt || "",
    donorId: report.donorId || report.donor?._id,
    status: report.status,
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground mb-2 font-heading">
          Reports & Moderation
        </h1>
        <p className="text-muted-foreground text-lg font-body">
          Review and moderate reports submitted by NGOs
        </p>
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-6">
        <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="form-select">
          <option value="All">All Types</option>
          <option value="NGO">NGO</option>
          <option value="Donor">Donor</option>
        </select>
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="form-select">
          <option value="All">All Status</option>
          <option value="open">Open</option>
          <option value="reviewed">Reviewed</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      {/* Report List */}
      {loading ? (
        <p className="text-center text-muted-foreground mt-10 font-body">Loading reports...</p>
      ) : filteredReports.length === 0 ? (
        <div className="text-center py-20">
          <Flag className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground font-body">No reports found on the platform.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReports.map((report) => (
            <ReportCard
              key={report._id}
              report={formatReport(report)}
              onReviewAccount={handleReviewAccount}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Reports;