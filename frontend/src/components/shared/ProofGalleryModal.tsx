import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface ProofGalleryModalProps {
  isOpen: boolean;
  title: string;
  images: string[];
  onClose: () => void;
}

const ProofGalleryModal = ({ isOpen, title, images, onClose }: ProofGalleryModalProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>

        {images.length === 0 ? (
          <p className="text-center text-muted-foreground py-6">No proof images uploaded.</p>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {images.map((url, idx) => (
              <img
                key={idx}
                src={`${import.meta.env.VITE_BACKEND_URL}${url}`}
                alt={`Proof ${idx + 1}`}
                className="w-full h-40 object-cover rounded-lg border"
              />
            ))}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default ProofGalleryModal;
