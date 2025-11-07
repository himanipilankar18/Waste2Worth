import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ImageOff } from "lucide-react";

interface ProofModalProps {
  isOpen: boolean;
  onClose: () => void;
  proofs: string[];
  type: "pickup" | "delivery";
}

const ProofModal = ({ isOpen, onClose, proofs, type }: ProofModalProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle className="capitalize">
            {type === "pickup" ? "Pickup Proofs" : "Delivery Proofs"}
          </DialogTitle>
        </DialogHeader>

        {proofs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-40 text-muted-foreground">
            <ImageOff className="w-10 h-10 mb-2" />
            <p>No proofs uploaded yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mt-4">
            {proofs.map((url, idx) => (
              <img
                key={idx}
                src={url}
                alt={`Proof ${idx + 1}`}
                className="w-full h-48 object-cover rounded-lg border shadow-md"
              />
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ProofModal;
