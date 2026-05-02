import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, User, Package, Flag, AlertCircle } from "lucide-react";

interface ReportCardProps {
  report: {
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
  onDisableDonor?: (donorId: string) => void;
  onIgnoreReport?: (reportId: string) => void;
}

const ReportCard = ({ report, onDisableDonor, onIgnoreReport }: ReportCardProps) => {
  const isOpen = report.status === "open" || !report.status;
  const isIgnored = report.status === "ignored";
  const isResolved = report.status === "resolved";

  return (
    <Card className={`card-hover border-border/50 shadow-sm transition-all ${isOpen ? 'border-red-500 bg-red-50/50 dark:bg-red-900/10' : isIgnored ? 'border-gray-300 bg-gray-50/50 dark:bg-gray-900/10' : ''}`}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-full ${isOpen ? 'bg-red-100 dark:bg-red-900' : isIgnored ? 'bg-gray-100 dark:bg-gray-900' : 'bg-green-100 dark:bg-green-900'}`}>
              <AlertTriangle className={`w-5 h-5 ${isOpen ? 'text-red-600 dark:text-red-400' : isIgnored ? 'text-gray-600 dark:text-gray-400' : 'text-green-600 dark:text-green-400'}`} />
            </div>
            <div>
              <CardTitle className="text-lg font-heading">
                Report #{report.id.slice(-8)}
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1 font-body">
                Reported by: {report.reportedBy} (NGO)
              </p>
            </div>
          </div>
          <Badge variant={isOpen ? "destructive" : isIgnored ? "outline" : "default"} className="font-body">
            {report.status || "open"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Donor Info */}
          <div className="flex items-center gap-2 text-sm">
            <User className="w-4 h-4 text-muted-foreground" />
            <span className="font-medium">Donor:</span>
            <span>{report.reportedDonor || report.donor?.name || "Unknown"}</span>
            {report.donor?.email && (
              <span className="text-muted-foreground">({report.donor.email})</span>
            )}
          </div>

          {/* Donation Info */}
          {report.donation && (
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-sm">
                <Package className="w-4 h-4 text-muted-foreground" />
                <span className="font-medium">Donation:</span>
                <span>{report.donationTitle || report.donation.title || "Unknown"}</span>
              </div>
              {report.donation.description && (
                <p className="text-sm text-muted-foreground ml-6">{report.donation.description}</p>
              )}
              <div className="flex gap-4 text-xs text-muted-foreground ml-6">
                {report.donation.category && <span>Category: {report.donation.category}</span>}
                {report.donation.quantity && <span>Quantity: {report.donation.quantity}</span>}
              </div>
            </div>
          )}

          {/* Reason */}
          <div className="text-sm text-muted-foreground font-body">
            <p><strong className="text-foreground">Reason:</strong> {report.reason}</p>
          </div>
          
          <div className="flex items-center gap-2 text-xs text-muted-foreground font-body">
            <Flag className="w-3 h-3" />
            <span>Reported on: {new Date(report.lastReportDate).toLocaleDateString()}</span>
          </div>

          {/* Actions */}
          {isOpen && report.donorId && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3 space-y-2">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
                <span className="text-sm text-red-800 dark:text-red-200 font-body">
                  Action Required: Review this report
                </span>
              </div>
              <div className="flex gap-2">
                {onDisableDonor && (
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => onDisableDonor(report.donorId!)}
                  >
                    Disable Donor Account
                  </Button>
                )}
                {onIgnoreReport && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onIgnoreReport(report.id)}
                  >
                    Mark as Valid/Ignore
                  </Button>
                )}
              </div>
            </div>
          )}

          {isIgnored && (
            <div className="bg-gray-50 dark:bg-gray-900/20 border border-gray-200 dark:border-gray-800 rounded-lg p-3">
              <span className="text-sm text-gray-800 dark:text-gray-200 font-body">
                This report has been reviewed and marked as valid/ignored.
              </span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ReportCard;



