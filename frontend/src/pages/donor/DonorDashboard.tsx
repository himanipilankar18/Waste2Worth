import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import DonationCard from "@/components/shared/DonationCard";
import ImpactCounter from "@/components/shared/ImpactCounter";
import AddDonationModal from "@/components/donor/AddDonationModal";
import ProofModal from "@/components/shared/ProofModal";
import { Package, CheckCircle, Leaf, Users, Plus, Star, Award } from "lucide-react";
import { donationAPI, authAPI } from "@/services/api";
import DonationDetailModal from "@/components/shared/DonationDetailModal";

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:8080";

const DonorDashboard = () => {
  const { user } = useAuth();
  const [donations, setDonations] = useState<any[]>([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [proofModalOpen, setProofModalOpen] = useState(false);
  const [proofs, setProofs] = useState<string[]>([]);
  const [proofType, setProofType] = useState<"pickup" | "delivery">("delivery");
  const [stats, setStats] = useState({
    totalDonations: 0,
    itemsDelivered: 0,
  });
  const [selected, setSelected] = useState<any | null>(null);
  const [userProfile, setUserProfile] = useState<any>(null);

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const data = await authAPI.getProfile(); // Use getProfile instead of getMe
        setUserProfile(data);
      } catch (err) {
        console.error("Error fetching user profile:", err);
      }
    };
    fetchUserProfile();
  }, []);

  useEffect(() => {
    const fetchDonations = async () => {
      try {
        const data = await donationAPI.getMyDonations();
        setDonations(data || []);
        const totalDonations = data.length;
        const itemsDelivered = data.filter((d: any) => d.status === "delivered").length;
        setStats({
          totalDonations,
          itemsDelivered,
        });
      } catch (err) {
        console.error("Error fetching donations:", err);
        setDonations([]);
      }
    };
    fetchDonations();
  }, []);

  // Fetch proofs for a specific donation
  const handleViewProofs = async (donationId: string, type: "pickup" | "delivery") => {
    try {
      const data = await donationAPI.getProofs(donationId);
      const proofUrls = (type === "pickup" ? data.pickupProofs : data.deliveryProofs || [])
        .map((url: string) => `${API_BASE_URL}${url}`);
      setProofs(proofUrls);
      setProofType(type);
      setProofModalOpen(true);
    } catch (err) {
      console.error("Error loading proofs:", err);
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-5 h-5 ${
              star <= rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
            }`}
          />
        ))}
        <span className="ml-2 text-sm font-medium">{rating.toFixed(1)}</span>
      </div>
    );
  };

  return (
    <div className="container mx-auto px-4 py-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-foreground mb-2 font-heading">
          Welcome back, {user?.name}! 👋
        </h1>
        <p className="text-muted-foreground">
          Track your donations and impact on the community.
        </p>
      </div>

      {/* My Reputation Section */}
      {userProfile && (
        <div className="mb-6">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 rounded-lg p-6 border">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Award className="w-5 h-5 text-blue-600" />
                My Reputation
              </h2>
              {userProfile.averageRating >= 4.0 && (
                <div className="flex items-center gap-2 bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-200 px-3 py-1 rounded-full text-sm font-medium">
                  <Award className="w-4 h-4" />
                  Certified Donor
                </div>
              )}
            </div>

            <div className="flex items-center gap-4 mb-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Average Rating</p>
                {renderStars(userProfile.averageRating || 0)}
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">{userProfile.reviews?.length || 0}</p>
                <p className="text-sm text-muted-foreground">Reviews</p>
              </div>
            </div>

            {userProfile.reviews && userProfile.reviews.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-medium text-sm">Recent Reviews</h3>
                <div className="max-h-40 overflow-y-auto space-y-2">
                  {userProfile.reviews.slice(0, 3).map((review: any, index: number) => (
                    <div key={index} className="bg-white dark:bg-gray-800 rounded p-3 border">
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={`w-3 h-3 ${
                                star <= review.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      {review.comment && (
                        <p className="text-sm text-muted-foreground mt-1">"{review.comment}"</p>
                      )}
                    </div>
                  ))}
                </div>
                {userProfile.reviews.length > 3 && (
                  <p className="text-xs text-muted-foreground text-center">
                    +{userProfile.reviews.length - 3} more reviews
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-card rounded-lg p-6 border shadow-sm">
          <div className="flex items-center gap-3">
            <Package className="w-8 h-8 text-blue-600" />
            <div>
              <p className="text-2xl font-bold">{stats.totalDonations}</p>
              <p className="text-sm text-muted-foreground">Total Donations</p>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg p-6 border shadow-sm">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-8 h-8 text-green-600" />
            <div>
              <p className="text-2xl font-bold">{stats.itemsDelivered}</p>
              <p className="text-sm text-muted-foreground">Items Delivered</p>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-lg p-6 border shadow-sm">
          <div className="flex items-center gap-3">
            <Users className="w-8 h-8 text-purple-600" />
            <div>
              <p className="text-2xl font-bold">{userProfile?.reviews?.length || 0}</p>
              <p className="text-sm text-muted-foreground">NGO Reviews</p>
            </div>
          </div>
        </div>
      </div>

      {/* Add Donation Button */}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold">My Donations</h2>
        <Button onClick={() => setIsAddModalOpen(true)} className="shadow-trust hover:shadow-trust-hover">
          <Plus className="w-4 h-4 mr-2" />
          Add Donation
        </Button>
      </div>

      {/* Donations List */}
      <div className="space-y-4">
        {donations.length === 0 ? (
          <div className="text-center py-12">
            <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No donations yet</h3>
            <p className="text-muted-foreground mb-4">
              Start making a difference by adding your first donation.
            </p>
            <Button onClick={() => setIsAddModalOpen(true)} className="shadow-trust hover:shadow-trust-hover">
              <Plus className="w-4 h-4 mr-2" />
              Add Your First Donation
            </Button>
          </div>
        ) : (
          donations.map((donation) => (
            <div key={donation._id} className="bg-card rounded-lg p-4 border shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg">{donation.title}</h3>
                  <p className="text-muted-foreground text-sm mb-2">{donation.description}</p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Package className="w-4 h-4" />
                      {donation.quantity} {donation.category}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      donation.status === 'available' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                      donation.status === 'claimed' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                      donation.status === 'picked_up' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                      donation.status === 'delivered' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' :
                      'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                    }`}>
                      {donation.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  {(donation.status === "picked_up" || donation.status === "delivered") && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewProofs(donation._id, "pickup")}
                      >
                        View Pickup Proofs
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewProofs(donation._id, "delivery")}
                      >
                        View Delivery Proofs
                      </Button>
                    </>
                  )}
                </div>
              </div>
              <div className="flex justify-end">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setSelected(donation)}
                >
                  View Details
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Details Modal */}
      <DonationDetailModal
        open={!!selected}
        onClose={() => setSelected(null)}
        donation={selected ? {
          id: selected._id,
          title: selected.title,
          description: selected.description,
          category: selected.category,
          quantity: String(selected.quantity),
          address: selected.location?.address || "—",
          pickupDescription: selected.pickupDescription,
          donorName: user?.name,
          claimedBy: selected.claimedBy ? (selected.claimedBy.name || "NGO") : undefined,
          status: selected.status,
          imageUrl: selected.allImageUrls?.[0] || selected.imageUrls?.[0] || (selected.photos?.[0] ? `${API_BASE_URL}${selected.photos[0]}` : undefined),
        } : null}
        showDelete={true}
        onDelete={async (id) => {
          if (!confirm("Delete this donation? This cannot be undone.")) return;
          try {
            await donationAPI.deleteDonation(id);
            setDonations((prev) => prev.filter((d) => d._id !== id));
            setSelected(null);
            setStats((prev) => ({
              ...prev,
              totalDonations: Math.max(0, prev.totalDonations - 1),
            }));
          } catch (e: any) {
            console.error(e);
            alert(e.message || "Failed to delete");
          }
        }}
      />

      {/* Add Donation Modal */}
      <AddDonationModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={(newDonation) => {
          setDonations((prev) => [newDonation, ...prev]);
          setStats((prev) => ({
            ...prev,
            totalDonations: prev.totalDonations + 1,
          }));
          setIsAddModalOpen(false);
        }}
      />

      {/* ✅ Proof Modal */}
      <ProofModal
        isOpen={proofModalOpen}
        onClose={() => setProofModalOpen(false)}
        proofs={proofs}
        type={proofType}
      />
    </div>
  );
};

export default DonorDashboard;
