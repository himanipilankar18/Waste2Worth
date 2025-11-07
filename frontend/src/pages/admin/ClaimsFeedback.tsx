import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { adminAPI } from "@/services/api";
import { toast } from "@/hooks/use-toast";
import { CheckCircle2, MessageSquare, User, Package } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";

const ClaimsFeedback = () => {
  const [claims, setClaims] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClaims();
  }, []);

  const fetchClaims = async () => {
    try {
      setLoading(true);
      const data = await adminAPI.getAllClaims();
      setClaims(data);
    } catch (err: any) {
      console.error("Error fetching claims:", err);
      toast({
        title: "Error",
        description: "Could not load claims",
        variant: "destructive",
      });
      setClaims([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground mb-2 font-heading">
          Claims & Feedback
        </h1>
        <p className="text-muted-foreground text-lg font-body">
          View all claimed donations and NGO feedback
        </p>
      </div>

      {loading ? (
        <p className="text-center text-muted-foreground mt-10 font-body">
          Loading claims...
        </p>
      ) : claims.length === 0 ? (
        <div className="text-center py-20">
          <CheckCircle2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground font-body">
            No claims found on the platform.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {claims.map((claim) => (
            <Card key={claim._id || claim.id} className="card-hover bg-card border-border/50 shadow-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                    <CardTitle className="text-lg font-heading">
                      {claim.donation?.title || "Donation"}
                    </CardTitle>
                  </div>
                  <Badge variant={claim.status === 'completed' ? "default" : "outline"}>
                    {claim.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 font-body">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <User className="w-4 h-4" />
                    <span>Donor: {claim.donation?.donorName || claim.donorName}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Package className="w-4 h-4" />
                    <span>Claimed by: {claim.ngoName || claim.ngo?.name}</span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Claim Date: {new Date(claim.createdAt).toLocaleDateString()}
                  </div>

                  {claim.feedbacks && claim.feedbacks.length > 0 && (
                    <Collapsible>
                      <CollapsibleTrigger className="flex items-center gap-2 text-sm text-primary hover:underline">
                        <MessageSquare className="w-4 h-4" />
                        View Feedback ({claim.feedbacks.length})
                      </CollapsibleTrigger>
                      <CollapsibleContent className="mt-3 space-y-2">
                        {claim.feedbacks.map((feedback: any, index: number) => (
                          <Card key={index} className="bg-muted/50 p-3">
                            <p className="text-sm font-body">{feedback.message}</p>
                            <p className="text-xs text-muted-foreground mt-1 font-body">
                              - {feedback.ngoName} on {new Date(feedback.createdAt).toLocaleDateString()}
                            </p>
                          </Card>
                        ))}
                      </CollapsibleContent>
                    </Collapsible>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ClaimsFeedback;



