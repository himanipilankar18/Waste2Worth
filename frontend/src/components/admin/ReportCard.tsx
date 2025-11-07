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
  };
  onReviewAccount?: (donorId: string) => void;
}

const ReportCard = ({ report, onReviewAccount }: ReportCardProps) => {
  const needsReview = report.reportCount >= 5;

  return (
    <Card className={`card-hover border-border/50 shadow-sm transition-all ${needsReview ? 'border-orange-500 bg-orange-50/50 dark:bg-orange-900/10' : ''}`}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-full ${needsReview ? 'bg-orange-100 dark:bg-orange-900' : 'bg-red-100 dark:bg-red-900'}`}>
              <AlertTriangle className={`w-5 h-5 ${needsReview ? 'text-orange-600 dark:text-orange-400' : 'text-red-600 dark:text-red-400'}`} />
            </div>
            <div>
              <CardTitle className="text-lg font-heading">
                {report.reportedDonor || report.donationTitle}
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1 font-body">
                Reported by: {report.reportedBy}
              </p>
            </div>
          </div>
          <Badge variant={needsReview ? "destructive" : "outline"} className="font-body">
            {report.reportCount} Reports
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="text-sm text-muted-foreground font-body">
            <p><strong className="text-foreground">Reason:</strong> {report.reason}</p>
          </div>
          
          <div className="flex items-center gap-2 text-xs text-muted-foreground font-body">
            <Flag className="w-3 h-3" />
            <span>Last reported: {new Date(report.lastReportDate).toLocaleDateString()}</span>
          </div>

          {needsReview && report.donorId && (
            <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-orange-600 dark:text-orange-400" />
                <span className="text-sm text-orange-800 dark:text-orange-200 font-body">
                  This donor has 5+ reports and needs review.
                </span>
              </div>
              {onReviewAccount && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => onReviewAccount(report.donorId!)}
                >
                  Review Account
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default ReportCard;



