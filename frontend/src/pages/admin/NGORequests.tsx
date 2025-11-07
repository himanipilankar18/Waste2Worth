import { useEffect, useState } from "react";
import { adminAPI } from "@/services/api";
import { toast } from "@/hooks/use-toast";
import NGORequestCard from "@/components/admin/NGORequestCard";
import { Building2 } from "lucide-react";

const NGORequests = () => {
  const [pendingNGOs, setPendingNGOs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPendingNGOs();
  }, []);

  const fetchPendingNGOs = async () => {
    try {
      setLoading(true);
      const data = await adminAPI.getPendingNGOs();
      setPendingNGOs(data);
    } catch (err: any) {
      console.error("Error fetching pending NGOs:", err);
      toast({
        title: "Error",
        description: "Could not load pending NGO requests",
        variant: "destructive",
      });
      setPendingNGOs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyWithAI = async (ngoId: string) => {
    try {
      await adminAPI.verifyWithAI(ngoId);
      toast({
        title: "Success",
        description: "AI verification completed",
      });
      fetchPendingNGOs();
    } catch (err: any) {
      console.error("Error verifying with AI:", err);
      toast({
        title: "Error",
        description: "Could not verify NGO with AI",
        variant: "destructive",
      });
    }
  };

  const handleApprove = async (ngoId: string) => {
    try {
      await adminAPI.approveNGO(ngoId);
      toast({
        title: "Success",
        description: "NGO has been approved",
      });
      fetchPendingNGOs();
    } catch (err: any) {
      console.error("Error approving NGO:", err);
      toast({
        title: "Error",
        description: "Could not approve NGO",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground mb-2 font-heading">
          NGO Verification Requests
        </h1>
        <p className="text-muted-foreground text-lg font-body">
          Review and approve NGO registration requests
        </p>
      </div>

      {loading ? (
        <p className="text-center text-muted-foreground mt-10 font-body">
          Loading pending NGO requests...
        </p>
      ) : pendingNGOs.length === 0 ? (
        <div className="text-center py-20">
          <Building2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground font-body">
            No pending NGO verification requests at this time.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pendingNGOs.map((ngo) => (
            <NGORequestCard
              key={ngo.id || ngo._id}
              ngo={{
                id: ngo.id || ngo._id,
                name: ngo.name,
                registrationId: ngo.registrationId || ngo.registrationID,
                documentName: ngo.documentName || ngo.verificationDoc,
                documentPath: ngo.documentPath || ngo.verificationDocPath,
                createdAt: ngo.createdAt,
              }}
              onVerifyWithAI={handleVerifyWithAI}
              onApprove={handleApprove}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default NGORequests;



