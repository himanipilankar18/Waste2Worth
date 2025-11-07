import { ReportCardData } from "@/pages/admin/Reports";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { User, AlertCircle, Clock } from "lucide-react";

type ReportCardProps = {
  report: ReportCardData;
  onReviewAccount?: (donorId: string) => void;
};

const ReportCard = ({ report, onReviewAccount }: ReportCardProps) => {
  const {
    id,
    reportedBy,
    reportedDonor,
    donationTitle,
    reason,
    reportCount,
    lastReportDate,
    donorId,
    status,
  } = report;

  const statusColor = {
    open: "bg-red-100 text-red-700",
    reviewed: "bg-yellow-100 text-yellow-700",
    resolved: "bg-green-100 text-green-700",
  };

  return (
    <Card className="border-border/50 shadow-sm">
      <CardContent className="p-6 space-y-4">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-lg font-semibold font-heading mb-1">
              {donationTitle || "Untitled Donation"}
            </h3>
            <p className="text-sm text-muted-foreground font-body">
              Reported by: <strong>{reportedBy}</strong>
              {reportedDonor && (
                <>
                  {" "}
                  | Against: <strong>{reportedDonor}</strong>
                </>
              )}
            </p>
          </div>
          {status && (
            <Badge className={`text-xs px-2 py-1 rounded ${statusColor[status] || ""}`}>
              {status.toUpperCase()}
            </Badge>
          )}
        </div>

        <div className="text-sm font-body">
          <p className="mb-2">
            <AlertCircle className="inline w-4 h-4 mr-1 text-destructive" />
            <strong>Reason:</strong> {reason}
          </p>
          <p className="text-muted-foreground">
            <Clock className="inline w-4 h-4 mr-1" />
            Last reported: {new Date(lastReportDate).toLocaleString()}
          </p>
        </div>

        <div className="flex justify-between items-center pt-2">
          <p className="text-sm text-muted-foreground font-body">
            Total reports: <strong>{reportCount}</strong>
          </p>
          {donorId && onReviewAccount && (
            <Button variant="outline" size="sm" onClick={() => onReviewAccount(donorId)}>
              Review Donor Account
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ReportCard;