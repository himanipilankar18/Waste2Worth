import { useEffect, useState } from "react";
import { useNGO } from "@/contexts/NGOContext";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";

const NGOProfile = () => {
  const { ngo, loading, refreshNGO } = useNGO();
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    address: "",
    phone: "",
  });

  useEffect(() => {
    if (ngo) {
      setFormData({
        name: ngo.name,
        address: ngo.address,
        phone: ngo.phone,
      });
    }
  }, [ngo]);

  const handleSave = async () => {
    try {
      const res = await fetch("/api/ngo/update", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error("Failed to update NGO");
      toast({ title: "Profile Updated", description: "Changes saved successfully!" });
      setEditing(false);
      refreshNGO();
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "Failed to update profile" });
    }
  };

  if (loading) return <p className="text-center mt-8">Loading NGO Profile...</p>;

  if (!ngo) return <p className="text-center mt-8 text-red-500">NGO not found.</p>;

  return (
    <div className="container mx-auto px-4 py-8">
      <Card className="max-w-2xl mx-auto border shadow-md p-6">
        <CardHeader>
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold">{ngo.name}</h1>
            <Badge variant={ngo.isVerified ? "default" : "destructive"}>
              {ngo.isVerified ? "✅ Verified" : "⚠️ Pending Verification"}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm text-muted-foreground">Address</label>
            {editing ? (
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full border rounded-md px-3 py-2"
              />
            ) : (
              <p className="text-foreground">{ngo.address}</p>
            )}
          </div>

          <div>
            <label className="block text-sm text-muted-foreground">Phone</label>
            {editing ? (
              <input
                type="text"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full border rounded-md px-3 py-2"
              />
            ) : (
              <p className="text-foreground">{ngo.phone}</p>
            )}
          </div>

          <div>
            <label className="block text-sm text-muted-foreground">Email</label>
            <p className="text-foreground">{ngo.email}</p>
          </div>

          <div className="pt-4">
            {editing ? (
              <div className="flex gap-3">
                <Button onClick={handleSave}>Save</Button>
                <Button variant="outline" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
              </div>
            ) : (
              <Button onClick={() => setEditing(true)}>Edit Profile</Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default NGOProfile;
