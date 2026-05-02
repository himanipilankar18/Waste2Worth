import { useEffect, useState } from "react";
import { adminAPI } from "@/services/api";
import { toast } from "@/hooks/use-toast";
import ReportCard from "@/components/admin/ReportCard";
import { Flag } from "lucide-react";

// Type for backend report data
type RawReport = {
  reportId: string;
  _id?: string;
  reason: string;
  status: "open" | "reviewed" | "resolved" | "ignored";
  timestamp?: string;
  createdAt?: string;
  donor?: { id?: string; _id?: string; name?: string; email?: string };
  ngo?: { id?: string; _id?: string; name?: string; email?: string };
  donation?: { 
    id?: string; 
    _id?: string; 
    title?: string; 
    description?: string;
    category?: string;
    quantity?: number;
    location?: any;
  };
  donorId?: string;
  ngoId?: string;
  donationId?: string;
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
  ngoId?: string;
  donationId?: string;
  status?: "open" | "reviewed" | "resolved" | "ignored";
  donation?: any;
  ngo?: any;
  donor?: any;
};

const Reports = () => {
  const [reports, setReports] = useState<RawReport[]>([]);
  const [loading, setLoading] = useState(true);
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

  const handleDisableDonor = async (donorId: string) => {
    if (!confirm("Are you sure you want to disable this donor account? This action cannot be undone.")) {
      return;
    }
    try {
      await adminAPI.disableDonor(donorId);
      toast({
        title: "Success",
        description: "Donor account has been disabled and removed",
      });
      fetchReports();
    } catch (err: any) {
      console.error("Error disabling donor:", err);
      toast({
        title: "Error",
        description: err.response?.data?.message || "Could not disable donor",
        variant: "destructive",
      });
    }
  };

  const handleIgnoreReport = async (reportId: string) => {
    try {
      await adminAPI.ignoreReport(reportId);
      toast({
        title: "Success",
        description: "Report marked as ignored",
      });
      fetchReports();
    } catch (err: any) {
      console.error("Error ignoring report:", err);
      toast({
        title: "Error",
        description: err.response?.data?.message || "Could not ignore report",
        variant: "destructive",
      });
    }
  };

  const filteredReports = reports.filter((report) => {
    const statusMatch = filterStatus === "All" || report.status === filterStatus;
    return statusMatch;
  });

  const formatReport = (report: RawReport): ReportCardData => ({
    id: report.reportId || report._id || "",
    reportedBy: report.ngo?.name || "Unknown NGO",
    reportedDonor: report.donor?.name || "Unknown Donor",
    donationTitle: report.donation?.title || "Unknown Donation",
    reason: report.reason,
    reportCount: 1,
    lastReportDate: report.timestamp || report.createdAt || "",
    donorId: report.donorId || report.donor?.id || report.donor?._id,
    ngoId: report.ngoId || report.ngo?.id || report.ngo?._id,
    donationId: report.donationId || report.donation?.id || report.donation?._id,
    status: report.status,
    donation: report.donation,
    ngo: report.ngo,
    donor: report.donor,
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
        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="form-select">
          <option value="All">All Status</option>
          <option value="open">Open</option>
          <option value="reviewed">Reviewed</option>
          <option value="resolved">Resolved</option>
          <option value="ignored">Ignored</option>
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
              key={report.reportId || report._id}
              report={formatReport(report)}
              onDisableDonor={handleDisableDonor}
              onIgnoreReport={handleIgnoreReport}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Reports;