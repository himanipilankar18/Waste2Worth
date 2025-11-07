import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Building2, FileText, CheckCircle, Sparkles, Download } from "lucide-react";
import { useState } from "react";

interface NGORequestCardProps {
  ngo: {
    id: string;
    name: string;
    registrationId: string;
    documentName: string;
    documentPath: string;
    createdAt: string;
  };
  onVerifyWithAI: (id: string) => void;
  onApprove: (id: string) => void;
}

const NGORequestCard = ({ ngo, onVerifyWithAI, onApprove }: NGORequestCardProps) => {
  const [showDoc, setShowDoc] = useState(false);

  const handleViewDoc = () => {
    setShowDoc(true);
  };

  const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8080';
  const docUrl = `${API_BASE_URL}${ngo.documentPath}`;

  return (
    <>
      <Card className="card-hover bg-card border-border/50 shadow-sm transition-all">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-full bg-primary/10">
                <Building2 className="w-5 h-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg font-heading">{ngo.name}</CardTitle>
                <p className="text-sm text-muted-foreground mt-1 font-body">
                  Registration ID: {ngo.registrationId}
                </p>
              </div>
            </div>
            <Badge variant="outline" className="font-body">
              Pending
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
            <FileText className="w-4 h-4" />
            <span className="font-body">{ngo.documentName}</span>
          </div>

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleViewDoc}
              className="flex-1"
            >
              <Download className="w-4 h-4 mr-2" />
              View Doc
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onVerifyWithAI(ngo.id)}
              className="flex-1"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Verify with AI
            </Button>
            <Button
              variant="trust"
              size="sm"
              onClick={() => onApprove(ngo.id)}
              className="flex-1 shadow-trust hover:shadow-trust-hover"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Approve Doc
            </Button>
          </div>
        </CardContent>
      </Card>

      {showDoc && (
        <div 
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setShowDoc(false)}
        >
          <div className="bg-card p-6 rounded-lg max-w-4xl w-full mx-4 max-h-[90vh] overflow-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-semibold font-heading">{ngo.name}</h3>
              <Button variant="ghost" onClick={() => setShowDoc(false)}>Close</Button>
            </div>
            <iframe src={docUrl} className="w-full h-[600px] border rounded" />
          </div>
        </div>
      )}
    </>
  );
};

export default NGORequestCard;



